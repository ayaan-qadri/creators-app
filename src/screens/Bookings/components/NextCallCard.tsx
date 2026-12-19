import type { Booking } from '@/types';
import { formatCountdown, formatDayLabel, getInitials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { CallPreviewMode } from '../bookings.utils';

export function NextCallCard({ booking, previewMode, busy, onJoin }: {
  booking: Booking; previewMode: CallPreviewMode; busy: boolean; onJoin: (b: Booking) => void;
}) {
  const msToStart = new Date(booking.scheduledStart).getTime() - Date.now();
  const open = previewMode !== 'normal' || msToStart <= 600_000;
  const live = previewMode === 'live' || (previewMode === 'normal' && msToStart <= 0);
  const firstName = booking.clientName.split(' ')[0];
  const opensAt = new Date(new Date(booking.scheduledStart).getTime() - 600_000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const topRightLabel = previewMode === 'live'
    ? 'Started 2 min ago'
    : previewMode === 'soon'
      ? 'in 8 min'
      : live
        ? `Started ${Math.round(-msToStart / 60_000)} min ago`
        : formatCountdown(booking.scheduledStart);

  return (
    <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
      <div className="flex items-center justify-between text-[11px] font-medium">
        {live ? (
          <span className="inline-flex items-center gap-1.5 text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Live now
          </span>
        ) : (
          <span className="text-white/75">Next call</span>
        )}
        <span className="text-white/75">{topRightLabel}</span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <Avatar className="size-9"><AvatarFallback className="bg-white/15 text-xs font-semibold text-white">{getInitials(booking.clientName)}</AvatarFallback></Avatar>
        <div className="min-w-0">
          <div className="truncate text-[14.5px] font-semibold">{booking.clientName}</div>
          <div className="truncate text-[12px] text-white/75">{formatDayLabel(booking.scheduledStart)} &middot; {new Date(booking.scheduledStart).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} &middot; {booking.callType === 'video' ? 'Video' : 'Voice'} &middot; {booking.durationMin} min</div>
        </div>
      </div>
      <Button
        disabled={!open || busy}
        onClick={() => onJoin(booking)}
        className={`mt-4 h-9 w-full font-semibold ${
          live
            ? 'bg-destructive text-white hover:bg-destructive/90'
            : open
              ? 'bg-background text-foreground hover:bg-background/90'
              : 'bg-white/15 text-white/90 disabled:opacity-100'
        }`}
      >
        {live ? 'Join now' : open ? 'Join call' : `Opens at ${opensAt}`}
      </Button>
      <p className="mt-2 text-[11px] text-white/75">
        {live
          ? `${firstName} is waiting for you.`
          : open
            ? `Check your camera and mic in the lobby before ${firstName} joins.`
            : 'You can join 10 minutes before the call.'}
      </p>
    </div>
  );
}
