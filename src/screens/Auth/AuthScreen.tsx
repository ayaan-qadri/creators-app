import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Phone, Video } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { AuthStep } from './auth.utils';
import { AuthEntryForm } from './components/AuthEntryForm';
import { PasswordForm } from './components/PasswordForm';
import { ForgotPasswordForm } from './components/ForgotPasswordForm';
import { OtpVerifyForm } from './components/OtpVerifyForm';
import { ProfileCompletionForm } from './components/ProfileCompletionForm';
import { WebsiteCustomizeCard } from './components/WebsiteCustomizeCard';

export function AuthScreen() {
  const { user, setSession } = useAuthStore();
  const navigate = useNavigate();
  const onboarding = Boolean(user && !user.profileCompleted);
  const [open, setOpen] = useState(onboarding);
  const [step, setStep] = useState<AuthStep>(onboarding ? 'profile' : 'entry');
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [devReset, setDevReset] = useState<string | null>(null);

  const demoMut = useMutation({
    mutationFn: () => apiFetch<{ token: string; user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'aanya@creators.app', password: 'Password123!' }) }),
    onSuccess: (r) => { setSession(r.token, r.user); toast.success('Signed in to demo creator account (Aanya Kapoor)'); navigate({ to: '/bookings' }); },
    onError: (e) => toast.error(e.message),
  });

  const afterAuth = (u: User) => (u.profileCompleted ? navigate({ to: '/bookings' }) : setStep('profile'));
  const openEntry = (prefill = '') => { if (prefill) { setMode('email'); setIdentifier(prefill); } setStep('entry'); setOpen(true); };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">C</div>
          <span className="text-[16px] font-semibold tracking-tight">Creators.app</span>
        </div>
        <div className="flex items-center gap-2">
          {user?.profileCompleted ? (
            <Button onClick={() => navigate({ to: '/bookings' })}>Go to Dashboard</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={() => openEntry('aanya@creators.app')}>Sign In</Button>
              <Button onClick={() => openEntry()}>Get Started</Button>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-8 pt-8 text-center sm:pt-11">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Built for independent creators, mentors & founders
        </p>
        <h1 className="mx-auto max-w-2xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">Your creator page, 1:1 bookings & brand deals in one place</h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">Launch your link-in-bio booking page in seconds. Set your weekly hours, approve paid fan & brand calls, and let your AI agent negotiate inbound partnerships.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" className="h-10 px-6 text-sm font-semibold" onClick={() => openEntry()}>Claim your Creators.app page</Button>
          <Button size="lg" variant="outline" className="h-10 px-5 text-sm font-semibold" disabled={demoMut.isPending} onClick={() => demoMut.mutate()}>{demoMut.isPending ? 'Signing in...' : 'Try Demo Dashboard \u2192'}</Button>
        </div>
        <div className="mx-auto mt-9 max-w-3xl overflow-hidden rounded-2xl border border-border bg-muted/30 text-left">
          <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { label: '1:1 Video Calls', value: '\u20b91,500', sub: '30 min \u00b7 You approve every request', Icon: Video },
              { label: '1:1 Voice Calls', value: '\u20b9800', sub: '15 min \u00b7 Instant calendar sync', Icon: Phone },
              { label: 'Smart Availability', value: 'Mon-Sat', sub: 'Buffers, notice & blocked days', Icon: Calendar },
            ].map(({ label, value, sub, Icon }) => (
              <div key={label} className="p-4">
                <Icon className="mb-2 h-4 w-4 text-muted-foreground" />
                <div className="text-xs font-medium text-muted-foreground">{label}</div>
                <div className="mt-0.5 text-xl font-bold tracking-tight">{value}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>
              </div>
            ))}
          </div>
          <p className="border-t border-border bg-background px-4 py-2.5 text-center text-xs text-muted-foreground">Demo account: <span className="font-medium text-foreground">aanya@creators.app</span> / <span className="font-medium text-foreground">Password123!</span></p>
        </div>
      </main>

      <Dialog open={open} onOpenChange={(o) => (o || (!onboarding && step !== 'website')) && setOpen(o)}>
        <DialogContent className={step === 'website' ? 'max-w-4xl border-0 bg-transparent p-0 shadow-none sm:max-w-4xl' : 'p-7 sm:max-w-105'} showCloseButton={step !== 'profile' && step !== 'website'}>
          <DialogTitle className="sr-only">Creators.app Authentication</DialogTitle>
          {step === 'website' ? (
            <WebsiteCustomizeCard onBack={() => setStep('profile')} onPublished={() => navigate({ to: '/bookings' })} />
          ) : (
            <div>
              {['login', 'register', 'forgot', 'otp'].includes(step) && (
                <button type="button" onClick={() => setStep(step === 'forgot' ? 'login' : 'entry')} className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}
              {step === 'entry' && <AuthEntryForm mode={mode} defaultValue={identifier} onModeChange={setMode} onEmailResult={(n, exists) => { setIdentifier(n); setStep(exists ? 'login' : 'register'); }} onPhoneOtpSent={(n, c) => { setIdentifier(n); setDevOtp(c); setStep('otp'); }} onOAuthDone={afterAuth} />}
              {(step === 'login' || step === 'register') && <PasswordForm mode={step} email={identifier} onEditEmail={() => setStep('entry')} onForgot={() => setStep('forgot')} onSuccess={afterAuth} />}
              {(step === 'forgot' || step === 'check-inbox' || step === 'reset-password') && <ForgotPasswordForm step={step} email={identifier} devResetToken={devReset} onEditEmail={() => setStep('entry')} onResetLinkSent={(t) => { setDevReset(t); setStep('check-inbox'); }} onOpenResetForm={() => setStep('reset-password')} onBackToLogin={() => setStep('login')} />}
              {step === 'otp' && <OtpVerifyForm identifier={identifier} initialDevOtp={devOtp} onEditIdentifier={() => setStep('entry')} onVerified={afterAuth} />}
              {step === 'profile' && <ProfileCompletionForm onSaved={() => setStep('website')} />}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
