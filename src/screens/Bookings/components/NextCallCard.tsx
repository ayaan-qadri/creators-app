import { JOIN_WINDOW, MINUTE, type Call } from '@/store/useCallAlertStore';
import { formatCountdown, formatDayLabel, getInitials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';


export function NextCallCard({ booking, now, busy, onJoin }: {
  booking: Call; now: number; busy: boolean; onJoin: () => void;
}) {
  const msToStart = new Date(booking.scheduledStart).getTime() - now;
  const open = msToStart <= JOIN_WINDOW;
  const live = msToStart <= 0;
  const firstName = booking.clientName.split(' ')[0];
  const opensAt = new Date(new Date(booking.scheduledStart).getTime() - JOIN_WINDOW).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const topRightLabel = live ? `Started ${Math.floor(-msToStart / MINUTE)} min ago`
    : open ? `in ${Math.ceil(msToStart / MINUTE)} min` : formatCountdown(booking.scheduledStart);

  return (
    <div className="rounded-2xl bg-primary p-3 text-primary-foreground">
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
        onClick={onJoin}
        className={`mt-3 h-9 w-full font-semibold ${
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
