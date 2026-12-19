import { BarChart3, CalendarClock, GraduationCap, MessageSquare, Zap } from 'lucide-react';

export const PLACEHOLDER_META = {
  messages: { title: 'Messages', desc: 'Chat directly with fans and brand contacts once you accept a request.', Icon: MessageSquare },
  analytics: { title: 'Analytics', desc: 'Track profile visits, booking conversion rate, and revenue trends.', Icon: BarChart3 },
  dm: { title: 'DM Automation', desc: 'Auto-reply to Instagram comments and DMs with your booking link.', Icon: Zap },
  scheduling: { title: 'Scheduling Posts', desc: 'Plan reels, carousels, and stories around your open booking windows.', Icon: CalendarClock },
  learn: { title: 'Learn & Earn', desc: 'Creator playbooks and monetization guides tailored to your niche.', Icon: GraduationCap },
} as const;

export type PlaceholderKey = keyof typeof PLACEHOLDER_META;
