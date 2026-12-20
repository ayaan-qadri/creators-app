import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Booking } from '@/types';
import type { ActiveCallRoom, CallPreviewMode } from '@/screens/Bookings/bookings.utils';

export const MINUTE = 60_000;
export const JOIN_WINDOW = 10 * MINUTE;
export const DEMO_CALL_ID = 'demo-preview';
export type Call = Pick<Booking, 'id' | 'creatorId' | 'clientName' | 'clientHandle' | 'callType' | 'durationMin' | 'scheduledStart' | 'scheduledEnd'> & { previewedAt?: number };

export function callKey(call: Call) {
  return [call.creatorId, call.id, call.scheduledStart, call.previewedAt ?? 'scheduled'].join('/');
}

interface CallAlertState {
  now: number;
  preview: Call | null;
  quickReminder: boolean;
  hiddenUntil: Record<string, number>;
  room: ActiveCallRoom | null;
  setPreview: (mode: CallPreviewMode, creatorId: string, booking?: Booking) => void;
  hide: (call: Call, until?: number) => void;
}

export const useCallAlertStore = create<CallAlertState>()(persist((set) => ({
  now: Date.now(),
  preview: null,
  quickReminder: false,
  hiddenUntil: {},
  room: null,
  setPreview: (mode, creatorId, booking) => {
    const now = Date.now();
    if (mode === 'normal') return set({ preview: null, now });
    const start = mode === 'soon' ? now + JOIN_WINDOW : now;
    const durationMin = booking?.durationMin ?? 30;
    const preview: Call = {
      creatorId, durationMin, previewedAt: now, id: booking?.id ?? DEMO_CALL_ID,
      clientName: booking?.clientName ?? 'Kabir Singh', clientHandle: booking?.clientHandle ?? '@kabir.studio',
      callType: booking?.callType ?? 'video',
      scheduledStart: new Date(start).toISOString(),
      scheduledEnd: new Date(start + durationMin * MINUTE).toISOString(),
    };
    set({ preview, now });
  },
  hide: (call, until = Date.parse(call.scheduledEnd)) => set(state => {
    const hiddenUntil = Object.fromEntries(Object.entries(state.hiddenUntil).filter(([, time]) => time > Date.now()));
    hiddenUntil[callKey(call)] = until;
    return { hiddenUntil };
  }),
}), {
  name: 'creator-call-reminders',
  storage: createJSONStorage(() => sessionStorage),
  partialize: ({ hiddenUntil, preview, quickReminder }) => ({ hiddenUntil, preview, quickReminder }),
}));
