import { useRef } from 'react';
import { AiChatInline } from '@tensorpass/aiconnect-react';
import type { AiModuleHandle } from '@tensorpass/aiconnect-react';
import type { ApprovalSetting, ToolCall } from '@tensorpass/aiconnect';
import { CHAT_SYSTEM } from '../engine/prompts.ts';
import { findClause } from '../engine/clauses.ts';
import { chatTools, store } from '../reviewContext.ts';
import { Sheet } from './Sheet.tsx';
import { Toolbar } from './Toolbar.tsx';

// Reading and filing run at once. New wording for a clause waits for the visitor's Approve.
const APPROVAL: ApprovalSetting = { mode: 'trust', rules: [{ tool: 'propose_redline', effect: 'ask' }] };

const TOOL_LABELS = {
  read_contract: 'Reading the contract',
  search_contract: 'Searching the contract',
  read_clause: 'Reading a clause',
  consult_playbook: 'Checking the review playbook',
  flag_risks: 'Marking risks in the margin',
  propose_redline: 'New wording for a clause',
};

// The approval card shows the clause as it is and as the model would write it.
function redlineDetails(call: ToolCall) {
  if (call.name !== 'propose_redline') {
    return undefined;
  }
  const clause = findClause(store.get().contract, call.arguments.clause_id);
  return (
    <div className="redline-card">
      <p className="redline-label">Clause {clause?.id ?? String(call.arguments.clause_id)}</p>
      {clause ? <p className="redline-old">{clause.text}</p> : null}
      <p className="redline-new">{String(call.arguments.replacement ?? '')}</p>
      {call.arguments.rationale ? <p className="redline-why">{String(call.arguments.rationale)}</p> : null}
    </div>
  );
}

export function ReviewPage() {
  const chat = useRef<AiModuleHandle>(null);
  const ask = (question: string) => chat.current?.ask(question);
  return (
    <div className="review">
      <div className="desk">
        <p className="lede">Your own AI reads the contract and marks it up: every risk quoted word for word, every
          redraft approved by you. No server, no API key.</p>
        <Toolbar onReview={() => ask('Review this contract and mark every risk in the margin.')} />
        <Sheet onRedline={(clauseId) => ask(`Propose fairer wording for clause ${clauseId}.`)} />
      </div>
      <section className="chat-column" aria-label="Chat with FinePrint">
        <AiChatInline
          ref={chat}
          system={CHAT_SYSTEM}
          tools={chatTools}
          approval={APPROVAL}
          approvalDetails={redlineDetails}
          toolLabels={TOOL_LABELS}
          title="Ask FinePrint"
          intro="The contract stays in this page. Only your own AI account reads it, when you ask."
          placeholder="Ask about this contract"
          suggestions={[
            'Review this contract and mark every risk in the margin.',
            'Which clause should I push back on first?',
            'Is the non-compete enforceable in India?',
          ]}
          credit
        />
      </section>
    </div>
  );
}
