import { AlertCircle } from 'lucide-react';
import { z } from 'zod';
import type { User } from '@/types';

export type AuthStep = 'entry' | 'login' | 'register' | 'forgot' | 'check-inbox' | 'reset-password' | 'otp' | 'profile' | 'website';

export const WEBSITE_THEMES: { id: User['websiteTheme']; label: string; bg: string; text: string; chip: string }[] = [
  { id: 'minimal', label: 'Minimal Light', bg: 'bg-white', text: 'text-[#111111]', chip: 'bg-[#f4f4f5]' },
  { id: 'obsidian', label: 'Obsidian Dark', bg: 'bg-[#111111]', text: 'text-white', chip: 'bg-white/15' },
  { id: 'sand', label: 'Warm Sand', bg: 'bg-[#f6f1e9]', text: 'text-[#2b241d]', chip: 'bg-black/8' },
  { id: 'ocean', label: 'Slate Mist', bg: 'bg-[#eef3f8]', text: 'text-[#162436]', chip: 'bg-[#162436]/8' },
];

export const passwordSchema = z.object({ password: z.string().min(8, 'Password must be at least 8 characters.') });
export const loginSchema = z.object({ password: z.string().min(1, 'Please enter your password.') });
export const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required.').max(50),
  lastName: z.string().trim().min(1, 'Last name is required.').max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,24}$/, 'Use 3–24 chars: letters, numbers, dots, hyphens, or underscores.'),
});
export const websiteSchema = z.object({
  bio: z.string().trim().max(280, 'Bio must be 280 characters or fewer.'),
  websiteTheme: z.enum(['minimal', 'obsidian', 'sand', 'ocean']),
});

export function IdentifierPill({ value, onEdit }: { value: string; onEdit: () => void }) {
  return (
    <div className="mb-5 flex items-center justify-between rounded-lg bg-[#f4f4f5] px-3 py-2 text-sm">
      <span className="truncate font-medium text-[#111111]">{value}</span>
      <button type="button" onClick={onEdit} className="ml-3 shrink-0 text-xs font-semibold text-[#52525b] hover:text-[#111111]">Edit</button>
    </div>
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
