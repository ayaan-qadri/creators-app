import type { AiLead } from '@/types';
import { formatInr } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

export type BrandConversation = Pick<AiLead, 'id' | 'brandName' | 'status' | 'summary' | 'proposedBudget'>;

export function BrandConversations({ leads }: { leads: BrandConversation[] }) {
  return (
    <ul className="space-y-3 pt-1">
      {leads.map(lead => (
        <li key={lead.id} className="rounded-xl border p-3">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-sm font-semibold">{lead.brandName}</span>
            <Badge variant="secondary">{lead.status}</Badge>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{lead.summary}</p>
          <div className="mt-3 flex justify-between gap-2 text-xs">
            <span className="text-muted-foreground">Proposed budget</span>
            <span className="font-bold">{formatInr(lead.proposedBudget)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
