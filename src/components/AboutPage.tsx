export function AboutPage() {
  return (
    <article className="about">
      <h1>How FinePrint works</h1>
      <p>FinePrint is a contract reviewer built on <a href="https://github.com/tensorpass/aiconnect">AI Connect</a>.
        The AI that reads your contract is your own ChatGPT, Claude, Gemini or OpenRouter account, reached through AI
        Wallet or a sign in on the page. FinePrint pays nothing per review, holds no API key and runs no server. Your
        contract never leaves the page except in the chat your own account answers.</p>
      <h2>An agent with tools, not a prompt</h2>
      <ol>
        <li><strong>read_contract, search_contract, read_clause:</strong> the agent reads the contract by clause
          number, with a BM25 index for long ones.</li>
        <li><strong>consult_playbook:</strong> a review checklist for 13 kinds of clause, with notes on Indian law,
          so its advice rests on the same rules every time.</li>
        <li><strong>flag_risks:</strong> notes each risk in the contract's margin and highlights the words it quotes. Every flag must quote its clause word for word. A
          paraphrase is refused, and the agent reads the clause again and corrects itself.</li>
        <li><strong>propose_redline:</strong> new wording for a clause, shown on an approval card. It appears in the
          contract, marked up, only after you press Approve.</li>
      </ol>
      <h2>A benchmark of your own model</h2>
      <p>The sample contracts have planted risks and an answer key. The Benchmark page runs the same agent on your
        model through AI Connect's <code>runConversation</code>, then scores recall, precision, severity agreement
        and how often the quotes were exact on the first try. Run it on two accounts to see which model reads contracts
        better, at no cost to anyone but the account you chose.</p>
      <p className="muted">FinePrint gives general information to help you spot problems. It is not legal advice.</p>
    </article>
  );
}
