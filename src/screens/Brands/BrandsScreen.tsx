import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/format';
import type { BookingsData } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function BrandsScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  const leads = data?.aiLeads || [];

  return (
    <div className="mx-auto max-w-240 px-5 py-5 lg:px-10 lg:py-6">
      <h1 className="text-2xl font-bold tracking-tight">Brands & Work</h1>
      <p className="mt-0.5 text-[13px] text-muted-foreground">Inbound collaborations pre-qualified using your rate card.</p>
      <div className="mt-5 space-y-3">
        {isLoading ? (
          [1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-xl border bg-muted/50" />)
        ) : isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <p className="text-sm font-semibold text-foreground">Couldn't load brand leads</p>
            <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
          </div>
        ) : !leads.length ? (
          <div className="rounded-xl border border-dashed bg-muted/40 px-6 py-12 text-center">
            <p className="text-sm font-medium">No active brand leads yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Inbound collaboration requests will appear here.</p>
          </div>
        ) : (
          leads.map((l) => (
            <Card key={l.id} className="gap-0 p-5 shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-semibold">{l.brandName}</h2><Badge variant="secondary">{l.status}</Badge></div>
              <p className="mt-2 text-sm text-muted-foreground">{l.summary}</p>
              <div className="mt-3 text-sm font-bold">Proposed budget: {formatInr(l.proposedBudget)}</div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
