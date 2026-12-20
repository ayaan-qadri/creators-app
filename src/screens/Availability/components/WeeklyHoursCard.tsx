import { useState } from 'react';
import { toast } from 'sonner';
import { Check, Copy, Plus, X } from 'lucide-react';
import type { DayAvailability, TimeRange } from '@/types';
import { formatTime12h } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TIME_OPTIONS, slotsMatch } from '../availability.utils';

function formatSlotsSummary(d: DayAvailability) {
  if (!d.enabled || !d.slots.length) return 'Unavailable';
  return d.slots.map((s) => `${formatTime12h(s.start)} - ${formatTime12h(s.end)}`).join(', ');
}

function formatDayList(days: string[]) {
  const short = days.map((d) => d.slice(0, 3));
  return short.length <= 2 ? short.join(' and ') : `${short.slice(0, -1).join(', ')} and ${short[short.length - 1]}`;
}

function isTimeInSlots(time: string, slots: TimeRange[], mode: 'start' | 'end') {
  return slots.some((s) => (mode === 'start' ? time >= s.start && time < s.end : time > s.start && time <= s.end));
}

export function WeeklyHoursCard({ weeklyHours, onChange }: { weeklyHours: DayAvailability[]; onChange: (n: DayAvailability[]) => void }) {
  const [addingDay, setAddingDay] = useState<string | null>(null);
  const [start, setStart] = useState('19:00');
  const [end, setEnd] = useState('21:00');
  const [copyDay, setCopyDay] = useState<string | null>(null);
  const [targets, setTargets] = useState<string[]>([]);

  const toggle = (name: DayAvailability['day']) =>
    onChange(weeklyHours.map((d) => (d.day === name ? { ...d, enabled: !d.enabled, slots: !d.enabled && !d.slots.length ? [{ start: '10:00', end: '14:00' }] : d.slots } : d)));

  const remove = (name: string, idx: number) =>
    onChange(weeklyHours.map((d) => {
      if (d.day !== name) return d;
      const slots = d.slots.filter((_, i) => i !== idx);
      return { ...d, slots, enabled: slots.length > 0 };
    }));

  const openAdd = (d: DayAvailability) => {
    if (addingDay === d.day) return setAddingDay(null);
    const nextFree = TIME_OPTIONS.find((t) => t >= '18:00' && !isTimeInSlots(t, d.slots, 'start'))
      || TIME_OPTIONS.find((t) => !isTimeInSlots(t, d.slots, 'start'))
      || '19:00';
    const nextIdx = TIME_OPTIONS.indexOf(nextFree);
    const suggestedEnd = TIME_OPTIONS[Math.min(TIME_OPTIONS.length - 1, nextIdx + 4)] || '21:00';
    setStart(nextFree);
    setEnd(suggestedEnd);
    setAddingDay(d.day);
  };

  const add = (name: string) => {
    if (end <= start) return toast.error('End time must be after start time.');
    const day = weeklyHours.find((d) => d.day === name);
    const overlaps = day?.slots.some((s) => start < s.end && end > s.start);
    if (overlaps) return toast.error('This slot overlaps with an existing time range.');
    onChange(weeklyHours.map((d) => (d.day === name ? { ...d, enabled: true, slots: [...d.slots, { start, end }].sort((a, b) => a.start.localeCompare(b.start)) } : d)));
    setAddingDay(null);
  };

  const copy = (src: DayAvailability) => {
    onChange(weeklyHours.map((d) => (targets.includes(d.day) ? { ...d, enabled: src.enabled, slots: structuredClone(src.slots) } : d)));
    toast.info(`Copied ${src.day}'s hours to ${targets.length === 1 ? targets[0] : `${targets.length} days`}`);
    setCopyDay(null);
    setTargets([]);
  };

  return (
    <Card className="gap-0 p-3 shadow-none sm:p-4">
      <h2 className="text-[15.5px] font-semibold">Weekly hours</h2>
      <p className="mt-0.5 text-[12px] text-muted-foreground">Set when you're free. Fans and brands book from these hours, and you approve every request.</p>
      <div className="mt-2 divide-y">
        {weeklyHours.map((d) => {
          const sameDays = weeklyHours.filter((x) => x.day !== d.day && x.enabled === d.enabled && slotsMatch(x.slots, d.slots));
          const copyBtnLabel = targets.length === 0 ? 'Select days' : targets.length === 1 ? `Copy to ${targets[0]}` : `Copy to ${targets.length} days`;
          return (
            <div key={d.day} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
              <div className="flex min-h-8 flex-1 flex-wrap items-center gap-2.5">
                <label className="flex w-28 shrink-0 cursor-pointer items-center gap-2.5">
                  <Checkbox checked={d.enabled} onCheckedChange={() => toggle(d.day)} />
                  <span className="text-[13px] font-medium">{d.day}</span>
                </label>

                {!d.enabled ? (
                  <span className="text-[12.5px] text-muted-foreground">Unavailable</span>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    {d.slots.map((s, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[12px] font-medium">
                        {formatTime12h(s.start)} - {formatTime12h(s.end)}
                        <button type="button" aria-label={`Remove ${d.day} ${formatTime12h(s.start)} to ${formatTime12h(s.end)}`} onClick={() => remove(d.day, i)} className="text-muted-foreground hover:text-destructive">
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}

                    {addingDay === d.day ? (
                      <div className="inline-flex flex-wrap items-center gap-1.5">
                        <Select value={start} onValueChange={setStart}>
                          <SelectTrigger className="h-8 w-[104px] bg-background text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {TIME_OPTIONS.map((t) => {
                              const inUse = isTimeInSlots(t, d.slots, 'start');
                              return (
                                <SelectItem key={t} value={t} disabled={inUse} className="text-xs">
                                  <span className="flex w-full items-center justify-between gap-3">
                                    <span>{formatTime12h(t)}</span>
                                    {inUse && <span className="text-[10px] text-muted-foreground">In use</span>}
                                  </span>
                                </SelectItem>
                              );
                            })}
                            <div className="border-t border-border px-2 py-1.5 text-[10.5px] text-muted-foreground">
                              Times already in your hours are greyed out.
                            </div>
                          </SelectContent>
                        </Select>
                        <span className="text-xs text-muted-foreground">-</span>
                        <Select value={end} onValueChange={setEnd}>
                          <SelectTrigger className="h-8 w-[104px] bg-background text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {TIME_OPTIONS.map((t) => {
                              const inUse = t <= start || isTimeInSlots(t, d.slots, 'end');
                              return (
                                <SelectItem key={t} value={t} disabled={inUse} className="text-xs">
                                  <span className="flex w-full items-center justify-between gap-3">
                                    <span>{formatTime12h(t)}</span>
                                    {isTimeInSlots(t, d.slots, 'end') && <span className="text-[10px] text-muted-foreground">In use</span>}
                                  </span>
                                </SelectItem>
                              );
                            })}
                            <div className="border-t border-border px-2 py-1.5 text-[10.5px] text-muted-foreground">
                              Times already in your hours are greyed out.
                            </div>
                          </SelectContent>
                        </Select>
                        <Button type="button" size="icon-sm" aria-label="Confirm time slot" onClick={() => add(d.day)}>
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label="Cancel adding slot" onClick={() => setAddingDay(null)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <Button type="button" variant="outline" size="icon-sm" aria-label={`Add time slot for ${d.day}`} className="rounded-full" onClick={() => openAdd(d)}>
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <Popover open={copyDay === d.day} onOpenChange={(o) => { setCopyDay(o ? d.day : null); setTargets([]); }}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="xs" className="gap-1 text-muted-foreground">
                    <Copy className="h-3 w-3" />Copy
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 p-3.5">
                  <div className="text-xs font-semibold text-foreground">Copy {d.day}'s hours to</div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{formatSlotsSummary(d)}</p>
                  {sameDays.length > 0 && (
                    <div className="mt-2.5 rounded-lg bg-muted px-2.5 py-2 text-[11px] leading-snug text-muted-foreground">
                      {formatDayList(sameDays.map((x) => x.day))} already {sameDays.length === 1 ? 'has' : 'have'} these hours, so there's nothing to copy.
                    </div>
                  )}
                  <div className="mt-2.5 space-y-1">
                    {weeklyHours.filter((x) => x.day !== d.day).map((x) => {
                      const same = x.enabled === d.enabled && slotsMatch(x.slots, d.slots);
                      const checked = targets.includes(x.day);
                      const turnsOn = !x.enabled && d.enabled;
                      return (
                        <label
                          key={x.day}
                          className={`flex items-center justify-between rounded-md px-2 py-1.5 text-xs ${same ? 'cursor-not-allowed opacity-55' : 'cursor-pointer hover:bg-muted/60'}`}
                        >
                          <span className="flex items-center gap-2">
                            <Checkbox
                              checked={checked}
                              disabled={same}
                              onCheckedChange={() => !same && setTargets((p) => (checked ? p.filter((v) => v !== x.day) : [...p, x.day]))}
                            />
                            <span>{x.day}</span>
                          </span>
                          {same ? (
                            <span className="text-[10.5px] text-muted-foreground">Same hours</span>
                          ) : turnsOn ? (
                            <span className="text-[10.5px] text-muted-foreground">Turns it on</span>
                          ) : null}
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[10.5px] text-muted-foreground">Replaces the hours on the days you pick.</p>
                  <div className="mt-3 flex items-center justify-end gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setCopyDay(null)}>Cancel</Button>
                    <Button type="button" size="sm" disabled={!targets.length} onClick={() => copy(d)}>{copyBtnLabel}</Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#f5f6f8] p-3 text-[11.5px] text-[#343447]">
        <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-0.5 size-3.5 shrink-0" fill="none" stroke="currentColor" strokeLinejoin="round">
          <path d="M2.5 2.5h11V6c0 4-2.1 6.5-5.5 7.5C4.6 12.5 2.5 10 2.5 6Z" />
        </svg>
        <span>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span>
      </div>
    </Card>
  );
}
