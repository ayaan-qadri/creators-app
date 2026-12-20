import { CalendarCheck, Minus, Phone, Radio, TrendingDown, TrendingUp, Video } from 'lucide-react';
import type { Booking, BookingsData } from '@/types';

const week = 7 * 24 * 60 * 60 * 1000;

function summarize(bookings: Booking[], now: number) {
  let change = 0;
  for (const booking of bookings) {
    const age = now - Date.parse(booking.createdAt);
    if (age >= 0 && age < week) change++;
    else if (age >= week && age < 2 * week) change--;
  }
  return { total: bookings.length, change };
}

export function BookingSummary({ data }: { data?: BookingsData }) {
  const bookings = data ? [...data.upcoming, ...data.past.filter(b => b.status === 'completed')] : [];
  const now = Date.now();
  const cards = [
    { label: 'Total live streams', Icon: Radio, stats: null },
    { label: 'Total video calls', Icon: Video, stats: summarize(bookings.filter(b => b.callType === 'video'), now) },
    { label: 'Total audio calls', Icon: Phone, stats: summarize(bookings.filter(b => b.callType === 'voice'), now) },
    { label: 'Total bookings', Icon: CalendarCheck, stats: summarize(bookings, now) },
  ];

  return (
    <dl aria-label="Booking summary" aria-busy={!data} className="mt-4 grid grid-cols-2 gap-2 border-b pb-4 md:grid-cols-4 xl:gap-5">
      {cards.map(({ label, Icon, stats }) => {
        const change = stats?.change ?? 0;
        const Trend = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;
        return (
          <div key={label} className="min-w-0 rounded-lg border p-2 sm:p-2.5">
            <dt className="flex items-center gap-1 rounded-t-md bg-muted px-1 pt-2 text-[10.5px] sm:gap-1.5 sm:px-1.5 text-muted-foreground sm:text-xs">
              <span className="rounded bg-purple-100 p-0.5 text-purple-800"><Icon className="size-3.5" /></span>
              {label}
            </dt>
            <dd className="rounded-b-md bg-muted pb-2 pl-[26px] sm:pl-[30px] text-lg font-semibold tabular-nums">
              {data ? stats?.total.toLocaleString('en-IN') ?? '—' : <span className="block h-7 w-12 animate-pulse rounded bg-border" />}
            </dd>
            <dd className="mt-3 flex flex-wrap items-center gap-1 px-1 text-[11px] text-muted-foreground sm:text-xs">
              {!data ? <span className="h-4 w-24 animate-pulse rounded bg-muted" /> : stats ? (
                <>
                  <span className={`inline-flex items-center gap-1 font-medium ${change > 0 ? 'text-green-700' : change < 0 ? 'text-destructive' : ''}`}>
                    <Trend className="size-3.5" />
                    {change > 0 ? '+' : ''}{change.toLocaleString('en-IN')}
                  </span>
                  from last week
                </>
              ) : 'Not tracked'}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
