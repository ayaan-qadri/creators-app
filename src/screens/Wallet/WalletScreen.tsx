import { useQuery } from '@tanstack/react-query';
import { Wallet } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/format';
import type { BookingsData } from '@/types';
import { Card } from '@/components/ui/card';

export function WalletScreen() {
  const { data } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  const stats = [
    ['Completed earnings', data?.stats.completedEarnings ?? 0],
    ['Upcoming (held in escrow)', data?.stats.expectedEarnings ?? 0],
    ['Projected total', data?.stats.totalEarnings ?? 0],
  ] as const;

  return (
    <div className="mx-auto max-w-240 px-6 py-8 lg:px-10">
      <div className="flex items-center gap-2"><Wallet className="h-5 w-5" /><h1 className="text-[28px] font-bold tracking-tight">Wallet & Earnings</h1></div>
      <p className="mt-1 text-sm text-muted-foreground">Payouts from completed 1:1 calls and confirmed deals.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, amount]) => (
          <Card key={label} className="gap-0 p-5 shadow-none">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="mt-1 text-2xl font-bold">{formatInr(amount)}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
