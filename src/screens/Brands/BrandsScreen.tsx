import { useQuery } from '@tanstack/react-query';
import { Briefcase } from 'lucide-react';
import { BrandConversations } from '@/components/BrandConversations';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import type { BookingsData } from '@/types';

export function BrandsScreen() {
  const { data: leads, isError, refetch } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiFetch<BookingsData>('/api/bookings'),
    select: bookings => bookings.aiLeads,
  });

  return (
    <section aria-labelledby="brands-title">
      <h1 id="brands-title" className="text-2xl font-bold tracking-tight">Brands &amp; Work</h1>
      {!leads ? (
        isError ? (
          <div role="alert" className="mt-4 rounded-xl border p-5 text-center">
            <p className="mb-3 text-sm">Couldn’t load brand leads.</p>
            <Button variant="outline" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : (
          <p role="status" className="mt-3 text-sm text-muted-foreground">Loading brand leads…</p>
        )
      ) : leads.length === 0 ? (
        <div className="mt-4 rounded-xl border px-4 py-12 text-center">
          <Briefcase className="mx-auto mb-3 size-6 text-muted-foreground" />
          <h2 className="text-sm font-semibold">No brand leads yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">Brand inquiries will appear here.</p>
        </div>
      ) : (
        <>
          <p className="mt-0.5 mb-3 text-[13px] text-muted-foreground">
            {leads.length} sample brand {leads.length === 1 ? 'lead' : 'leads'}
          </p>
          <BrandConversations leads={leads} layout="grid" />
        </>
      )}
    </section>
  );
}
