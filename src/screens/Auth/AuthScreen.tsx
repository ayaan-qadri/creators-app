import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Phone, Sparkles, Video } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
    <div className="min-h-screen bg-[#fafafa] text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">C</div>
          <span className="text-[16px] font-semibold tracking-tight">Creators.app</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => openEntry('aanya@creators.app')}>Sign In</Button>
          <Button onClick={() => openEntry()}>Get Started</Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-20 pt-16 text-center">
        <Badge variant="outline" className="mb-5 gap-1.5 rounded-full bg-background px-3.5 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-foreground" /> Built for independent creators, mentors & founders
        </Badge>
        <h1 className="mx-auto max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">Your creator page, 1:1 bookings & brand deals in one place</h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground">Launch your link-in-bio booking page in seconds. Set your weekly hours, approve paid fan & brand calls, and let your AI agent negotiate inbound partnerships.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" className="h-11 px-6 text-sm font-semibold" onClick={() => openEntry()}>Claim your Creators.app page</Button>
          <Button size="lg" variant="outline" className="h-11 px-5 text-sm font-semibold" disabled={demoMut.isPending} onClick={() => demoMut.mutate()}>{demoMut.isPending ? 'Signing in…' : 'Try Demo Dashboard →'}</Button>
        </div>
        <Card className="mx-auto mt-14 max-w-3xl p-6 text-left">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: '1:1 Video Calls', value: '₹1,500', sub: '30 min · You approve every request', Icon: Video },
              { label: '1:1 Voice Calls', value: '₹800', sub: '15 min · Instant calendar sync', Icon: Phone },
              { label: 'Smart Availability', value: 'Mon–Sat', sub: 'Buffers, notice & blocked days', Icon: Calendar },
            ].map(({ label, value, sub, Icon }) => (
              <div key={label} className="rounded-xl border border-border/60 bg-muted/40 p-4">
                <Icon className="mb-3 h-4 w-4" /><div className="text-xs font-medium text-muted-foreground">{label}</div>
                <div className="mt-1 text-xl font-bold">{value}</div><div className="mt-1 text-[11px] text-muted-foreground">{sub}</div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">Demo account: <span className="font-medium text-foreground">aanya@creators.app</span> / <span className="font-medium text-foreground">Password123!</span></p>
        </Card>
      </main>

      <Dialog open={open} onOpenChange={(o) => (!onboarding || o) && setOpen(o)}>
        <DialogContent className={step === 'website' ? 'max-w-3xl border-0 bg-transparent p-0 shadow-none sm:max-w-3xl' : 'p-7 sm:max-w-105'} showCloseButton={step === 'entry'}>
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
