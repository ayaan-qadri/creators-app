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

export function BookingSummary({ data }: { data: BookingsData }) {
  const bookings = [...data.upcoming, ...data.past.filter(b => b.status === 'completed')];
  const now = Date.now();
  const cards = [
    { label: 'Live streams', Icon: Radio, tone: 'bg-rose-50 text-rose-600', stats: null },
    { label: 'Video calls', Icon: Video, tone: 'bg-indigo-50 text-indigo-600', stats: summarize(bookings.filter(b => b.callType === 'video'), now) },
    { label: 'Audio calls', Icon: Phone, tone: 'bg-teal-50 text-teal-700', stats: summarize(bookings.filter(b => b.callType === 'voice'), now) },
    { label: 'Total bookings', Icon: CalendarCheck, tone: 'bg-sky-50 text-sky-700', stats: summarize(bookings, now) },
  ];

  return (
    <dl aria-label="Booking summary" className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4 xl:gap-3">
      {cards.map(({ label, Icon, tone, stats }) => {
        const change = stats?.change ?? 0;
        const Trend = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;
        const trendTone = change > 0 ? 'bg-emerald-50 text-emerald-700'
          : change < 0 ? 'bg-rose-50 text-rose-700' : 'bg-muted text-muted-foreground';
        return (
          <div key={label} className="@container min-w-0 rounded-xl border bg-card px-2.5 py-2 sm:px-3">
            <dt className="flex items-center justify-between gap-1 text-xs font-medium text-zinc-600 xl:text-[13px]">
              {label}
              <span className={`grid size-6 shrink-0 place-items-center rounded-lg sm:size-7 ${tone}`}>
                <Icon className="size-3.5 sm:size-4" aria-hidden="true" />
              </span>
            </dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-muted-foreground">
              <span className="text-xl font-semibold leading-7 tracking-tight text-foreground tabular-nums xl:text-2xl">
                {stats ? stats.total.toLocaleString('en-IN') : <span className="text-zinc-400">—</span>}
              </span>
              {stats ? (
                <>
                  <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${trendTone}`}>
                    <Trend className="size-3" aria-hidden="true" />
                    {change > 0 ? '+' : ''}{change.toLocaleString('en-IN')}
                  </span>
                  <span className="sr-only @[10rem]:not-sr-only">vs last week</span>
                </>
              ) : 'Not tracked'}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
