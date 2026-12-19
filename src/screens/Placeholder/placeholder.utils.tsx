import { BarChart3, Briefcase, CalendarClock, GraduationCap, Home, MessageSquare, Wallet, Zap } from 'lucide-react';

export const PLACEHOLDER_META = {
  home: { title: 'Home', desc: 'A snapshot of your page visits, bookings, and earnings.', Icon: Home },
  brands: { title: 'Brands & Work', desc: 'Review brand deals your AI agent negotiates and track your deliverables.', Icon: Briefcase },
  wallet: { title: 'Wallet & Earnings', desc: 'See your call earnings, payouts, and refunds in one place.', Icon: Wallet },
  messages: { title: 'Messages', desc: 'Chat directly with fans and brand contacts once you accept a request.', Icon: MessageSquare },
  analytics: { title: 'Analytics', desc: 'Track profile visits, booking conversion rate, and revenue trends.', Icon: BarChart3 },
  dm: { title: 'DM Automation', desc: 'Auto-reply to Instagram comments and DMs with your booking link.', Icon: Zap },
  scheduling: { title: 'Scheduling Posts', desc: 'Plan reels, carousels, and stories around your open booking windows.', Icon: CalendarClock },
  learn: { title: 'Learn & Earn', desc: 'Creator playbooks and monetization guides tailored to your niche.', Icon: GraduationCap },
} as const;

export type PlaceholderKey = keyof typeof PLACEHOLDER_META;
