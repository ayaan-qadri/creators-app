import { useMemo, useState } from 'react';
import { AlertTriangle, Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Booking, UnavailableDay } from '@/types';
import { formatUnavailableRange } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { UnavailableDayFormValues } from '../availability.utils';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toIsoDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function buildMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: offset }, () => null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function formatSummaryRange(startIso: string, endIso: string) {
  const s = parseIsoDate(startIso);
  const e = parseIsoDate(endIso);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const days = Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1;
  const label = startIso === endIso ? fmt(s) : `${fmt(s)} - ${fmt(e)}`;
  return `${label} \u00b7 ${days} day${days > 1 ? 's' : ''} unavailable`;
}

function formatShortBlocked(u: UnavailableDay) {
  const fmt = (iso: string) => parseIsoDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return u.startDate === u.endDate ? fmt(u.startDate) : `${fmt(u.startDate)}-${fmt(u.endDate)}`;
}

export function UnavailableDaysCard({ items, upcomingBookings = [], busy, onAdd, onDelete }: {
  items: UnavailableDay[];
  upcomingBookings?: Booking[];
  busy: boolean;
  onAdd: (v: UnavailableDayFormValues) => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const todayIso = toIsoDate(new Date());
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const blockedInMonth = useMemo(() => {
    const ms = toIsoDate(new Date(viewYear, viewMonth, 1));
    const me = toIsoDate(new Date(viewYear, viewMonth + 1, 0));
    return items.filter((u) => u.startDate <= me && u.endDate >= ms);
  }, [items, viewYear, viewMonth]);

  const isBlocked = (iso: string) => items.some((u) => iso >= u.startDate && iso <= u.endDate);

  const effectiveEnd = startDate && endDate ? endDate : startDate;

  const conflictingCalls = useMemo(() => {
    if (!startDate || !effectiveEnd) return [];
    return upcomingBookings.filter((b) => {
      const bDate = toIsoDate(new Date(b.scheduledStart));
      return bDate >= startDate && bDate <= effectiveEnd;
    });
  }, [upcomingBookings, startDate, effectiveEnd]);

  const pickDay = (iso: string) => {
    if (iso < todayIso || isBlocked(iso)) return;
    if (!startDate || (startDate && endDate)) {
      setStartDate(iso);
      setEndDate(null);
      return;
    }
    if (iso < startDate) {
      setEndDate(startDate);
      setStartDate(iso);
      return;
    }
    setEndDate(iso);
  };

  const resetModal = () => {
    setStartDate(null);
    setEndDate(null);
    setNote('');
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear((y) => y - 1); setViewMonth(11); }
    else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear((y) => y + 1); setViewMonth(0); }
    else setViewMonth((m) => m + 1);
  };

  const handleConfirm = async () => {
    if (!startDate) return;
    try {
      await onAdd({ startDate, endDate: effectiveEnd || startDate, label: note.trim() || 'Unavailable' });
      resetModal();
      setOpen(false);
    } catch {
      /* toast handled by mutation */
    }
  };

  return (
    <Card className="gap-0 p-4 shadow-none lg:py-3">
      <h3 className="text-[14px] font-semibold">Unavailable days</h3>
      <p className="mt-0.5 text-[11.5px] text-muted-foreground">No one can book you on these days.</p>
      <div className="mt-3 lg:mt-2 space-y-2">
        {!items.length ? <p className="text-xs text-muted-foreground">No blocked dates yet.</p> : items.map((u) => {
          const fmt = formatUnavailableRange(u.startDate, u.endDate);
          return (
            <div key={u.id} className="flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-3 py-2">
              <div className="flex items-center gap-3">
                <div className="text-center leading-tight">
                  <div className="text-[9.5px] font-semibold tracking-wider text-muted-foreground">{fmt.month}</div>
                  <div className="text-[13px] font-bold">{fmt.range}</div>
                </div>
                <div>
                  <div className="text-[12.5px] font-semibold">{u.label}</div>
                  <div className="text-[11px] text-muted-foreground">Unavailable all day</div>
                </div>
              </div>
              <Button variant="ghost" size="icon-xs" aria-label={`Remove ${u.label}`} onClick={() => onDelete(u.id)}><X className="h-3.5 w-3.5" /></Button>
            </div>
          );
        })}
      </div>
      <Button variant="outline" size="sm" onClick={() => { resetModal(); setOpen(true); }} className="mt-3 lg:mt-2 h-8 w-full text-[12.5px] font-semibold">Add unavailable days</Button>

      <Dialog open={open} onOpenChange={(o) => { if (!o) resetModal(); setOpen(o); }}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader className="gap-1">
            <DialogTitle>Add unavailable days</DialogTitle>
            <DialogDescription className="text-xs">Pick the days you're not available. No one can book you on these days.</DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border border-border p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <Button type="button" variant="ghost" size="icon-xs" aria-label="Previous month" onClick={prevMonth}><ChevronLeft className="h-4 w-4" /></Button>
              <span className="text-xs font-semibold text-foreground">{monthLabel}</span>
              <Button type="button" variant="ghost" size="icon-xs" aria-label="Next month" onClick={nextMonth}><ChevronRight className="h-4 w-4" /></Button>
            </div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="pb-1 text-[10.5px] font-medium text-muted-foreground">{wd}</div>
              ))}
              {cells.map((date, idx) => {
                if (!date) return <div key={`e-${idx}`} className="h-8" />;
                const iso = toIsoDate(date);
                const past = iso < todayIso;
                const blocked = isBlocked(iso);
                const isStart = startDate === iso;
                const isEnd = effectiveEnd === iso;
                const inRange = Boolean(startDate && effectiveEnd && iso > startDate && iso < effectiveEnd);
                const disabled = past || blocked;
                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => pickDay(iso)}
                    title={blocked ? 'Already unavailable' : undefined}
                    className={`mx-auto flex h-8 w-full items-center justify-center text-xs transition-colors ${
                      isStart || isEnd
                        ? 'rounded-lg bg-primary font-semibold text-primary-foreground'
                        : inRange
                          ? 'bg-muted font-medium text-foreground'
                          : disabled
                            ? 'cursor-not-allowed text-muted-foreground/45 line-through decoration-muted-foreground/30'
                            : 'rounded-lg font-medium text-foreground hover:bg-muted'
                    }`}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
            {blockedInMonth.length > 0 && (
              <p className="mt-2.5 border-t border-border pt-2 text-[11px] text-muted-foreground">
                {blockedInMonth.map((u) => `${formatShortBlocked(u)} is already unavailable (${u.label})`).join(' \u00b7 ')}
              </p>
            )}
          </div>

          {startDate && effectiveEnd && (
            <div className="flex items-center gap-2 rounded-lg bg-muted/70 px-3 py-2 text-xs font-medium text-foreground">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span>{formatSummaryRange(startDate, effectiveEnd)}</span>
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="unavail-note" className="text-xs font-medium">Note for yourself <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Input id="unavail-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={60} placeholder="Goa shoot" className="h-9 text-xs" />
          </div>

          {conflictingCalls.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>{conflictingCalls.length} booked call{conflictingCalls.length > 1 ? 's fall' : ' falls'} on these days</span>
              </div>
              <ul className="mt-1.5 space-y-1">
                {conflictingCalls.map((b) => {
                  const when = new Date(b.scheduledStart).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                  const time = new Date(b.scheduledStart).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
                  return (
                    <li key={b.id} className="flex flex-wrap items-baseline justify-between gap-2 text-[11.5px]">
                      <span className="font-semibold text-foreground">{b.clientName}</span>
                      <span className="text-amber-900/85">{when} &middot; {time} &middot; {b.callType === 'video' ? 'Video' : 'Voice'}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-[11px] leading-snug text-amber-900/85">
                These calls stay booked. If you can't make one, cancel it from Upcoming and they'll get your booking link to pick another time.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={() => { resetModal(); setOpen(false); }}>Cancel</Button>
            <Button type="button" size="sm" disabled={!startDate || busy} onClick={handleConfirm}>
              {busy ? 'Adding...' : 'Add unavailable days'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
