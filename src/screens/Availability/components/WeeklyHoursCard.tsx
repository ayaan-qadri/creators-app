import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, Plus, ShieldCheck, X } from 'lucide-react';
import type { DayAvailability } from '@/types';
import { formatTime12h } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TIME_OPTIONS, slotsMatch } from '../availability.utils';

export function WeeklyHoursCard({ weeklyHours, onChange }: { weeklyHours: DayAvailability[]; onChange: (n: DayAvailability[]) => void }) {
  const [addingDay, setAddingDay] = useState<string | null>(null);
  const [start, setStart] = useState('17:00');
  const [end, setEnd] = useState('19:00');
  const [copyDay, setCopyDay] = useState<string | null>(null);
  const [targets, setTargets] = useState<string[]>([]);

  const toggle = (name: DayAvailability['day']) => onChange(weeklyHours.map((d) => (d.day === name ? { ...d, enabled: !d.enabled, slots: !d.enabled && !d.slots.length ? [{ start: '10:00', end: '14:00' }] : d.slots } : d)));
  const remove = (name: string, idx: number) => onChange(weeklyHours.map((d) => { if (d.day !== name) return d; const slots = d.slots.filter((_, i) => i !== idx); return { ...d, slots, enabled: slots.length > 0 }; }));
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
    toast.info(`Copied ${src.day}'s hours to ${targets.length} day${targets.length > 1 ? 's' : ''}`);
    setCopyDay(null); setTargets([]);
  };

  return (
    <Card className="gap-0 p-4 shadow-none sm:p-5">
      <h2 className="text-[15.5px] font-semibold">Weekly hours</h2>
      <p className="mt-0.5 text-[12px] text-muted-foreground">Set when you're free. Fans and brands book from these hours — you approve every request.</p>
      <div className="mt-3 divide-y">
        {weeklyHours.map((d) => (
          <div key={d.day} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <div className="flex min-h-8 flex-1 flex-wrap items-center gap-3">
              <label className="flex w-32 cursor-pointer items-center gap-2.5"><Checkbox checked={d.enabled} onCheckedChange={() => toggle(d.day)} /><span className="text-[13px] font-medium">{d.day}</span></label>
              {!d.enabled ? <span className="text-[12.5px] text-muted-foreground">Unavailable</span> : (
                <div className="flex flex-wrap items-center gap-2">
                  {d.slots.map((s, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium">
                      {formatTime12h(s.start)} – {formatTime12h(s.end)}
                      <button type="button" aria-label={`Remove ${d.day} ${formatTime12h(s.start)} to ${formatTime12h(s.end)}`} onClick={() => remove(d.day, i)} className="text-muted-foreground hover:text-destructive"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                  <Button type="button" variant="outline" size="icon-sm" aria-label={`Add time slot for ${d.day}`} className="rounded-full" onClick={() => { setAddingDay(addingDay === d.day ? null : d.day); setStart('17:00'); setEnd('19:00'); }}><Plus className="h-3.5 w-3.5" /></Button>
                </div>
              )}
            </div>
            <Popover open={copyDay === d.day} onOpenChange={(o) => { setCopyDay(o ? d.day : null); setTargets([]); }}>
              <PopoverTrigger asChild><Button variant="ghost" size="xs" className="gap-1 text-muted-foreground"><Copy className="h-3 w-3" />Copy</Button></PopoverTrigger>
              <PopoverContent align="end" className="w-60 p-3.5">
                <div className="mb-2 text-xs font-semibold">Copy {d.day}'s hours to</div>
                <div className="space-y-1.5">
                  {weeklyHours.filter((x) => x.day !== d.day).map((x) => {
                    const checked = targets.includes(x.day), same = x.enabled === d.enabled && slotsMatch(x.slots, d.slots);
                    return (
                      <label key={x.day} className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1 text-xs hover:bg-muted/60">
                        <span className="flex items-center gap-2"><Checkbox checked={checked} onCheckedChange={() => setTargets((p) => (checked ? p.filter((v) => v !== x.day) : [...p, x.day]))} />{x.day}</span>
                        {same && <span className="text-[10px] text-muted-foreground">Same</span>}
                      </label>
                    );
                  })}
                </div>
                <Button size="sm" disabled={!targets.length} onClick={() => copy(d)} className="mt-3 w-full">Apply</Button>
              </PopoverContent>
            </Popover>
            {addingDay === d.day && (
              <div className="mt-2 flex w-full flex-wrap items-center gap-2 rounded-lg bg-muted/50 px-3 py-2.5 sm:pl-35">
                {[[start, setStart], [end, setEnd]].map(([val, setter], i) => (
                  <div key={i} className="flex items-center gap-2">
                    {i === 1 && <span className="text-xs text-muted-foreground">to</span>}
                    <Select value={val as string} onValueChange={setter as (v: string) => void}>
                      <SelectTrigger className="h-8 w-28 bg-background text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>{TIME_OPTIONS.map((t) => <SelectItem key={t} value={t} className="text-xs">{formatTime12h(t)}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                ))}
                <Button size="sm" onClick={() => add(d.day)}>Add</Button>
                <Button variant="ghost" size="sm" onClick={() => setAddingDay(null)}>Cancel</Button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-muted/60 p-3 text-[11.5px] text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>Changes to your hours only apply to new bookings — calls already booked won't change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span>
      </div>
    </Card>
  );
}
