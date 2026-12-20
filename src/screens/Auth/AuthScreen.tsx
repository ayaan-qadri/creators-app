import { DemoPanel } from '@/components/DemoPanel';
import { useState } from 'react';
import { useIsMutating } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { ProductNav, ProductSections } from './components/ProductSections';
import { useBookingExample } from './components/useBookingExample';
import { CreatorPreview } from './components/CreatorPreview';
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
  const example = useBookingExample();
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
    <div id="top" className="landing-page flex min-h-dvh flex-col bg-background text-foreground">
      <header className="landing-header sticky top-0 z-20 grid grid-cols-[1fr_auto] items-center gap-y-2 border-b bg-background py-3 lg:grid-cols-[1fr_auto_1fr]">
        <a href="#top" aria-label="Creators.app home" className="flex w-fit items-center gap-2.5">
          <div aria-label="Creators.app" className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">C</div>
          <span className="hidden text-lg font-bold tracking-tight min-[380px]:inline">Creators.app</span>
        </a>
        <ProductNav />
        <div className="flex items-center justify-self-end gap-2 max-sm:gap-1 max-sm:[&>button]:px-2">
          {user?.profileCompleted ? (
            <>
              <DemoPanel />
              <Button onClick={() => navigate({ to: '/bookings' })}>Go to Dashboard</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={openEntry}>Sign In</Button>
              <Button onClick={openEntry}>Join as a Creator</Button>
            </>
          )}
        </div>
      </header>

      <main className="landing-main">
        <div className="landing-hero">
          <div className="landing-intro">
            <p className="studio-eyebrow">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 0V20M0 10H20M3 3L17 17M3 17L17 3" stroke="currentColor" strokeWidth="3" />
              </svg>
              Bookings for independent creators
            </p>
            <h1>More time<br />to <em>create.<svg viewBox="0 0 340 25" preserveAspectRatio="none" aria-hidden="true">
              <path d="M5 21 Q145 -3 334 11 Q192 6 75 21" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg></em></h1>
            <p className="studio-summary">Share one booking link, set your hours and choose which paid calls to take. See how sample brand inquiries look alongside your bookings.</p>
            <div className="studio-cta">
              <Button size="lg" onClick={user?.profileCompleted ? () => navigate({ to: '/bookings' }) : openEntry}>
                {user?.profileCompleted ? 'Go to Dashboard' : 'Get Started'} <ArrowRight />
              </Button>
              {!user?.profileCompleted && (
                <p className="studio-signin">
                  Already a creator? <button type="button" onClick={openEntry}>Sign in</button>
                </p>
              )}
            </div>
          </div>
          <CreatorPreview />
        </div>
        <ProductSections example={example} />
        <div id="tour-end" className="flex flex-wrap items-center justify-between gap-4 border-t py-6">
          <a href="#top" className="flex items-center gap-2 text-sm font-medium"><ArrowUp size={16} />Back to top</a>
          {user?.profileCompleted
            ? <Button onClick={() => navigate({ to: '/bookings' })}>Go to Dashboard</Button>
            : <Button onClick={openEntry}>Join as a Creator</Button>}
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
            : step === 'website' ? 'border-0 bg-transparent p-0 shadow-none sm:max-w-[min(64rem,calc(100%-2rem))]' : step === 'entry' ? 'sm:max-w-105 lg:overflow-visible' : 'sm:max-w-105'}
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
