export const formatInr = (amount: number) => `\u20b9${amount.toLocaleString('en-IN')}`;

export function formatTime12h(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function formatTimeWindow(startIso: string, endIso: string) {
  const fmt = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${fmt(startIso)} - ${fmt(endIso)}`;
}

export function formatDateRange(startIso: string, endIso: string) {
  const day = new Date(startIso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day} \u00b7 ${formatTimeWindow(startIso, endIso)}`;
}

export function formatDayLabel(iso: string) {
  const d = new Date(iso), today = new Date(), tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function getDayBadge(iso: string) {
  const d = new Date(iso), now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  return { top: isToday ? 'TODAY' : d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(), num: String(d.getDate()), isToday };
}

export const getHoursUntil = (iso: string | null) => (iso ? Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 3_600_000)) : 0);

export function formatCountdown(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Live now';
  const mins = Math.floor(diff / 60_000), h = Math.floor(mins / 60);
  if (h >= 24) return `In ${Math.floor(h / 24)}d ${h % 24}h`;
  return h > 0 ? `In ${h}h ${mins % 60}m` : `In ${mins}m`;
}

export function formatUnavailableRange(startDate: string, endDate: string) {
  const s = new Date(`${startDate}T00:00:00`), e = new Date(`${endDate}T00:00:00`);
  const sm = s.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const em = e.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  return {
    month: sm === em ? sm : `${sm}-${em}`,
    range: startDate === endDate ? `${s.getDate()}` : `${s.getDate()}-${e.getDate()}`,
  };
}

export function getInitials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return p.length === 0 ? '?' : p.length === 1 ? p[0][0].toUpperCase() : `${p[0][0]}${p[p.length - 1][0]}`.toUpperCase();
}
