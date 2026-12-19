import { useQuery } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/format';
import type { BookingsData } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export function BrandsScreen() {
  const { data } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  return (
    <div className="mx-auto max-w-240 px-6 py-8 lg:px-10">
      <div className="flex items-center gap-2"><Sparkles className="h-5 w-5" /><h1 className="text-[28px] font-bold tracking-tight">Brands & Work</h1></div>
      <p className="mt-1 text-sm text-muted-foreground">Inbound collaborations pre-qualified by your AI agent.</p>
      <div className="mt-6 space-y-3">
        {(data?.aiLeads || []).map((l) => (
          <Card key={l.id} className="gap-0 p-5 shadow-none">
            <div className="flex items-center justify-between"><h2 className="text-base font-semibold">{l.brandName}</h2><Badge variant="secondary">{l.status}</Badge></div>
            <p className="mt-2 text-sm text-muted-foreground">{l.summary}</p>
            <div className="mt-3 text-sm font-bold">Proposed budget: {formatInr(l.proposedBudget)}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
