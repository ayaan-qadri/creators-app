import { AlertCircle } from 'lucide-react';
import { z } from 'zod';
import type { User, WebsiteAccent, WebsiteFont } from '@/types';

export type AuthStep = 'entry' | 'login' | 'register' | 'forgot' | 'check-inbox' | 'reset-password' | 'otp' | 'profile' | 'website';

export const WEBSITE_ACCENTS: { id: WebsiteAccent; label: string; dot: string; btn: string; soft: string }[] = [
  { id: 'purple', label: 'Purple', dot: 'bg-[#6d28d9]', btn: 'bg-[#6d28d9] text-white hover:bg-[#5b21b6]', soft: 'bg-[#6d28d9]/10 text-[#5b21b6]' },
  { id: 'charcoal', label: 'Charcoal', dot: 'bg-[#18181b]', btn: 'bg-[#18181b] text-white hover:bg-[#27272a]', soft: 'bg-zinc-900/10 text-zinc-900' },
  { id: 'orange', label: 'Orange', dot: 'bg-[#ea580c]', btn: 'bg-[#ea580c] text-white hover:bg-[#c2410c]', soft: 'bg-[#ea580c]/10 text-[#c2410c]' },
  { id: 'red', label: 'Red', dot: 'bg-[#dc2626]', btn: 'bg-[#dc2626] text-white hover:bg-[#b91c1c]', soft: 'bg-[#dc2626]/10 text-[#b91c1c]' },
];

export const WEBSITE_FONTS: { id: WebsiteFont; label: string; stack: string }[] = [
  { id: 'geist', label: 'Geist', stack: "'Geist Variable', sans-serif" },
  { id: 'figtree', label: 'Figtree', stack: "'Figtree', 'Geist Variable', sans-serif" },
  { id: 'dmsans', label: 'DM Sans', stack: "'DM Sans', 'Geist Variable', sans-serif" },
  { id: 'urbanist', label: 'Urbanist', stack: "'Urbanist', 'Geist Variable', sans-serif" },
];

export const WEBSITE_THEMES: { id: User['websiteTheme']; label: string; bg: string; text: string; chip: string }[] = [
  { id: 'minimal', label: 'Minimal Light', bg: 'bg-white', text: 'text-[#111111]', chip: 'bg-[#f4f4f5]' },
  { id: 'obsidian', label: 'Obsidian Dark', bg: 'bg-[#111111]', text: 'text-white', chip: 'bg-white/15' },
  { id: 'sand', label: 'Warm Sand', bg: 'bg-[#f6f1e9]', text: 'text-[#2b241d]', chip: 'bg-black/8' },
  { id: 'ocean', label: 'Slate Mist', bg: 'bg-[#eef3f8]', text: 'text-[#162436]', chip: 'bg-[#162436]/8' },
];

export const isStrongPassword = (p: string) => p.length >= 8 && /[A-Za-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p);

export const passwordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be 8+ characters and include a letter, a number, and a symbol.')
    .regex(/[A-Za-z]/, 'Password must be 8+ characters and include a letter, a number, and a symbol.')
    .regex(/[0-9]/, 'Password must be 8+ characters and include a letter, a number, and a symbol.')
    .regex(/[^A-Za-z0-9]/, 'Password must be 8+ characters and include a letter, a number, and a symbol.'),
});
export const loginSchema = z.object({ password: z.string().min(1, 'Please enter your password.') });
export const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required.').max(50),
  lastName: z.string().trim().min(1, 'Last name is required.').max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,24}$/, 'Use 3-24 chars: letters, numbers, dots, hyphens, or underscores.'),
});
export const websiteSchema = z.object({
  websiteAccent: z.enum(['purple', 'charcoal', 'orange', 'red']),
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
