import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { router } from './router';
import type { User } from './types';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false, retry: 1 } },
});

function Bootstrap() {
  const { booted, token, setUser, setBooted, logout } = useAuthStore();
  useEffect(() => {
    if (!token) return setBooted(true);
    apiFetch<{ user: User }>('/api/auth/me')
      .then((res) => { setUser(res.user); setBooted(true); })
      .catch(() => logout());
  }, []);
  return booted ? <RouterProvider router={router} /> : (
    <div className="flex min-h-screen items-center justify-center bg-white text-sm text-[#71717a]">Loading Creators.app...</div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><QueryClientProvider client={queryClient}><Bootstrap /></QueryClientProvider></StrictMode>
);
