import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import type { UnavailableDay } from '@/types';
import { formatUnavailableRange } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { unavailableDaySchema, type UnavailableDayFormValues } from '../availability.utils';

export function UnavailableDaysCard({ items, busy, onAdd, onDelete }: { items: UnavailableDay[]; busy: boolean; onAdd: (v: UnavailableDayFormValues) => Promise<void>; onDelete: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<UnavailableDayFormValues>({
    resolver: zodResolver(unavailableDaySchema), defaultValues: { label: '', startDate: '', endDate: '' },
  });
  const [startDate, endDate] = [watch('startDate'), watch('endDate')];

  return (
    <Card className="gap-0 p-4 shadow-none">
      <h3 className="text-[14px] font-semibold">Unavailable days</h3>
      <p className="mt-0.5 text-[11.5px] text-muted-foreground">No one can book you on these days.</p>
      <div className="mt-3 space-y-2">
        {!items.length ? <p className="text-xs text-muted-foreground">No blocked dates yet.</p> : items.map((u) => {
          const fmt = formatUnavailableRange(u.startDate, u.endDate);
          return (
            <div key={u.id} className="flex items-center justify-between gap-2 rounded-xl border bg-muted/40 px-3 py-2.5">
              <div className="flex items-center gap-3">
                <div className="text-center leading-tight"><div className="text-[9.5px] font-semibold tracking-wider text-muted-foreground">{fmt.month}</div><div className="text-[13px] font-bold">{fmt.range}</div></div>
                <div><div className="text-[12.5px] font-semibold">{u.label}</div><div className="text-[11px] text-muted-foreground">Unavailable all day</div></div>
              </div>
              <Button variant="ghost" size="icon-xs" aria-label={`Remove ${u.label}`} onClick={() => onDelete(u.id)}><X className="h-3.5 w-3.5" /></Button>
            </div>
          );
        })}
      </div>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="mt-3 h-8 w-full text-[12.5px] font-semibold">Add unavailable days</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Add unavailable days</DialogTitle><DialogDescription>Block dates when you can't take 1:1 calls.</DialogDescription></DialogHeader>
          <form onSubmit={handleSubmit(async (v) => { try { await onAdd(v); reset(); setOpen(false); } catch { /* toast handled by mutation */ } })} className="space-y-3">
            <div className="space-y-1"><Label className="text-xs">Label</Label><Input {...register('label')} placeholder="e.g. Travelling, Vacation" />{errors.label && <p className="text-xs text-destructive">{errors.label.message}</p>}</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Start date</Label><Input type="date" className="text-xs" {...register('startDate', { onChange: (e) => (!endDate || endDate < e.target.value) && setValue('endDate', e.target.value) })} /></div>
              <div className="space-y-1"><Label className="text-xs">End date</Label><Input type="date" min={startDate} className="text-xs" {...register('endDate')} /></div>
            </div>
            {(errors.startDate || errors.endDate) && <p className="text-xs text-destructive">{errors.startDate?.message || errors.endDate?.message}</p>}
            <DialogFooter className="mt-4"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add blocked days'}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
