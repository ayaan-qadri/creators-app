export type ThemeName = 'minimal' | 'obsidian' | 'sand' | 'ocean';
export type WebsiteAccent = 'purple' | 'charcoal' | 'orange' | 'red' | `#${string}`;
export type WebsiteFont = 'geist' | 'figtree' | 'dmsans' | 'urbanist';
export type DayName = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface User {
  id: string; email: string | null; phone: string | null;
  firstName: string; lastName: string; fullName: string; username: string;
  avatarUrl: string | null; bio: string; websiteTheme: ThemeName;
  websiteAccent?: WebsiteAccent; websiteFont?: WebsiteFont;
  websitePublished: boolean; profileCompleted: boolean; authProvider: string; createdAt: string;
}

export interface Booking {
  id: string; creatorId: string; clientName: string; clientHandle: string;
  clientType: 'fan' | 'brand'; callType: 'video' | 'voice';
  durationMin: number; priceInr: number; scheduledStart: string; scheduledEnd: string;
  status: 'pending' | 'upcoming' | 'completed' | 'declined' | 'cancelled' | 'expired';
  repeatCount: number; note: string; declineReason: string | null; declineMessage: string | null;
  refunded: boolean; refundAmount: number; expiresAt: string | null; createdAt: string; conflictCount: number;
}

export interface AiLead { id: string; brandName: string; summary: string; status: string; proposedBudget: number; createdAt: string; }
export interface BookingsData {
  stats: { pendingCount: number; upcomingCount: number; expectedEarnings: number; completedEarnings: number; totalEarnings: number; responseSlaHours: number };
  pending: Booking[]; upcoming: Booking[]; past: Booking[]; nextCall: Booking | null; aiLeads: AiLead[];
}

export interface TimeRange { start: string; end: string; }
export interface DayAvailability { day: DayName; enabled: boolean; slots: TimeRange[]; }
export interface UnavailableDay { id: string; startDate: string; endDate: string; label: string; createdAt: string; }
export interface AvailabilityData {
  timezone: string; breakMinutes: number; noticeHours: number; maxDaysAhead: number;
  weeklyHours: DayAvailability[]; videoEnabled: boolean; videoPrice30: number;
  voiceEnabled: boolean; voicePrice15: number; updatedAt: string; unavailableDays: UnavailableDay[];
  recommendedRules: { breakMinutes: number; noticeHours: number; maxDaysAhead: number };
}
