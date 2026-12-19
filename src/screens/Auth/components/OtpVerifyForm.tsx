import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { ErrorBox, IdentifierPill } from '../auth.utils';

export function OtpVerifyForm({ identifier, initialDevOtp, onEditIdentifier, onVerified }: {
  identifier: string; initialDevOtp: string | null; onEditIdentifier: () => void; onVerified: (u: User) => void;
}) {
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState(initialDevOtp);
  const [timer, setTimer] = useState(30);
  const setSession = useAuthStore((s) => s.setSession);

  useEffect(() => {
    if (timer <= 0) return;
    const t = window.setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [timer]);

  const verifyMut = useMutation({
    mutationFn: (otp: string) => apiFetch<{ token: string; user: User }>('/api/auth/otp/verify', { method: 'POST', body: JSON.stringify({ identifier, code: otp }) }),
    onSuccess: (r) => { setSession(r.token, r.user); if (r.user.profileCompleted) toast.success('Phone verified! Welcome back.'); onVerified(r.user); },
  });
  const resendMut = useMutation({
    mutationFn: () => apiFetch<{ devCode: string }>('/api/auth/otp/send', { method: 'POST', body: JSON.stringify({ identifier }) }),
    onSuccess: (r) => { setDevOtp(r.devCode); setTimer(30); toast.info('New OTP sent!'); },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (code.length === 6) verifyMut.mutate(code); }} className="space-y-4">
      <IdentifierPill value={identifier} onEdit={onEditIdentifier} />
      <div><h2 className="text-lg font-semibold">Verify your number</h2><p className="mt-0.5 text-xs text-muted-foreground">Enter the 6-digit code we sent to {identifier}.</p></div>
      <ErrorBox message={verifyMut.error?.message} />
      {devOtp && (
        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <span>Demo OTP: <strong className="font-mono tracking-widest">{devOtp}</strong></span>
          <button type="button" onClick={() => setCode(devOtp)} className="font-semibold underline">Auto-fill</button>
        </div>
      )}
      <div className="flex justify-center py-1">
        <InputOTP maxLength={6} value={code} onChange={(v) => setCode(v.replace(/\D/g, ''))}>
          <InputOTPGroup className="gap-2">{[0, 1, 2, 3, 4, 5].map((i) => <InputOTPSlot key={i} index={i} className="h-12 w-11 rounded-lg border text-base font-semibold" />)}</InputOTPGroup>
        </InputOTP>
      </div>
      <Button type="submit" disabled={verifyMut.isPending || code.length !== 6} className="h-10 w-full font-semibold">{verifyMut.isPending ? 'Verifying…' : 'Verify & Continue'}</Button>
      <div className="text-center text-xs text-muted-foreground">
        {timer > 0 ? <span>Resend code in {timer}s</span> : <Button type="button" variant="link" size="xs" onClick={() => resendMut.mutate()} className="text-xs font-semibold">Resend code</Button>}
      </div>
    </form>
  );
}
