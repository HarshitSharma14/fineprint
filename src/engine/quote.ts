// Checks that a quote the model gives is really in the clause it cites. Models paraphrase, and a risk flag that quotes
// words the contract never says is worse than none, so FinePrint refuses such a flag and asks the model to quote again.
// Case, spacing, quote marks and dashes do not count as differences.

function plain(text: string): string {
  return text.toLowerCase()
    .replace(/[\u2018\u2019\u201a\u201b`´]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f]/g, '"')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/["']/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.,;:…-]+|[\s.,;:…-]+$/g, '')
    .trim();
}

export function quoteFound(quote: string, clauseText: string): boolean {
  const wanted = plain(quote).replace(/\s*(\.\.\.|…)\s*/g, '\u0000');
  if (wanted.replace(/\u0000/g, '').length < 8) {
    return false;
  }
  // A quote that skips words with an ellipsis must have each of its pieces in the clause, in order.
  const haystack = plain(clauseText);
  let from = 0;
  for (const piece of wanted.split('\u0000').filter(Boolean)) {
    const at = haystack.indexOf(piece, from);
    if (at < 0) {
      return false;
    }
    from = at + piece.length;
  }
  return true;
}

// The text as `plain` reads it, with the place in the original text of each character it keeps.
function mapped(text: string): { chars: string; at: number[] } {
  let chars = '';
  const at: number[] = [];
  let space = false;
  for (let index = 0; index < text.length; index += 1) {
    let char = text[index].toLowerCase();
    if (/[\u2018\u2019\u201a\u201b`´"'\u201c\u201d\u201e\u201f]/.test(char)) {
      continue;
    }
    if (/[\u2010-\u2015]/.test(char)) {
      char = '-';
    }
    if (/\s/.test(char)) {
      space = chars.length > 0;
      continue;
    }
    if (space) {
      chars += ' ';
      at.push(index - 1);
      space = false;
    }
    chars += char;
    at.push(index);
  }
  return { chars, at };
}

// Where the quote's words sit in the clause, as [start, end) ranges of the clause's own text, one per piece of a
// quote that skips words with an ellipsis. Null when the quote is not in the clause.
export function locateQuote(quote: string, clauseText: string): [number, number][] | null {
  if (!quoteFound(quote, clauseText)) {
    return null;
  }
  const { chars, at } = mapped(clauseText);
  const pieces = plain(quote).split(/\s*(?:\.\.\.|…)\s*/).filter(Boolean);
  const ranges: [number, number][] = [];
  let from = 0;
  for (const piece of pieces) {
    const start = chars.indexOf(piece, from);
    if (start < 0) {
      return null;
    }
    from = start + piece.length;
    ranges.push([at[start], at[from - 1] + 1]);
  }
  return ranges;
}
