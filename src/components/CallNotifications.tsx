import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Video, X } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { apiFetch } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { callKey, DEMO_CALL_ID, JOIN_WINDOW, MINUTE, useCallAlertStore, type Call } from '@/store/useCallAlertStore';
import type { BookingsData } from '@/types';
import type { ActiveCallRoom } from '@/screens/Bookings/bookings.utils';
import { CallRoomModal } from '@/screens/Bookings/components/CallRoomModal';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

export function useJoinCall() {
  return useMutation({
    mutationFn: async (call: Call) => {
      if (call.id === DEMO_CALL_ID) {
        return { ...call, roomCode: 'demo', roomUrl: 'Demo call room' };
      }
      return apiFetch<ActiveCallRoom>(`/api/bookings/${call.id}/join`, { method: 'POST' });
    },
    onSuccess: (room, call) => {
      if (call.creatorId !== useAuthStore.getState().user?.id) return;
      useCallAlertStore.getState().hide(call);
      useCallAlertStore.setState({ room });
    },
    onError: (e) => toast.error(e.message),
  });
}

export function CallNotifications({ creatorId }: { creatorId: string }) {
  const { now, preview, quickReminder, hiddenUntil, hide, room } = useCallAlertStore();
  const { data } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => apiFetch<BookingsData>('/api/bookings'),
    refetchOnWindowFocus: 'always',
  });
  const joinGlobalMut = useJoinCall();
  const upcoming = data?.upcoming;
  const qc = useQueryClient();
  useEffect(() => {
    const refresh = () => useCallAlertStore.setState({ now: Date.now() });
    const sync = () => qc.invalidateQueries({ queryKey: ['bookings'] });
    refresh();
    window.addEventListener('storage', sync);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [qc, upcoming]);
  const demo = preview?.creatorId === creatorId && Date.parse(preview.scheduledEnd) > now &&
    (preview.id === DEMO_CALL_ID || upcoming?.some(b => b.id === preview.id)) ? preview : null;

  useEffect(() => {
    if (!preview || !upcoming) return;
    // A real call entering its join window takes precedence over an older preview.
    const due = upcoming.some(b => {
      const opens = Date.parse(b.scheduledStart) - JOIN_WINDOW;
      return opens > (preview.previewedAt ?? 0) && opens <= now && Date.parse(b.scheduledEnd) > now;
    });
    if (!demo || due) useCallAlertStore.setState({ preview: null });
  }, [preview, demo, upcoming, now]);

  useEffect(() => {
    // Wake at the next join window, start, end, snooze deadline or countdown change.
    const tick = () => useCallAlertStore.setState({ now: Date.now() });
    const time = Date.now();
    let delay = Infinity;
    for (const call of [...(upcoming ?? []), ...(demo ? [demo] : [])]) {
      const start = Date.parse(call.scheduledStart);
      const end = Date.parse(call.scheduledEnd);
      if (end <= time) continue;
      delay = Math.min(delay, MINUTE);
      for (const deadline of [start - JOIN_WINDOW, start, end, hiddenUntil[callKey(call)]]) {
        if (deadline > time) delay = Math.min(delay, deadline - time);
      }
      if (start > time && start - time <= JOIN_WINDOW) delay = Math.min(delay, (start - time) % MINUTE || MINUTE);
    }
    if (!Number.isFinite(delay)) return;
    const timer = window.setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [now, upcoming, demo, hiddenUntil]);

  if (room) return <CallRoomModal room={room} onLeave={() => {
    useCallAlertStore.setState({ room: null });
    toast.info('Call ended');
  }} />;

  const calls: Call[] = (upcoming ?? []).filter(b => b.creatorId === creatorId && b.id !== demo?.id);
  if (demo) calls.unshift(demo);
  const nextCall = calls.find(call => Date.parse(call.scheduledStart) - now <= JOIN_WINDOW &&
    Date.parse(call.scheduledEnd) > now && !(hiddenUntil[callKey(call)] > now));
  if (!nextCall) return null;

  const minutes = Math.ceil((Date.parse(nextCall.scheduledStart) - now) / MINUTE);
  const live = minutes <= 0;
  const fast = nextCall === demo && quickReminder;
  const dismiss = () => hide(nextCall);
  const snooze = () => {
    hide(nextCall, Date.now() + (fast ? 5000 : 5 * MINUTE));
    toast.info(fast ? 'Demo reminder in 5 seconds' : "We'll remind you in 5 minutes");
  };

  return (
    <div role="region" aria-label="Call notification" className="fixed right-4 top-16 z-40 lg:top-4 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-background p-3 shadow-modal">
      <button
        type="button"
        aria-label="Dismiss call notification"
        onClick={dismiss}
        className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <div className="flex items-start gap-3 pr-5">
        <Avatar className="size-9 shrink-0">
          <AvatarFallback className="text-xs font-semibold">{getInitials(nextCall.clientName)}</AvatarFallback>
        </Avatar>
        <div role="status" className="min-w-0 break-words">
          {live ? (
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-red-600">
              <span className="h-1.5 w-1.5 rounded-full bg-red-600" />Live now
            </div>
          ) : (
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Starts in {minutes} min</div>
          )}
          <p className="mt-0.5 text-[13px] font-semibold leading-snug text-foreground">
            {live
              ? `${nextCall.clientName.split(' ')[0]} is waiting. Your call has started`
              : `Your call with ${nextCall.clientName.split(' ')[0]} is coming up`}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {nextCall.clientName} &middot; {nextCall.callType === 'video' ? 'Video' : 'Voice'} &middot; {nextCall.durationMin} min
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-1 text-xs"
          onClick={live ? dismiss : snooze}
        >
          {live ? 'Dismiss' : fast ? 'Remind me in 5 sec' : 'Remind me in 5 min'}
        </Button>
        <Button
          size="sm"
          disabled={joinGlobalMut.isPending}
          onClick={() => joinGlobalMut.mutate(nextCall)}
          className={`h-8 gap-1.5 px-1 text-xs ${live ? 'bg-destructive text-white hover:bg-destructive/90' : ''}`}
        >
          <Video className="h-3.5 w-3.5" />
          {live ? 'Join now' : 'Open lobby'}
        </Button>
      </div>
    </div>
  );
}
