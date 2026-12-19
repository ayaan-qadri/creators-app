import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorBox, IdentifierPill, InlineFieldError, isStrongPassword, passwordSchema } from '../auth.utils';

interface ForgotPasswordFormProps {
  step: 'forgot' | 'check-inbox' | 'reset-password'; email: string; devResetToken: string | null;
  onEditEmail: () => void; onResetLinkSent: (t: string | null) => void;
  onOpenResetForm: () => void; onBackToLogin: () => void;
}

export function ForgotPasswordForm({ step, email, devResetToken, onEditEmail, onResetLinkSent, onOpenResetForm, onBackToLogin }: ForgotPasswordFormProps) {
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

  if (step === 'forgot') return (
    <div className="space-y-4">
      <IdentifierPill value={email} onEdit={onEditEmail} />
      <div><h2 className="text-lg font-semibold">Reset your password?</h2><p className="mt-0.5 text-xs text-muted-foreground">We'll send a reset link to the email above.</p></div>
      <ErrorBox message={sendMut.error?.message} />
      <Button disabled={sendMut.isPending} onClick={() => sendMut.mutate()} className="h-10 w-full font-semibold">{sendMut.isPending ? 'Sending...' : 'Send Reset Link'}</Button>
    </div>
  );

  if (step === 'check-inbox') return (
    <div className="space-y-4">
      <IdentifierPill value={email} onEdit={onEditEmail} />
      <div><h2 className="text-lg font-semibold">Check your inbox</h2><p className="mt-1 text-xs text-muted-foreground">We've sent a password reset link to <span className="font-medium text-foreground">{email}</span>.</p></div>
      <ErrorBox message={sendMut.error?.message} />
      <Button onClick={onBackToLogin} className="h-10 w-full font-semibold">Back to Log In</Button>
      <div className="flex flex-col items-center gap-2">
        {devResetToken && <Button variant="outline" onClick={onOpenResetForm} className="w-full border-dashed text-xs">Open demo reset link &rarr;</Button>}
        <Button type="button" variant="link" size="xs" disabled={sendMut.isPending} onClick={() => sendMut.mutate()} className="text-xs text-muted-foreground">
          {sendMut.isPending ? 'Resending...' : 'Resend reset link'}
        </Button>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit((v) => resetMut.mutate(v.password))} className="space-y-4">
      <div><h2 className="text-lg font-semibold">Set a new password</h2><p className="mt-0.5 text-xs text-muted-foreground">Choose a new password for {email}.</p></div>
      <ErrorBox message={resetMut.error?.message} />
      <div>
        <div className="relative">
          <Input
            type={show ? 'text' : 'password'}
            autoFocus
            aria-invalid={Boolean(errors.password)}
            placeholder="Create a strong password"
            className={`h-10 pr-10 ${errors.password ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : ''}`}
            {...register('password')}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <InlineFieldError message={errors.password?.message} />
        {!errors.password && (
          <p className={`mt-2 flex items-center gap-1.5 text-[11px] ${strong ? 'text-emerald-700' : 'text-muted-foreground'}`}>
            <ShieldCheck className="h-3.5 w-3.5" /> 8+ characters with a letter, number & symbol
          </p>
        )}
      </div>
      <Button type="submit" disabled={resetMut.isPending || !strong} className="h-10 w-full font-semibold">{resetMut.isPending ? 'Updating...' : 'Update Password'}</Button>
    </form>
  );
}
