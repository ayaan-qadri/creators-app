import { isHexColor } from '@/lib/websiteAccent';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { z } from 'zod';
import type { User } from '@/types';

export type AuthStep = 'entry' | 'login' | 'register' | 'forgot' | 'check-inbox' | 'reset-password' | 'otp' | 'profile' | 'website';

export const WEBSITE_THEMES: { id: User['websiteTheme']; label: string; bg: string; text: string; chip: string }[] = [
  { id: 'minimal', label: 'Minimal Light', bg: 'bg-white', text: 'text-[#111111]', chip: 'bg-[#f4f4f5]' },
  { id: 'obsidian', label: 'Obsidian Dark', bg: 'bg-[#111111]', text: 'text-white', chip: 'bg-white/15' },
  { id: 'sand', label: 'Warm Sand', bg: 'bg-[#f6f1e9]', text: 'text-[#2b241d]', chip: 'bg-black/8' },
  { id: 'ocean', label: 'Slate Mist', bg: 'bg-[#eef3f8]', text: 'text-[#162436]', chip: 'bg-[#162436]/8' },
];

export const isStrongPassword = (p: string) => p.length >= 8 && /[A-Za-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);

const passwordHint = 'Use 8+ characters with a letter, a number and a symbol.';
export const passwordSchema = z.object({
  password: z.string().refine(isStrongPassword, passwordHint),
});

export function PasswordFeedback({ error, strong, login = false }: {
  error?: string; strong: boolean; login?: boolean;
}) {
  const Icon = error ? AlertCircle : ShieldCheck;
  const color = error ? 'text-destructive' : strong ? 'text-emerald-700' : 'text-muted-foreground';
  return (
    <div id="password-feedback" aria-live="polite" className={`mt-1.5 grid min-h-4 grid-cols-[14px_1fr] gap-x-1.5 text-[11.5px] font-medium leading-4 ${color}`}>
      {(!login || error) && <Icon aria-hidden="true" className="mt-px size-3.5" />}
      <span className="col-start-2 row-start-1">{error || (!login && passwordHint)}</span>
    </div>
  );
}

export const loginSchema = z.object({ password: z.string().min(1, 'Please enter your password.') });
export const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required.').max(50),
  lastName: z.string().trim().min(1, 'Last name is required.').max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,24}$/, 'Use 3-24 chars: letters, numbers, dots, hyphens, or underscores.'),
});
export const websiteSchema = z.object({
  websiteAccent: z.union([z.enum(['purple', 'charcoal', 'orange', 'red']), z.custom<`#${string}`>(isHexColor)]),
  websiteFont: z.enum(['geist', 'figtree', 'dmsans', 'urbanist']),
});

export function IdentifierPill({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="mb-5 flex items-center justify-between rounded-lg bg-[#f4f4f5] px-3 py-2 text-sm">
      <span className="truncate font-medium text-[#111111]">{value}</span>
      <button type="button" onClick={onEdit} className="ml-3 shrink-0 text-xs font-semibold text-[#52525b] hover:text-[#111111]">Edit</button>
    </div>
  );
}

export function InlineFieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] font-medium text-destructive">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export function ErrorBox({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
