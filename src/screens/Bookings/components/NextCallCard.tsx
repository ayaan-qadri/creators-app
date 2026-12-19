import type { Booking } from '@/types';
import { formatCountdown, getInitials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { CallPreviewMode } from '../bookings.utils';

export function NextCallCard({ booking, previewMode, busy, onModeChange, onJoin }: {
  booking: Booking; previewMode: CallPreviewMode; busy: boolean; onModeChange: (m: CallPreviewMode) => void; onJoin: (b: Booking) => void;
}) {
  const ms = new Date(booking.scheduledStart).getTime() - Date.now();
  const open = previewMode !== 'normal' || ms <= 600_000;
  const live = previewMode === 'live' || ms <= 0;
  const opensAt = new Date(new Date(booking.scheduledStart).getTime() - 600_000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return (
    <div className="rounded-2xl bg-[#111111] p-5 text-white shadow-sm">
      <div className="flex justify-between text-[11px] font-medium text-white/65">
        <span>Next call</span><span>{live ? 'Live now' : previewMode === 'soon' ? 'In 10m' : formatCountdown(booking.scheduledStart)}</span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Avatar className="size-9"><AvatarFallback className="bg-white/15 text-xs font-semibold text-white">{getInitials(booking.clientName)}</AvatarFallback></Avatar>
        <div className="min-w-0">
          <div className="truncate text-[15px] font-semibold">{booking.clientName}</div>
          <div className="truncate text-[12px] text-white/65">{new Date(booking.scheduledStart).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} · {booking.callType === 'video' ? 'Video' : 'Voice'} · {booking.durationMin} min</div>
        </div>
      </div>
      <Button disabled={!open || busy} onClick={() => onJoin(booking)} className={`mt-5 h-10 w-full font-semibold ${open ? 'bg-white text-[#111111] hover:bg-white/90' : 'bg-white/15 text-white/80 disabled:opacity-100'}`}>
        {live ? 'Join now' : previewMode === 'soon' ? 'Join call (window open)' : `Opens at ${opensAt}`}
      </Button>
      <p className="mt-2.5 text-[11px] text-white/55">You can join 10 minutes before the call.</p>
      <div className="mt-4 flex gap-1 rounded-lg bg-white/10 p-1 text-[10px]">
        {(['normal', 'soon', 'live'] as const).map((m) => (
          <button key={m} onClick={() => onModeChange(m)} className={`flex-1 rounded-md py-1 font-medium ${previewMode === m ? 'bg-white text-[#111111]' : 'text-white/70 hover:text-white'}`}>
            {m === 'normal' ? 'Locked' : m === 'soon' ? '10m before' : 'Started'}
          </button>
        ))}
      </div>
    </div>
  );
}
