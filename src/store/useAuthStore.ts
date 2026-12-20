import { useCallAlertStore } from './useCallAlertStore';
import { resetReviewerTips } from '@/lib/reviewerTips';
import { create } from 'zustand';
import type { User } from '@/types';

const TOKEN_KEY = 'creators_app_token';

interface AuthState {
  token: string | null;
  user: User | null;
  booted: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User | null) => void;
  setBooted: (booted: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem(TOKEN_KEY),
  user: null,
  booted: false,
  setSession: (token, user) => { localStorage.setItem(TOKEN_KEY, token); resetReviewerTips(user.id); set({ token, user, booted: true }); },
  setUser: (user) => set({ user }),
  setBooted: (booted) => set({ booted }),
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    useCallAlertStore.setState({ room: null, preview: null, quickReminder: false });
    set({ token: null, user: null, booted: true });
  },
}));
