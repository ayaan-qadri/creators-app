import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RefreshCcw } from 'lucide-react';
import type { Booking } from '@/types';
import { formatDateRange, formatInr } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DECLINE_REASONS, declineSchema, type DeclineFormValues } from '../bookings.utils';

export function DeclineModal({ booking, busy, onClose, onConfirm }: {
  booking: Booking; busy: boolean; onClose: () => void; onConfirm: (v: DeclineFormValues) => void;
}) {
  const { register, handleSubmit, setValue, watch, control } = useForm<DeclineFormValues>({
    resolver: zodResolver(declineSchema),
    defaultValues: { reason: DECLINE_REASONS[0], message: '', sendBookingLink: true, refund: true },
  });
  const reason = watch('reason');
  const message = watch('message') || '';
  const firstName = booking.clientName.split(' ')[0];

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="gap-4 p-5 sm:max-w-[460px]">
        <DialogHeader className="gap-1">
          <DialogTitle>Decline {firstName}'s request?</DialogTitle>
          <DialogDescription className="text-xs">
            {formatDateRange(booking.scheduledStart, booking.scheduledEnd)} &middot; {booking.callType === 'video' ? 'Video' : 'Voice'} &middot; {booking.durationMin} min &middot; {formatInr(booking.priceInr)}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onConfirm)} className="space-y-4">
          <div>
            <Label className="mb-2 block text-xs font-semibold">Reason</Label>
            <div className="flex flex-wrap gap-1.5">
              {DECLINE_REASONS.map((r) => (
                <Button
                  key={r}
                  type="button"
                  size="sm"
                  variant={reason === r ? 'default' : 'secondary'}
                  onClick={() => setValue('reason', r)}
                  className="whitespace-nowrap rounded-full text-xs"
                >
                  {r}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="decline-message" className="text-xs font-semibold">
              Message for {firstName} <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <p className="text-[11px] text-muted-foreground">{firstName} will see this. A short note on why helps.</p>
            <Textarea
              id="decline-message"
              rows={3}
              maxLength={300}
              {...register('message')}
              placeholder={`e.g. "So sorry ${firstName}, I'm travelling that day but would love to chat another time!"`}
              className="text-xs"
            />
            <div className="text-right text-[10.5px] text-muted-foreground">{message.length} / 300</div>
          </div>

          <Controller
            control={control}
            name="sendBookingLink"
            render={({ field }) => (
              <label className="flex cursor-pointer items-start gap-2.5 text-xs">
                <Checkbox checked={field.value} onCheckedChange={(c) => field.onChange(Boolean(c))} className="mt-0.5" />
                <span>
                  <span className="block font-semibold text-foreground">Send my booking link so {firstName} can pick another time</span>
                  <span className="block text-[11px] text-muted-foreground">They'll see your open times for the next 30 days.</span>
                </span>
              </label>
            )}
          />

          <div className="flex items-center gap-2 rounded-lg bg-muted/70 px-3 py-2.5 text-[11.5px] text-muted-foreground">
            <RefreshCcw className="h-3.5 w-3.5 shrink-0" />
            <span>{firstName} gets {formatInr(booking.priceInr)} back automatically. The slot opens up for others.</span>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={busy} className="bg-destructive text-white hover:bg-destructive/90">
              {busy ? 'Declining...' : 'Decline request'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
