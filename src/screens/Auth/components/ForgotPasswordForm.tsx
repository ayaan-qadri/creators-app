import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorBox, IdentifierPill, PasswordFeedback, isStrongPassword, passwordSchema } from '../auth.utils';

interface ForgotPasswordFormProps {
  step: 'forgot' | 'check-inbox' | 'reset-password'; email: string; devResetToken: string | null;
  onEditEmail: () => void; onResetLinkSent: (t: string | null) => void;
  onBackToLogin: () => void;
}

export function ForgotPasswordForm({ step, email, devResetToken, onEditEmail, onResetLinkSent, onBackToLogin }: ForgotPasswordFormProps) {
  const [show, setShow] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ resolver: zodResolver(passwordSchema), mode: 'onChange', defaultValues: { password: '' } });
  const pwd = watch('password');
  const strong = isStrongPassword(pwd);
  const sendMut = useMutation({
    mutationFn: () => apiFetch<{ devToken: string | null }>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    onSuccess: (r) => {
      if (step === 'check-inbox') toast.info(`Reset link resent to ${email}`);
      onResetLinkSent(r.devToken);
    },
  });
  const resetMut = useMutation({
    mutationFn: (password: string) => apiFetch('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token: devResetToken, password }) }),
    onSuccess: () => { toast.success('Password updated! You can log in now.'); onBackToLogin(); },
  });

  if (step !== 'reset-password') {
    const sent = step === 'check-inbox';
    return (
      <div className="space-y-4">
        <IdentifierPill value={email} onEdit={onEditEmail} />
        <div>
          <h2 className="text-sm font-semibold">{sent ? 'Check your inbox' : 'Reset your password'}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
            {sent ? `We've sent a password reset link to ${email}.` : "We'll send a reset link to the email above."}
          </p>
        </div>
        <ErrorBox message={sendMut.error?.message} />
        <Button
          type="button"
          disabled={!sent && sendMut.isPending}
          onClick={sent ? onBackToLogin : () => sendMut.mutate()}
          className="h-10 w-full rounded-lg text-sm font-medium"
        >
          {sent ? 'Back to Log In' : sendMut.isPending ? 'Sending...' : 'Send Reset Link'}
        </Button>
        {sent && (
          <p className="text-xs text-muted-foreground">
            Didn't get it?{' '}
            <button
              type="button"
              disabled={sendMut.isPending}
              onClick={() => sendMut.mutate()}
              className="font-medium text-foreground underline underline-offset-2 disabled:opacity-60"
            >
              {sendMut.isPending ? 'Resending...' : 'Resend link'}
            </button>
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => resetMut.mutate(v.password))} className="space-y-3">
      <div><h2 className="text-lg font-semibold">Set a new password</h2><p className="mt-0.5 text-xs text-muted-foreground">Choose a new password for {email}.</p></div>
      <div>
        <div className="relative">
          <Input
            type={show ? 'text' : 'password'}
            autoFocus
            aria-describedby="password-feedback"
            aria-invalid={Boolean(errors.password || resetMut.error)}
            placeholder="Create a strong password"
            className={`h-10 pr-10 ${errors.password ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : ''}`}
            {...register('password', { onChange: () => resetMut.isError && resetMut.reset() })}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <PasswordFeedback error={errors.password?.message || resetMut.error?.message} strong={strong} />
      </div>
      <Button type="submit" disabled={resetMut.isPending || !strong} className="h-10 w-full font-semibold">{resetMut.isPending ? 'Updating...' : 'Update Password'}</Button>
    </form>
  );
}
