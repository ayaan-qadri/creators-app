import { DemoPanel } from '@/components/DemoPanel';
import { useState } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, Calendar, Phone, Video } from 'lucide-react';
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
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const onboarding = Boolean(user && !user.profileCompleted);
  const [open, setOpen] = useState(onboarding);
  const [step, setStep] = useState<AuthStep>(onboarding ? 'profile' : 'entry');
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const savingPhoto = useIsMutating({ mutationKey: ['upload-avatar'] }) > 0;
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [identifier, setIdentifier] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [devReset, setDevReset] = useState<string | null>(null);

  const backStep: Partial<Record<AuthStep, AuthStep>> = {
    login: 'entry',
    register: 'entry',
    otp: 'entry',
    forgot: 'login',
    'check-inbox': 'forgot',
    'reset-password': 'check-inbox',
  };
  const isRecovery = step === 'forgot' || step === 'check-inbox';
  const previousStep = backStep[step];
  const afterAuth = (u: User) => (u.profileCompleted ? navigate({ to: '/bookings' }) : setStep('profile'));
  const openEntry = () => { setStep('entry'); setOpen(true); };

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-6 xl:px-8 2xl:px-10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">C</div>
          <span className="text-[16px] font-semibold tracking-tight">Creators.app</span>
        </div>
        <div className="flex items-center gap-2 max-sm:gap-1 max-sm:[&>button]:px-2">
          {user?.profileCompleted ? (
            <>
              <DemoPanel />
              <Button onClick={() => navigate({ to: '/bookings' })}>Go to Dashboard</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={openEntry}>Sign In</Button>
              <Button onClick={openEntry}>Get Started</Button>
            </>
          )}
        </div>
      </header>

      <main className="m-auto w-full max-w-5xl px-4 py-3 text-center sm:px-6 sm:py-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Built for independent creators, mentors & founders
        </p>
        <h1 className="mx-auto max-w-2xl text-balance text-4xl font-bold tracking-tight sm:text-5xl">Your creator page, 1:1 bookings & brand deals in one place</h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground">Launch your link-in-bio booking page in seconds. Set your weekly hours, approve paid fan & brand calls, and let your AI agent negotiate inbound partnerships.</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" className="h-10 px-6 text-sm font-semibold" onClick={openEntry}>Claim your Creators.app page</Button>
        </div>
        <div className="mx-auto mt-4 max-w-4xl overflow-hidden rounded-2xl border border-border bg-muted/30 text-left">
          <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { label: '1:1 Video Calls', value: '\u20b91,500', sub: '30 min \u00b7 You approve every request', Icon: Video },
              { label: '1:1 Voice Calls', value: '\u20b9800', sub: '15 min \u00b7 Instant calendar sync', Icon: Phone },
              { label: 'Smart Availability', value: 'Mon-Sat', sub: 'Buffers, notice & blocked days', Icon: Calendar },
            ].map(({ label, value, sub, Icon }) => (
              <div key={label} className="p-3 sm:p-4">
                <Icon className="mb-2 h-4 w-4 text-muted-foreground max-sm:float-right" />
                <div className="text-xs font-medium text-muted-foreground">{label}</div>
                <div className="mt-0.5 text-xl font-bold tracking-tight">{value}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Dialog open={open} onOpenChange={(o) => {
        if (!o && cropSrc) {
          if (!savingPhoto) setCropSrc(null);
        } else if (o || (!onboarding && step !== 'website')) setOpen(o);
      }}>
        <DialogContent
          overlayClassName={cropSrc ? 'bg-white/50 backdrop-blur-sm' : undefined}
          className={cropSrc
            ? 'rounded-2xl p-5 shadow-xl ring-0 sm:max-w-[25rem] sm:p-7'
            : isRecovery ? 'rounded-2xl p-5 shadow-md sm:max-w-md sm:px-9 sm:py-8'
            : step === 'website' ? 'border-0 bg-transparent p-0 shadow-none sm:max-w-[min(64rem,calc(100%-2rem))]' : 'sm:max-w-105'}
          showCloseButton={!isRecovery && step !== 'profile' && step !== 'website'}
        >
          {!cropSrc && <DialogTitle className="sr-only">Creators.app Authentication</DialogTitle>}
          {step === 'website' ? (
            <WebsiteCustomizeCard onBack={() => setStep('profile')} onDone={() => navigate({ to: '/bookings' })} />
          ) : (
            <div>
              {previousStep && (
                <button type="button" onClick={() => setStep(previousStep)} aria-label="Back"
                  className={isRecovery
                    ? '-ml-2 -mt-2 mb-2 flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground'
                    : 'mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground'}
                >
                  <ArrowLeft className="size-3.5" /> {!isRecovery && 'Back'}
                </button>
              )}
              {step === 'entry' && <AuthEntryForm mode={mode} defaultValue={identifier} onModeChange={setMode} onEmailResult={(n, exists) => { setIdentifier(n); setStep(exists ? 'login' : 'register'); }} onPhoneOtpSent={(n, c) => { setIdentifier(n); setDevOtp(c); setStep('otp'); }} onOAuthDone={afterAuth} />}
              {(step === 'login' || step === 'register') && <PasswordForm mode={step} email={identifier} onEditEmail={() => setStep('entry')} onForgot={() => setStep('forgot')} onSuccess={afterAuth} />}
              {(step === 'forgot' || step === 'check-inbox' || step === 'reset-password') && <ForgotPasswordForm step={step} email={identifier} devResetToken={devReset} onEditEmail={() => setStep('entry')} onResetLinkSent={(t) => { setDevReset(t); setStep('check-inbox'); }} onBackToLogin={() => setStep('login')} />}
              {step === 'otp' && <OtpVerifyForm identifier={identifier} initialDevOtp={devOtp} onEditIdentifier={() => setStep('entry')} onVerified={afterAuth} />}
              {step === 'profile' && <ProfileCompletionForm cropSrc={cropSrc} setCropSrc={setCropSrc} onSaved={() => setStep('website')} />}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
