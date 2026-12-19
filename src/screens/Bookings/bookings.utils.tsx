import { z } from 'zod';
export const DECLINE_REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
] as const;
export const declineSchema = z.object({
  reason: z.string().min(1),
  message: z.string().max(300).optional(),
  sendBookingLink: z.boolean(),
  refund: z.boolean(),
});
export type DeclineFormValues = z.infer<typeof declineSchema>;
export type CallPreviewMode = 'normal' | 'soon' | 'live';
export interface ActiveCallRoom { roomUrl: string; roomCode: string; clientName: string; clientHandle: string; callType: 'video' | 'voice'; durationMin: number; }
