import { z } from 'zod';
export const DECLINE_REASONS = ['Schedule conflict', 'Not a good fit', 'Need more details', 'Other'] as const;
export const declineSchema = z.object({ reason: z.string().min(1), message: z.string().max(500).optional(), refund: z.boolean() });
export type DeclineFormValues = z.infer<typeof declineSchema>;
export type CallPreviewMode = 'normal' | 'soon' | 'live';
export interface ActiveCallRoom { roomUrl: string; roomCode: string; clientName: string; clientHandle: string; callType: 'video' | 'voice'; durationMin: number; }
