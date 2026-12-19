import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IdentifierPill, InlineFieldError, loginSchema, passwordSchema } from '../auth.utils';

interface PasswordFormProps {
  mode: 'login' | 'register';
  email: string;
  onEditEmail: () => void;
  onForgot?: () => void;
  onSuccess: (user: User) => void;
}

const isStrongPassword = (p: string) => p.length >= 8 && /[A-Za-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);

export function PasswordForm({ mode, email, onEditEmail, onForgot, onSuccess }: PasswordFormProps) {
  const isLogin = mode === 'login';
  const [show, setShow] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<{ password: string }>({
    resolver: zodResolver(isLogin ? loginSchema : passwordSchema),
    mode: isLogin ? 'onSubmit' : 'onChange',
    defaultValues: { password: '' },
  });
  const pwd = watch('password');
  const strong = isStrongPassword(pwd);

  const mut = useMutation({
    mutationFn: (password: string) =>
      apiFetch<{ token: string; user: User }>(isLogin ? '/api/auth/login' : '/api/auth/register', { method: 'POST', body: JSON.stringify({ email, password }) }),
    onSuccess: (res) => {
      setSession(res.token, res.user);
      if (isLogin && res.user.profileCompleted) toast.success(`Welcome back, ${res.user.firstName || res.user.username}!`);
      if (!isLogin) toast.success('Account created! Complete your profile to launch your page.');
      onSuccess(res.user);
    },
  });

  const fieldError = mut.error?.message || errors.password?.message;

  return (
    <form onSubmit={handleSubmit((v) => mut.mutate(v.password))} className="space-y-4">
      <IdentifierPill value={email} onEdit={onEditEmail} />
      <div>
        <h2 className="text-lg font-semibold">{isLogin ? 'Enter your password' : 'Create a password'}</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">{isLogin ? 'Welcome back! Enter your password to continue.' : "You're creating a new Creators.app account."}</p>
      </div>
      <div>
        <div className="relative">
          <Input
            type={show ? 'text' : 'password'}
            autoFocus
            aria-invalid={Boolean(fieldError)}
            className={`h-10 pr-10 ${fieldError ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : ''}`}
            placeholder={isLogin ? 'Enter your password' : 'Create a strong password'}
            {...register('password', { onChange: () => mut.isError && mut.reset() })}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <InlineFieldError message={fieldError} />
        {isLogin ? (
          <div className="mt-2 flex justify-end">
            <Button type="button" variant="link" size="xs" onClick={onForgot} className="h-auto px-0 text-xs text-muted-foreground">Forgot password?</Button>
          </div>
        ) : !fieldError ? (
          <p className={`mt-2 flex items-center gap-1.5 text-[11px] ${strong ? 'text-emerald-700' : 'text-muted-foreground'}`}>
            <ShieldCheck className="h-3.5 w-3.5" /> 8+ characters with a letter, number & symbol
          </p>
        ) : null}
      </div>
      <Button type="submit" disabled={mut.isPending || (isLogin ? !pwd : !strong)} className="h-10 w-full font-semibold">
        {mut.isPending ? (isLogin ? 'Logging in…' : 'Creating account…') : isLogin ? 'Log In' : 'Create Account'}
      </Button>
      {isLogin && email === 'aanya@creators.app' && (
        <p className="text-center text-[11px] text-muted-foreground">Demo password: <span className="font-mono font-medium text-foreground">Password123!</span></p>
      )}
    </form>
  );
}
