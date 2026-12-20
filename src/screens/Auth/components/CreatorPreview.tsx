import { useState } from 'react';
import { ArrowRight, Briefcase, Layers, Sparkles } from 'lucide-react';
import { formatInr } from '@/lib/format';
import { conversations } from './sampleConversations';
import './CreatorPreview.css';

function AgentOrb() {
  return (
    <div className="agent-orbit" aria-hidden="true">
      <div className="agent-sphere">
        <svg viewBox="0 0 320 320" fill="none">
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} stroke="white" strokeOpacity={.13 + i / 80} strokeWidth=".85"
              d={`M-20 ${72 + i * 5} C96 ${-36 + i * 12} 208 ${384 - i * 11} 340 ${190 - i * 4}`} />
          ))}
          <path d="M160 108C165 144 174 154 210 160C174 166 165 176 160 212C155 176 146 166 110 160C146 154 155 144 160 108Z" fill="white" />
          <path d="M198 101Q200 119 216 121Q200 123 198 141Q196 123 180 121Q196 119 198 101Z" fill="white" />
        </svg>
      </div>
    </div>
  );
}

export function CreatorPreview() {
  const [index, setIndex] = useState(0);
  const lead = conversations[index];
  return (
    <div className="studio" role="group" aria-label="Sample brand inquiries">
      <AgentOrb />
      <div className="agent-sequence">
        <div className="agent-incoming">
          <span><Briefcase size={18} /></span>
          <div>
            <b>Brand Conversations</b>
            <p>{conversations.length} sample inquiries</p>
          </div>
        </div>
        <div aria-live="polite">
          <div className="agent-brief" key={lead.id}>
            <div className="agent-heading"><Sparkles size={16} />Sample inquiry</div>
            <h2>{lead.brandName}</h2>
            <p>{lead.summary}</p>
            <dl>
              <div><dt>Proposed budget</dt><dd>{formatInr(lead.proposedBudget)}</dd></div>
              <div><dt>Status</dt><dd>{lead.status}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <button className="agent-replay" onClick={() => setIndex((index + 1) % conversations.length)}>
        <Layers size={17} /> Next example <ArrowRight size={14} />
      </button>
    </div>
  );
}
