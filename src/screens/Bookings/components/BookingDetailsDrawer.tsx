import { useMemo } from 'react';
import { Calendar, Clock, CreditCard, Check } from 'lucide-react';
import type { Booking } from '@/types';
import { formatDateRange, formatInr, getHoursUntil, getInitials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export function BookingDetailsDrawer({ booking, busy, onClose, onAccept, onDecline, onCancel, onJoin }: {
  booking: Booking; busy: boolean; onClose: () => void;
  onAccept: (b: Booking) => void; onDecline: (b: Booking) => void; onCancel: (b: Booking) => void; onJoin: (b: Booking) => void;
}) {
  const firstName = booking.clientName.split(' ')[0];
  const hrs = getHoursUntil(booking.expiresAt);
  const memberSince = useMemo(() => {
    const d = new Date(booking.createdAt);
    d.setMonth(d.getMonth() - 2);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }, [booking.createdAt]);

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()} className="flex w-full flex-col gap-0 p-0 sm:max-w-[420px]">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle className="sr-only">{booking.status === 'pending' ? 'Call request details' : 'Booking details'}</SheetTitle>
          <div className="flex items-start gap-3 pr-6">
            <Avatar className="size-10 shrink-0"><AvatarFallback className="text-xs font-semibold">{getInitials(booking.clientName)}</AvatarFallback></Avatar>
            <div className="min-w-0">
              <div className="truncate text-[15px] font-semibold text-foreground">{booking.clientName}</div>
              <p className="text-xs text-muted-foreground">
                {booking.clientHandle} &middot; {booking.clientType === 'brand' ? 'Brand' : 'Fan'} since {memberSince}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {booking.status === 'pending' ? (
                  <>
                    <Badge variant="secondary" className="text-[10.5px] font-medium">
                      {booking.repeatCount > 0 ? `Repeat caller (${booking.repeatCount})` : 'First-time booking'}
                    </Badge>
                    {hrs > 0 && (
                      <Badge variant="secondary" className="gap-1 bg-amber-50 text-[10.5px] font-semibold text-amber-800">
                        <Clock className="h-3 w-3" />Respond in {hrs}h
                      </Badge>
                    )}
                  </>
                ) : (
                  <Badge variant="secondary" className={booking.status === 'completed' ? 'bg-emerald-50 text-emerald-700 capitalize' : 'capitalize'}>
                    {booking.status}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <div className="text-[11px] font-medium text-muted-foreground">Call</div>
                <div className="text-sm font-semibold text-foreground">{booking.callType === 'video' ? 'Video call' : 'Voice call'} &middot; {booking.durationMin} min</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <div className="text-[11px] font-medium text-muted-foreground">When</div>
                <div className="text-sm font-semibold text-foreground">{formatDateRange(booking.scheduledStart, booking.scheduledEnd)} IST</div>
                {booking.conflictCount > 0 && (
                  <p className="mt-0.5 text-[11.5px] text-amber-800">
                    {booking.conflictCount} other request{booking.conflictCount > 1 ? 's' : ''} for this time. The first one you accept gets the slot
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <div className="text-[11px] font-medium text-muted-foreground">Payment</div>
                <div className="text-sm font-semibold text-foreground">{formatInr(booking.priceInr)} paid</div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                  {booking.refunded
                    ? `Refunded ${formatInr(booking.refundAmount)} to ${firstName}.`
                    : booking.status === 'completed'
                      ? 'Released to your wallet.'
                      : `Held safely until you accept. Refunded to ${firstName} automatically if you decline.`}
                </p>
              </div>
            </div>
          </div>

          {booking.repeatCount > 0 && booking.status !== 'pending' && (
            <Badge variant="secondary" className="gap-1 font-medium"><Check className="h-3 w-3" /> Repeat caller ({booking.repeatCount} prior)</Badge>
          )}

          {(booking.declineReason || booking.declineMessage) && (
            <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
              <div className="font-semibold uppercase tracking-wide text-amber-900">Outcome</div>
              {booking.declineReason && <p><span className="font-medium">Reason:</span> {booking.declineReason}</p>}
              {booking.declineMessage && <p className="text-amber-900/90">"{booking.declineMessage}"</p>}
            </div>
          )}

          {booking.note && (
            <div className="border-t border-border pt-4">
              <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">Message from {firstName}</div>
              <p className="rounded-xl bg-muted/50 p-3.5 text-sm leading-relaxed text-foreground">"{booking.note}"</p>
            </div>
          )}
        </div>

        {booking.status === 'pending' && (
          <div className="flex justify-end gap-2.5 border-t px-6 py-4">
            <Button variant="outline" onClick={() => onDecline(booking)} className="h-9 border-destructive/35 px-4 font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">Decline</Button>
            <Button disabled={busy} onClick={() => onAccept(booking)} className="h-9 px-5 font-semibold">Accept</Button>
          </div>
        )}
        {booking.status === 'upcoming' && (
          <div className="flex justify-end gap-2.5 border-t px-6 py-4">
            <Button variant="outline" onClick={() => onCancel(booking)} className="h-9 border-destructive/35 px-4 font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">Cancel call</Button>
            <Button onClick={() => onJoin(booking)} className="h-9 px-5 font-semibold">Open call room</Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
