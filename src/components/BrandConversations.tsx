import type { AiLead } from '@/types';
import { formatInr } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

export type BrandConversation = Pick<AiLead, 'id' | 'brandName' | 'status' | 'summary' | 'proposedBudget'>;

export function BrandConversations({ leads, layout = 'list' }: { leads: BrandConversation[]; layout?: 'list' | 'grid' }) {
  const grid = layout === 'grid';
  return (
    <ul className={grid ? 'grid gap-4 md:grid-cols-2' : 'space-y-3 pt-1'}>
      {leads.map(lead => (
        <li key={lead.id} className={grid ? 'flex flex-col rounded-xl border p-5' : 'rounded-xl border p-3'}>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className={grid ? 'text-lg font-semibold tracking-tight' : 'text-sm font-semibold'}>{lead.brandName}</span>
            <Badge variant="secondary">{lead.status}</Badge>
          </div>
          <p className={grid ? 'my-4 flex-1 text-sm leading-relaxed text-muted-foreground' : 'mt-2 text-xs leading-relaxed text-muted-foreground'}>{lead.summary}</p>
          <div className={grid ? 'flex items-center justify-between gap-2 border-t pt-4 text-sm' : 'mt-3 flex justify-between gap-2 text-xs'}>
            <span className="text-muted-foreground">Proposed budget</span>
            <span className="font-bold">{formatInr(lead.proposedBudget)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
