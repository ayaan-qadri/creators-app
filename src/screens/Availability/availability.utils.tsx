import { z } from 'zod';
import type { DayAvailability, TimeRange } from '@/types';

export const TIMEZONES = ['Asia/Kolkata (IST)', 'America/New_York (EST)', 'America/Los_Angeles (PST)', 'Europe/London (GMT)', 'Asia/Singapore (SGT)', 'UTC'] as const;
export const TIME_OPTIONS = Array.from({ length: 36 }, (_, i) => `${String(6 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
export const unavailableDaySchema = z.object({
  label: z.string().trim().min(1, 'Please add a short label.').max(60),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select a start date.'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Select an end date.'),
}).refine((v) => v.endDate >= v.startDate, { message: 'End date cannot be before start date.', path: ['endDate'] });

export type UnavailableDayFormValues = z.infer<typeof unavailableDaySchema>;
export interface AvailabilityDraft {
  timezone: string; breakMinutes: number; noticeHours: number; maxDaysAhead: number;
  weeklyHours: DayAvailability[]; videoEnabled: boolean; videoPrice30: number; voiceEnabled: boolean; voicePrice15: number;
}
export const slotsMatch = (a: TimeRange[], b: TimeRange[]) => JSON.stringify(a) === JSON.stringify(b);
