import type { WebsiteFont } from '@/types';

export const WEBSITE_FONTS: { id: WebsiteFont; label: string; stack: string }[] = [
  { id: 'geist', label: 'Geist', stack: "'Geist Variable', sans-serif" },
  { id: 'figtree', label: 'Figtree', stack: "'Figtree Variable', 'Geist Variable', sans-serif" },
  { id: 'dmsans', label: 'DM Sans', stack: "'DM Sans Variable', 'Geist Variable', sans-serif" },
  { id: 'urbanist', label: 'Urbanist', stack: "'Urbanist Variable', 'Geist Variable', sans-serif" },
];

export function websiteFontFamily(id?: WebsiteFont) {
  return (WEBSITE_FONTS.find((font) => font.id === id) ?? WEBSITE_FONTS[0]).stack;
}
