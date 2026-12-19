import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Booking } from '@/types';
import { formatInr } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DECLINE_REASONS, declineSchema, type DeclineFormValues } from '../bookings.utils';

export function DeclineModal({ booking, busy, onClose, onConfirm }: { booking: Booking; busy: boolean; onClose: () => void; onConfirm: (v: DeclineFormValues) => void }) {
  const { register, handleSubmit, setValue, watch, control } = useForm<DeclineFormValues>({
    resolver: zodResolver(declineSchema), defaultValues: { reason: 'Schedule conflict', message: '', refund: true },
  });
  const reason = watch('reason'), firstName = booking.clientName.split(' ')[0];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Decline {firstName}'s request?</DialogTitle>
          <DialogDescription>Let them know why so they can optionally pick another slot.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onConfirm)} className="space-y-4 pt-1">
          <div>
            <Label className="mb-2 block text-xs">Reason</Label>
            <div className="flex flex-wrap gap-1.5">
              {DECLINE_REASONS.map((r) => (
                <Button key={r} type="button" size="sm" variant={reason === r ? 'default' : 'secondary'} onClick={() => setValue('reason', r)} className="whitespace-nowrap rounded-full text-xs">{r}</Button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Message to {firstName} (optional)</Label>
            <Textarea rows={3} {...register('message')} placeholder="Sorry I can't make this time — feel free to pick another slot next week!" />
          </div>
          <Controller control={control} name="refund" render={({ field }) => (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-muted/60 px-3 py-2.5 text-xs font-medium">
              <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(Boolean(c))} />
              Refund {formatInr(booking.priceInr)} automatically to {firstName}
            </label>
          )} />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={busy} className="bg-destructive text-white hover:bg-destructive/90">{busy ? 'Declining…' : 'Decline request'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
