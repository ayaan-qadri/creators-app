import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, CalendarCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatInr } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { BookingsData } from '@/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function DashboardScreen() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  if (!user) return null;

  const cards = [
    { label: 'Pending booking requests', value: data?.stats.pendingCount ?? 0, to: '/bookings' as const, cta: 'Review requests \u2192' },
    { label: 'Expected call earnings', value: formatInr(data?.stats.expectedEarnings ?? 0), to: '/wallet' as const, cta: 'View wallet \u2192' },
    { label: 'Active brand leads', value: data?.aiLeads.length ?? 0, to: '/brands' as const, cta: 'Inspect leads \u2192' },
  ];

  return (
    <div className="mx-auto max-w-250 px-5 py-5 lg:px-10 lg:py-6">
      <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user.firstName || user.username}</h1>
      <p className="mt-0.5 text-[13px] text-muted-foreground">Here's a quick snapshot of your creator business today.</p>
      <div className="mt-5">
        {isError ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <p className="text-sm font-semibold text-foreground">Couldn't load dashboard summary</p>
            <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {isLoading
              ? [1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-xl border bg-muted/50" />)
              : cards.map((c) => (
                  <Card key={c.label} className="gap-0 p-5 shadow-none">
                    <div className="text-xs font-medium text-muted-foreground">{c.label}</div>
                    <div className="mt-1 text-2xl font-bold">{c.value}</div>
                    <Link to={c.to} className="mt-3 inline-block text-xs font-semibold hover:underline">{c.cta}</Link>
                  </Card>
                ))}
          </div>
        )}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild size="lg"><Link to="/bookings" className="gap-2"><CalendarCheck className="h-4 w-4" />Manage Bookings</Link></Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/creators/$username" params={{ username: user.username }} className="gap-2">
            Preview creators.app/{user.username}<ArrowUpRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
