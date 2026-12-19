import { z } from 'zod';
import type { User } from '../../types';

export const PUBLIC_THEME_MAP: Record<User['websiteTheme'], { page: string; card: string; accent: string; input: string }> = {
  minimal: { page: 'bg-[#fafafa] text-[#111111]', card: 'bg-white border-[#e4e4e7]', accent: 'bg-[#111111] text-white hover:bg-[#111111]/85', input: '' },
  obsidian: { page: 'bg-[#09090b] text-white', card: 'bg-[#18181b] border-white/10', accent: 'bg-white text-[#111111] hover:bg-white/90', input: 'placeholder:text-white/55 [color-scheme:dark]' },
  sand: { page: 'bg-[#f6f1e9] text-[#2b241d]', card: 'bg-[#fffdf9] border-[#e5dacb]', accent: 'bg-[#2b241d] text-white hover:bg-[#2b241d]/85', input: '' },
  ocean: { page: 'bg-[#eef3f8] text-[#162436]', card: 'bg-white border-[#d6e1ec]', accent: 'bg-[#162436] text-white hover:bg-[#162436]/85', input: '' },
};

export const publicBookingSchema = z.object({
  callType: z.enum(['video', 'voice']),
  clientName: z.string().trim().min(2, 'Please enter your name.').max(80),
  clientHandle: z.string().trim().min(2, 'Please enter your handle or email.').max(80),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Pick a time.'),
  note: z.string().max(400).optional(),
});

export type PublicBookingFormValues = z.infer<typeof publicBookingSchema>;

export interface PublicCreatorPayload {
  creator: User;
  availability: {
    timezone: string;
    videoEnabled: boolean;
    videoPrice30: number;
    voiceEnabled: boolean;
    voicePrice15: number;
  };
}
