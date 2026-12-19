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
  const { data } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  if (!user) return null;

  const cards = [
    { label: 'Pending booking requests', value: data?.stats.pendingCount ?? 0, to: '/bookings' as const, cta: 'Review requests →' },
    { label: 'Expected call earnings', value: formatInr(data?.stats.expectedEarnings ?? 0), to: '/wallet' as const, cta: 'View wallet →' },
    { label: 'Active brand leads', value: data?.aiLeads.length ?? 0, to: '/brands' as const, cta: 'Inspect leads →' },
  ];

  return (
    <div className="mx-auto max-w-250 px-6 py-8 lg:px-10">
      <h1 className="text-[28px] font-bold tracking-tight">Welcome back, {user.firstName || user.username}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Here's a quick snapshot of your creator business today.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label} className="gap-0 p-5 shadow-none">
            <div className="text-xs font-medium text-muted-foreground">{c.label}</div>
            <div className="mt-1 text-2xl font-bold">{c.value}</div>
            <Link to={c.to} className="mt-3 inline-block text-xs font-semibold hover:underline">{c.cta}</Link>
          </Card>
        ))}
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
