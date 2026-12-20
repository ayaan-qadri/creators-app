import { useForm } from 'react-hook-form';
import { AutofillNote } from './AutofillNote';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Mail, Smartphone } from 'lucide-react';
import { apiFetch, DEMO_ACCOUNT, newDemoIdentifier } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { InlineFieldError } from '../auth.utils';

interface AuthEntryFormProps {
  mode: 'email' | 'phone'; defaultValue: string;
  onModeChange: (m: 'email' | 'phone') => void;
  onEmailResult: (norm: string, exists: boolean) => void;
  onPhoneOtpSent: (norm: string, devCode: string) => void;
  onOAuthDone: (user: User) => void;
}

export function AuthEntryForm({ mode, defaultValue, onModeChange, onEmailResult, onPhoneOtpSent, onOAuthDone }: AuthEntryFormProps) {
  const setSession = useAuthStore((s) => s.setSession);
  const { register, handleSubmit, setValue, clearErrors, watch, formState: { errors } } = useForm({ defaultValues: { value: defaultValue } });
  const value = watch('value');

  const continueMut = useMutation({
    mutationFn: async (input: string) => {
      const lookup = await apiFetch<{ exists: boolean; normalized: string }>('/api/auth/lookup', { method: 'POST', body: JSON.stringify({ type: mode, value: input }) });
      if (mode === 'email') return { kind: 'email' as const, ...lookup };
      const otp = await apiFetch<{ devCode: string }>('/api/auth/otp/send', { method: 'POST', body: JSON.stringify({ identifier: lookup.normalized }) });
      return { kind: 'phone' as const, normalized: lookup.normalized, devCode: otp.devCode };
    },
    onSuccess: (res) => res.kind === 'email' ? onEmailResult(res.normalized, res.exists) : onPhoneOtpSent(res.normalized, res.devCode),
  });

  const oauthMut = useMutation({
    mutationFn: (provider: 'google' | 'apple') => apiFetch<{ token: string; user: User }>('/api/auth/oauth', { method: 'POST', body: JSON.stringify({ provider }) }),
    onSuccess: (res, p) => { setSession(res.token, res.user); toast.info(`Signed in with ${p === 'google' ? 'Google' : 'Apple'}`, { id: 'oauth-sign-in' }); onOAuthDone(res.user); },
  });

  const busy = continueMut.isPending || oauthMut.isPending;
  const fieldError = continueMut.error?.message || errors.value?.message;

  const fillIdentifier = (identifier: string) => {
    setValue('value', identifier, { shouldValidate: true });
    continueMut.reset();
    oauthMut.reset();
  };

  return (
    <form noValidate onSubmit={handleSubmit((v) => continueMut.mutate(v.value.trim()))} className="space-y-3">
      <div className="mb-3 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted ring-1 ring-border">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">C</div>
        </div>
        <h2 className="text-[20px] font-semibold tracking-tight">Welcome to Creators.app</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">Please sign in or sign up below.</p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="auth-entry-input" className="text-xs">{mode === 'email' ? 'Email' : 'Mobile Number'}</Label>
          <Button type="button" disabled={busy} variant="link" size="xs" className="h-auto gap-1 px-0 text-xs text-muted-foreground" onClick={() => { onModeChange(mode === 'email' ? 'phone' : 'email'); setValue('value', ''); clearErrors(); continueMut.reset(); oauthMut.reset(); }}>
            {mode === 'email' ? <><Smartphone className="h-3 w-3" />Use Mobile Number</> : <><Mail className="h-3 w-3" />Use Email</>}
          </Button>
        </div>
        <Input
          id="auth-entry-input"
          type={mode === 'email' ? 'email' : 'tel'}
          autoFocus
          aria-invalid={Boolean(fieldError)}
          className={`h-10 ${fieldError ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : ''}`}
          placeholder={mode === 'email' ? DEMO_ACCOUNT.email : '+91 00000 00000'}
          {...register('value', {
            required: mode === 'email' ? 'Please enter a valid email address.' : 'Enter your mobile number.',
            onChange: () => continueMut.isError && continueMut.reset(),
          })}
        />
        <InlineFieldError message={fieldError || oauthMut.error?.message} />
        <div className="relative mt-2 flex flex-wrap items-center gap-1.5 rounded-lg bg-muted/60 p-1.5">
          <span className="mr-auto px-1 text-[11px] font-medium text-muted-foreground max-[400px]:w-full">Demo autofill</span>
          <Button type="button" variant="outline" size="xs" disabled={busy} onClick={() => fillIdentifier(newDemoIdentifier(mode))} className="max-[400px]:flex-1">New account</Button>
          <Button type="button" variant="outline" size="xs" disabled={busy} onClick={() => fillIdentifier(DEMO_ACCOUNT[mode])} className="max-[400px]:flex-1">Existing account</Button>
          <AutofillNote />
        </div>
      </div>

      <Button type="submit" disabled={busy || !value?.trim()} className="h-10 w-full font-semibold">
        {continueMut.isPending ? 'Please wait...' : mode === 'email' ? 'Continue with Email' : 'Send Verification Code'}
      </Button>

      <div className="relative py-1">
        <Separator />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-[11px] uppercase text-muted-foreground">or</span>
      </div>

      <div className="space-y-2.5">
        <Button type="button" variant="outline" disabled={busy} onClick={() => oauthMut.mutate('google')} className="h-10 w-full gap-2.5">
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Sign in with Google
        </Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => oauthMut.mutate('apple')} className="h-10 w-full gap-2.5">
          <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
          </svg>
          Sign in with Apple
        </Button>
      </div>
    </form>
  );
}
