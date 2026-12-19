import { AlertTriangle, Check } from 'lucide-react';
import type { Booking } from '@/types';
import { formatDateRange, formatInr, getInitials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export function BookingDetailsDrawer({ booking, busy, onClose, onAccept, onDecline, onCancel, onJoin }: {
  booking: Booking; busy: boolean; onClose: () => void;
  onAccept: (b: Booking) => void; onDecline: (b: Booking) => void; onCancel: (b: Booking) => void; onJoin: (b: Booking) => void;
}) {
  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-105">
        <SheetHeader className="border-b px-6 py-4"><SheetTitle>{booking.status === 'pending' ? 'Call request details' : 'Booking details'}</SheetTitle></SheetHeader>
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <Avatar className="size-12"><AvatarFallback className="text-sm font-semibold">{getInitials(booking.clientName)}</AvatarFallback></Avatar>
              <div><h4 className="text-base font-semibold">{booking.clientName}</h4><p className="text-xs text-muted-foreground">{booking.clientHandle} · {booking.clientType === 'brand' ? 'Brand inquiry' : 'Fan booking'}</p></div>
            </div>
            <Badge
              variant="secondary"
              className={
                booking.status === 'completed'
                  ? 'bg-emerald-50 text-emerald-700 capitalize'
                  : booking.status === 'pending'
                    ? 'bg-amber-50 text-amber-700 capitalize'
                    : 'capitalize'
              }
            >
              {booking.status}
            </Badge>
          </div>
          <dl className="divide-y divide-border border-y border-border text-sm">
            {[
              ['Session', `${booking.callType === 'video' ? 'Video' : 'Voice'} · ${booking.durationMin} min`],
              ['Payout', formatInr(booking.priceInr)],
              ['Scheduled', formatDateRange(booking.scheduledStart, booking.scheduledEnd)],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 text-xs font-medium text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          {booking.repeatCount > 0 && <Badge variant="secondary" className="gap-1 font-medium"><Check className="h-3 w-3" /> Repeat caller ({booking.repeatCount} prior)</Badge>}
          {(booking.declineReason || booking.declineMessage || booking.refunded) && (
            <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold uppercase tracking-wide text-amber-900">Outcome</span>
                {booking.refunded && <Badge variant="secondary" className="bg-amber-100 text-amber-800">Refunded {formatInr(booking.refundAmount)}</Badge>}
              </div>
              {booking.declineReason && <p><span className="font-medium">Reason:</span> {booking.declineReason}</p>}
              {booking.declineMessage && <p className="text-amber-900/90">“{booking.declineMessage}”</p>}
            </div>
          )}
          {booking.note && <div><div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Note from {booking.clientName.split(' ')[0]}</div><p className="rounded-xl bg-muted/50 p-3.5 text-sm leading-relaxed">“{booking.note}”</p></div>}
          {booking.conflictCount > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>There is {booking.conflictCount} other pending request for this slot. Accepting this one automatically declines & refunds the conflicting request.</span>
            </div>
          )}
        </div>
        {booking.status === 'pending' && (
          <div className="flex gap-3 border-t px-6 py-4">
            <Button variant="outline" onClick={() => onDecline(booking)} className="h-10 flex-1 font-semibold">Decline</Button>
            <Button disabled={busy} onClick={() => onAccept(booking)} className="h-10 flex-1 font-semibold">Accept request</Button>
          </div>
        )}
        {booking.status === 'upcoming' && (
          <div className="flex gap-3 border-t px-6 py-4">
            <Button variant="outline" onClick={() => onCancel(booking)} className="h-10 flex-1 border-destructive/30 font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">Cancel call</Button>
            <Button onClick={() => onJoin(booking)} className="h-10 flex-1 font-semibold">Open call room</Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
