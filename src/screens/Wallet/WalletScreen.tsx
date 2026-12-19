import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/format';
import type { BookingsData } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function WalletScreen() {
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  const stats = [
    ['Completed earnings', data?.stats.completedEarnings ?? 0],
    ['Upcoming (held in escrow)', data?.stats.expectedEarnings ?? 0],
    ['Projected total', data?.stats.totalEarnings ?? 0],
  ] as const;

  return (
    <div className="mx-auto max-w-240 px-5 py-5 lg:px-10 lg:py-6">
      <h1 className="text-2xl font-bold tracking-tight">Wallet & Earnings</h1>
      <p className="mt-0.5 text-[13px] text-muted-foreground">Payouts from completed 1:1 calls and confirmed deals.</p>
      <div className="mt-5">
        {isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <p className="text-sm font-semibold text-foreground">Couldn't load earnings</p>
            <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {isLoading
              ? [1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl border bg-muted/50" />)
              : stats.map(([label, amount]) => (
                  <Card key={label} className="gap-0 p-5 shadow-none">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="mt-1 text-2xl font-bold">{formatInr(amount)}</div>
                  </Card>
                ))}
          </div>
        )}
      </div>
    </div>
  );
}
