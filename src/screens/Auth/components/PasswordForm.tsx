import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { apiFetch, DEMO_ACCOUNT } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IdentifierPill, PasswordFeedback, isStrongPassword, loginSchema, passwordSchema } from '../auth.utils';

interface PasswordFormProps {
  mode: 'login' | 'register';
  email: string;
  onEditEmail: () => void;
  onForgot?: () => void;
  onSuccess: (user: User) => void;
}

export function PasswordForm({ mode, email, onEditEmail, onForgot, onSuccess }: PasswordFormProps) {
  const isLogin = mode === 'login';
  const [show, setShow] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<{ password: string }>({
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

  const canAutofill = (email === DEMO_ACCOUNT.email || /^creator\d+@example\.test$/.test(email));
  const fieldError = mut.error?.message || errors.password?.message;

  return (
    <form onSubmit={handleSubmit((v) => mut.mutate(v.password))} className="space-y-3">
      <IdentifierPill value={email} onEdit={onEditEmail} />
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <h2 className="text-lg font-semibold">{isLogin ? 'Enter your password' : 'Create a password'}</h2>
          {canAutofill && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              className="text-xs text-muted-foreground"
              disabled={mut.isPending}
              onClick={() => {
                mut.reset();
                setValue('password', DEMO_ACCOUNT.password, { shouldValidate: true });
              }}
            >
              Demo autofill
            </Button>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{isLogin ? 'Welcome back! Enter your password to continue.' : "You're creating a new Creators.app account."}</p>
      </div>
      <div>
        <div className="relative">
          <Input
            type={show ? 'text' : 'password'}
            autoFocus
            aria-describedby="password-feedback"
            aria-invalid={Boolean(fieldError)}
            className={`h-10 pr-10 ${fieldError ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : ''}`}
            placeholder={isLogin ? 'Enter your password' : 'Create a password'}
            {...register('password', { onChange: () => mut.isError && mut.reset() })}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <PasswordFeedback error={fieldError} strong={strong} login={isLogin} />
        {isLogin && (
          <div className="text-right">
            <Button type="button" variant="link" size="xs" onClick={onForgot} className="ml-auto h-auto px-0 text-xs text-muted-foreground">Forgot password?</Button>
          </div>
        )}
      </div>
      <Button type="submit" disabled={mut.isPending || (isLogin ? !pwd : !strong)} className="h-10 w-full font-semibold">
        {mut.isPending ? (isLogin ? 'Logging in...' : 'Creating account...') : isLogin ? 'Log In' : 'Create Account'}
      </Button>
    </form>
  );
}
