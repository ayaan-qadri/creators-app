import { create } from 'zustand';
import type { CallPreviewMode } from '@/screens/Bookings/bookings.utils';

interface CallAlertState {
  previewMode: CallPreviewMode;
  dismissed: boolean;
  setPreviewMode: (mode: CallPreviewMode) => void;
  dismiss: () => void;
}

export const useCallAlertStore = create<CallAlertState>((set) => ({
  previewMode: 'normal',
  dismissed: false,
  setPreviewMode: (previewMode) => set({ previewMode, dismissed: false }),
  dismiss: () => set({ dismissed: true }),
}));
