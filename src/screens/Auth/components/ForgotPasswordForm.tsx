import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ErrorBox, IdentifierPill, passwordSchema } from '../auth.utils';

interface ForgotPasswordFormProps {
  step: 'forgot' | 'check-inbox' | 'reset-password'; email: string; devResetToken: string | null;
  onEditEmail: () => void; onResetLinkSent: (t: string | null) => void;
  onOpenResetForm: () => void; onBackToLogin: () => void;
}

export function ForgotPasswordForm({ step, email, devResetToken, onEditEmail, onResetLinkSent, onOpenResetForm, onBackToLogin }: ForgotPasswordFormProps) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { password: '' } });
  const sendMut = useMutation({
    mutationFn: () => apiFetch<{ devToken: string | null }>('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    onSuccess: (r) => onResetLinkSent(r.devToken),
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
      <Button disabled={sendMut.isPending} onClick={() => sendMut.mutate()} className="h-10 w-full font-semibold">{sendMut.isPending ? 'Sending…' : 'Send Reset Link'}</Button>
    </div>
  );

  if (step === 'check-inbox') return (
    <div className="space-y-4">
      <IdentifierPill value={email} onEdit={onEditEmail} />
      <div><h2 className="text-lg font-semibold">Check your inbox</h2><p className="mt-1 text-xs text-muted-foreground">We've sent a password reset link to <span className="font-medium text-foreground">{email}</span>.</p></div>
      <Button onClick={onBackToLogin} className="h-10 w-full font-semibold">Back to Log In</Button>
      {devResetToken && <Button variant="outline" onClick={onOpenResetForm} className="w-full border-dashed text-xs">Open demo reset link →</Button>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit((v) => resetMut.mutate(v.password))} className="space-y-4">
      <div><h2 className="text-lg font-semibold">Set a new password</h2><p className="mt-0.5 text-xs text-muted-foreground">Choose a new password for {email}.</p></div>
      <ErrorBox message={resetMut.error?.message || errors.password?.message} />
      <Input type="password" placeholder="Minimum 8 characters" className="h-10" {...register('password')} />
      <Button type="submit" disabled={resetMut.isPending || watch('password').length < 8} className="h-10 w-full font-semibold">{resetMut.isPending ? 'Updating…' : 'Update Password'}</Button>
    </form>
  );
}
