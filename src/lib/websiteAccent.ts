import type { WebsiteAccent } from '@/types';

export const WEBSITE_ACCENTS = [
  { id: 'purple', label: 'Purple', color: '#6d28d9' },
  { id: 'charcoal', label: 'Charcoal', color: '#18181b' },
  { id: 'orange', label: 'Orange', color: '#ea580c' },
  { id: 'red', label: 'Red', color: '#dc2626' },
] as const;

export function isHexColor(value: unknown): value is `#${string}` {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

export function accentStyle(accent?: WebsiteAccent) {
  const backgroundColor = isHexColor(accent) ? accent : WEBSITE_ACCENTS.find(a => a.id === accent)?.color;
  if (!backgroundColor) return undefined;
  if (accent === 'orange') return { backgroundColor, color: '#fff' };

  // Pick the higher-contrast text color using relative luminance.
  const [r, g, b] = [1, 3, 5].map(offset => {
    const channel = parseInt(backgroundColor.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return { backgroundColor, color: luminance > 0.179 ? '#000' : '#fff' };
}
