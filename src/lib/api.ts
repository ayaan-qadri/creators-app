import { useAuthStore } from '@/store/useAuthStore';
import type { AiLead, AvailabilityData, Booking, BookingsData, DayAvailability, UnavailableDay, User } from '@/types';

const DB_KEY = 'creators_app_mock_db_v1';
const DEMO_ID = 'creator_aanya_demo';
const demoPhone = (n: number) => `+91${String(n).padStart(10, '0')}`;
export const DEMO_ACCOUNT = { email: 'aanya@creators.app', phone: demoPhone(0), password: 'Password123!' };
const RECOMMENDED = { breakMinutes: 15, noticeHours: 24, maxDaysAhead: 30 };
const USERNAME_RE = /^[a-z0-9._-]{3,24}$/;

interface MockUser extends User { password: string | null }
interface MockAvail {
  timezone: string; breakMinutes: number; noticeHours: number; maxDaysAhead: number;
  weeklyHours: DayAvailability[]; videoEnabled: boolean; videoPrice30: number;
  voiceEnabled: boolean; voicePrice15: number; updatedAt: string; unavailableDays: UnavailableDay[];
}
interface MockDb {
  users: MockUser[]; bookings: Booking[]; availability: Record<string, MockAvail>; aiLeads: AiLead[];
  sampleLeads?: Record<string, AiLead[]>;
  otps: { identifier: string; code: string; expiresAt: number; verified: boolean }[];
  resets: { email: string; token: string; expiresAt: number; used: boolean }[];
  emptySince?: Record<string, string>;
}

const defaultWeekly = (): DayAvailability[] => [
  { day: 'Monday', enabled: true, slots: [{ start: '10:00', end: '13:00' }, { start: '15:00', end: '18:00' }] },
  { day: 'Tuesday', enabled: true, slots: [{ start: '10:00', end: '13:00' }, { start: '14:00', end: '18:00' }] },
  { day: 'Wednesday', enabled: true, slots: [{ start: '10:00', end: '14:00' }] },
  { day: 'Thursday', enabled: true, slots: [{ start: '11:00', end: '13:00' }] },
  { day: 'Friday', enabled: true, slots: [{ start: '10:00', end: '16:00' }] },
  { day: 'Saturday', enabled: true, slots: [{ start: '11:00', end: '14:00' }] },
  { day: 'Sunday', enabled: false, slots: [] },
];

const defaultAvail = (): MockAvail => ({
  timezone: 'Asia/Kolkata (IST)', ...RECOMMENDED, weeklyHours: defaultWeekly(),
  videoEnabled: true, videoPrice30: 1500, voiceEnabled: true, voicePrice15: 800,
  updatedAt: new Date().toISOString(), unavailableDays: [],
});

const hrs = (base: Date, h: number) => new Date(base.getTime() + h * 3_600_000).toISOString();
const dayAt = (base: Date, days: number, h: number, m = 0) => {
  const d = new Date(base); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.toISOString();
};
const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;

function seedDb(): MockDb {
  const now = new Date(), nowIso = now.toISOString();
  const mk = (o: Partial<Booking> & Pick<Booking, 'id' | 'clientName' | 'clientHandle' | 'callType' | 'durationMin' | 'priceInr' | 'scheduledStart' | 'scheduledEnd' | 'status' | 'note'>): Booking => ({
    creatorId: DEMO_ID, clientType: 'fan', repeatCount: 0, declineReason: null, declineMessage: null,
    refunded: false, refundAmount: 0, expiresAt: null, createdAt: nowIso, conflictCount: 0, ...o,
  });
  const priyaStart = dayAt(now, 3, 16), priyaEnd = dayAt(now, 3, 16, 30);
  const kabirStart = new Date(now.getTime() + 135 * 60_000), kabirEnd = new Date(kabirStart.getTime() + 30 * 60_000);
  const tStart = new Date(now); tStart.setDate(tStart.getDate() + 10);
  const tEnd = new Date(tStart); tEnd.setDate(tEnd.getDate() + 3);
  const avail = defaultAvail();
  avail.unavailableDays = [{ id: 'unavail_1', startDate: tStart.toISOString().slice(0, 10), endDate: tEnd.toISOString().slice(0, 10), label: 'Travelling', createdAt: nowIso }];

  return {
    users: [{
      id: DEMO_ID, ...DEMO_ACCOUNT,
      firstName: 'Aanya', lastName: 'Kapoor', fullName: 'Aanya Kapoor', username: 'aanya', avatarUrl: null,
      bio: 'Product designer & wellness creator helping early founders build calm, high-converting digital products.',
      websiteTheme: 'minimal', websitePublished: true, profileCompleted: true, authProvider: 'email', createdAt: nowIso,
    }],
    bookings: [
      mk({ id: 'bk_priya_1', clientName: 'Priya Sharma', clientHandle: '@priya.wellness', callType: 'video', durationMin: 30, priceInr: 1500, scheduledStart: priyaStart, scheduledEnd: priyaEnd, status: 'pending', expiresAt: hrs(now, 22), note: 'Would love feedback on my wellness coaching landing page and booking funnel before launch.' }),
      mk({ id: 'bk_vikram_conflict', clientName: 'Vikram Nair', clientHandle: '@vikram.builds', callType: 'video', durationMin: 30, priceInr: 1500, scheduledStart: priyaStart, scheduledEnd: priyaEnd, status: 'pending', repeatCount: 1, expiresAt: hrs(now, 18), note: 'Looking to review our onboarding UX and pricing tier layout for an indie SaaS.' }),
      mk({ id: 'bk_rohan_2', clientName: 'Rohan Mehta', clientHandle: '@rohan.lifts', callType: 'voice', durationMin: 15, priceInr: 800, scheduledStart: dayAt(now, 4, 11), scheduledEnd: dayAt(now, 4, 11, 15), status: 'pending', repeatCount: 2, expiresAt: hrs(now, 40), note: 'Quick follow-up on my brand partnership pitch deck and sponsor rate card.' }),
      mk({ id: 'bk_kabir_upcoming', clientName: 'Kabir Singh', clientHandle: '@kabir.studio', clientType: 'brand', callType: 'video', durationMin: 30, priceInr: 1500, scheduledStart: kabirStart.toISOString(), scheduledEnd: kabirEnd.toISOString(), status: 'upcoming', repeatCount: 1, note: 'Discussing a 3-reel design systems collaboration campaign for Q1 launch.' }),
      mk({ id: 'bk_ananya_upcoming', clientName: 'Ananya Rao', clientHandle: '@ananya.creates', callType: 'voice', durationMin: 15, priceInr: 800, scheduledStart: dayAt(now, 2, 18), scheduledEnd: dayAt(now, 2, 18, 15), status: 'upcoming', note: 'Portfolio critique and advice on transitioning to full-time independent design.' }),
      mk({ id: 'bk_meera_upcoming', clientName: 'Meera Iyer', clientHandle: '@meera.design', callType: 'video', durationMin: 30, priceInr: 1500, scheduledStart: dayAt(now, 5, 12), scheduledEnd: dayAt(now, 5, 12, 30), status: 'upcoming', repeatCount: 3, note: 'Deep dive into mobile checkout micro-interactions and retention metrics.' }),
      mk({ id: 'bk_past_1', clientName: 'Dev Malhotra', clientHandle: '@dev.founder', clientType: 'brand', callType: 'video', durationMin: 30, priceInr: 1500, scheduledStart: dayAt(now, -3, 15), scheduledEnd: dayAt(now, -3, 15, 30), status: 'completed', repeatCount: 2, note: 'Brand ambassador scope and deliverables alignment.' }),
      mk({ id: 'bk_past_2', clientName: 'Neha Joshi', clientHandle: '@neha.ux', callType: 'voice', durationMin: 15, priceInr: 800, scheduledStart: dayAt(now, -6, 11), scheduledEnd: dayAt(now, -6, 11, 15), status: 'completed', note: 'Career roadmap and freelance rate negotiation.' }),
      mk({ id: 'bk_past_3', clientName: 'Arjun Verma', clientHandle: '@arjun.fit', callType: 'video', durationMin: 30, priceInr: 1500, scheduledStart: dayAt(now, -8, 16), scheduledEnd: dayAt(now, -8, 16, 30), status: 'declined', declineReason: 'Schedule conflict', declineMessage: 'Sorry Arjun, I am fully booked that weekend. Feel free to grab a slot next week!', refunded: true, refundAmount: 1500, note: 'Requested last-minute weekend consultation.' }),
    ],
    availability: { [DEMO_ID]: avail },
    aiLeads: [
      { id: 'lead_zomato', brandName: 'Zomato', summary: 'Interested in 2 Instagram reels + 1 story sequence for their new healthy dining launch. Waiting for your rate approval.', status: 'Awaiting approval', proposedBudget: 45000, createdAt: hrs(now, -5) },
      { id: 'lead_lenskart', brandName: 'Lenskart', summary: 'Requested availability for a design-focused eyewear unboxing collaboration early next month.', status: 'In negotiation', proposedBudget: 32000, createdAt: hrs(now, -12) },
    ],
    otps: [], resets: [],
  };
}

const saveDb = (db: MockDb) => localStorage.setItem(DB_KEY, JSON.stringify(db));
const loadDb = (): MockDb => {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) {
    let stored: MockDb | undefined;
    try { stored = JSON.parse(raw) as MockDb; } catch { /* reseed */ }
    if (stored) {
      const demo = stored.users.find(user => user.id === DEMO_ID);
      if (demo && demo.phone !== DEMO_ACCOUNT.phone) {
        demo.phone = DEMO_ACCOUNT.phone;
        saveDb(stored);
      }
      return stored;
    }
  }
  const db = seedDb(); saveDb(db); return db;
};
export function newDemoIdentifier(mode: 'email' | 'phone') {
  const used = new Set(loadDb().users.map(user => user[mode]?.toLowerCase()));
  for (let n = 1; ; n++) {
    const value = mode === 'email' ? `creator${n}@example.test` : demoPhone(n);
    if (!used.has(value)) return value;
  }
}

const stripUser = ({ password: _, ...u }: MockUser): User => ({ ...u, fullName: `${u.firstName} ${u.lastName}`.trim() || u.username || 'Creator' });
const ensureAvail = (db: MockDb, id: string) => (db.availability[id] ??= defaultAvail());

function resetSampleData(db: MockDb, creatorId: string) {
  const sample = seedDb();
  const bookings = sample.bookings.map(b => ({
    ...b, creatorId, id: creatorId === DEMO_ID ? b.id : `${creatorId}_${b.id}`,
  }));
  const sampleIds = new Set(bookings.map(b => b.id));
  db.bookings = db.bookings.filter(b => b.creatorId !== creatorId || !sampleIds.has(b.id)).concat(bookings);

  const availability = ensureAvail(db, creatorId);
  const days = sample.availability[DEMO_ID].unavailableDays;
  availability.unavailableDays = availability.unavailableDays
    .filter(day => !days.some(sampleDay => sampleDay.id === day.id))
    .concat(days);
  if (creatorId === DEMO_ID) db.aiLeads = sample.aiLeads;
  else (db.sampleLeads ??= {})[creatorId] = sample.aiLeads;
  delete db.emptySince?.[creatorId];
}
const parseBody = (b: BodyInit | null | undefined) => (typeof b === 'string' ? JSON.parse(b) : {}) as Record<string, any>;
const uniqueHandle = (db: MockDb, seed: string) => {
  const base = seed.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18) || 'creator';
  let c = base, i = 1;
  while (db.users.some((u) => u.username.toLowerCase() === c)) c = `${base}${i++}`;
  return c;
};
export const DEMO_AVATAR = '/demo-avatar.svg';
export function demoProfile() {
  return { firstName: 'Riya', lastName: 'Shah', username: uniqueHandle(loadDb(), 'riyashah') };
}
const authed = (db: MockDb, token: string | null) => {
  const u = token && db.users.find((x) => x.id === token.replace(/^mock_/, ''));
  if (!u) throw new Error('Authentication required.');
  return u;
};

const createdAfterEmpty = (db: MockDb, userId: string) => {
  const since = db.emptySince?.[userId];
  return (createdAt: string) => !since || createdAt >= since;
};
const visibleBookings = (db: MockDb, userId: string) => {
  const visible = createdAfterEmpty(db, userId);
  return db.bookings.filter((b) => b.creatorId === userId && visible(b.createdAt));
};

function bookingsPayload(db: MockDb, creatorId: string): BookingsData {
  const rows = visibleBookings(db, creatorId).sort((a, b) => a.scheduledStart.localeCompare(b.scheduledStart));
  const pendingRows = rows.filter((b) => b.status === 'pending');
  const slots = new Map<string, number>();
  pendingRows.forEach((p) => slots.set(p.scheduledStart, (slots.get(p.scheduledStart) || 0) + 1));
  const pending = pendingRows.map((b) => ({ ...b, conflictCount: Math.max(0, (slots.get(b.scheduledStart) || 1) - 1) }));
  const upcoming = rows.filter((b) => b.status === 'upcoming').map((b) => ({ ...b, conflictCount: 0 }));
  const past = rows.filter((b) => ['completed', 'declined', 'cancelled', 'expired'].includes(b.status)).sort((a, b) => b.scheduledStart.localeCompare(a.scheduledStart)).map((b) => ({ ...b, conflictCount: 0 }));
  const expected = upcoming.reduce((s, b) => s + b.priceInr, 0);
  const completed = past.filter((b) => b.status === 'completed').reduce((s, b) => s + b.priceInr, 0);
  return {
    stats: { pendingCount: pending.length, upcomingCount: upcoming.length, expectedEarnings: expected, completedEarnings: completed, totalEarnings: expected + completed, responseSlaHours: pending.length ? 4 : 0 },
    pending, upcoming, past, nextCall: upcoming.find((b) => new Date(b.scheduledEnd).getTime() > Date.now()) ?? null,
    aiLeads: db.emptySince?.[creatorId] ? [] : creatorId === DEMO_ID ? db.aiLeads : db.sampleLeads?.[creatorId] ?? [],
  };
}

const availPayload = (db: MockDb, id: string): AvailabilityData => {
  const r = ensureAvail(db, id);
  const visible = createdAfterEmpty(db, id);
  return { ...r, weeklyHours: structuredClone(r.weeklyHours), unavailableDays: structuredClone(r.unavailableDays.filter((u) => visible(u.createdAt))), recommendedRules: RECOMMENDED };
};

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  await new Promise((r) => setTimeout(r, path.includes('check-username') ? 120 : 180));
  const token = useAuthStore.getState().token;
  const method = (options.method || 'GET').toUpperCase();
  const [pathname, qs = ''] = path.split('?');
  const params = new URLSearchParams(qs);
  const body = parseBody(options.body);
  const db = loadDb();

  if (pathname === '/api/auth/lookup' && method === 'POST') {
    const raw = String(body.value || '').trim();
    if (body.type === 'email') {
      const email = raw.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
      return { exists: db.users.some((u) => u.email?.toLowerCase() === email), normalized: email } as T;
    }
    const phone = raw.replace(/\s+/g, '');
    if (!/^\+?\d{10,15}$/.test(phone)) throw new Error('Please enter a mobile number with 10 to 15 digits.');
    return { exists: db.users.some((u) => u.phone === phone), normalized: phone } as T;
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email?.toLowerCase() === email)) throw new Error('An account with this email already exists. Please log in.');
    const id = uid('usr'), username = uniqueHandle(db, email.split('@')[0]);
    const user: MockUser = { id, email, phone: null, password: body.password, firstName: '', lastName: '', fullName: username, username, avatarUrl: null, bio: '', websiteTheme: 'minimal', websitePublished: true, profileCompleted: false, authProvider: 'email', createdAt: new Date().toISOString() };
    db.users.push(user); ensureAvail(db, id); saveDb(db);
    return { token: `mock_${id}`, user: stripUser(user), isNewUser: true } as T;
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    const user = db.users.find((u) => u.email?.toLowerCase() === String(body.email || '').trim().toLowerCase());
    if (!user || !user.password || user.password !== body.password) throw new Error('Incorrect password. Try again or reset it.');
    return { token: `mock_${user.id}`, user: stripUser(user), isNewUser: false } as T;
  }

  if (pathname === '/api/auth/otp/send' && method === 'POST') {
    const identifier = String(body.identifier || '').replace(/\s+/g, '').toLowerCase();
    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.otps.push({ identifier, code, expiresAt: Date.now() + 600_000, verified: false }); saveDb(db);
    return { sent: true, identifier, devCode: code } as T;
  }

  if (pathname === '/api/auth/otp/verify' && method === 'POST') {
    const identifier = String(body.identifier || '').replace(/\s+/g, '').toLowerCase();
    const row = [...db.otps].reverse().find((o) => o.identifier === identifier && !o.verified);
    if (!row || row.expiresAt < Date.now()) throw new Error('Code expired or missing. Please request a new one.');
    if (row.code !== body.code) throw new Error("That code didn't match. Try again.");
    row.verified = true;
    const isEmail = identifier.includes('@');
    let user = db.users.find((u) => (isEmail ? u.email?.toLowerCase() === identifier : u.phone === identifier));
    if (!user) {
      const id = uid('usr'), username = uniqueHandle(db, isEmail ? identifier.split('@')[0] : `user${identifier.slice(-4)}`);
      user = { id, email: isEmail ? identifier : null, phone: isEmail ? null : identifier, password: null, firstName: '', lastName: '', fullName: username, username, avatarUrl: null, bio: '', websiteTheme: 'minimal', websitePublished: true, profileCompleted: false, authProvider: 'phone', createdAt: new Date().toISOString() };
      db.users.push(user); ensureAvail(db, id);
    }
    saveDb(db);
    return { token: `mock_${user.id}`, user: stripUser(user) } as T;
  }

  if (pathname === '/api/auth/oauth' && method === 'POST') {
    const email = `demo.${body.provider}@creators.app`;
    let user = db.users.find((u) => u.email?.toLowerCase() === email);
    if (!user) {
      const id = uid('usr'), firstName = body.provider === 'google' ? 'Maya' : 'Alex', lastName = body.provider === 'google' ? 'Verma' : 'Rao';
      user = { id, email, phone: null, password: null, firstName, lastName, fullName: `${firstName} ${lastName}`, username: uniqueHandle(db, firstName), avatarUrl: null, bio: '', websiteTheme: 'minimal', websitePublished: true, profileCompleted: false, authProvider: body.provider, createdAt: new Date().toISOString() };
      db.users.push(user); ensureAvail(db, id); saveDb(db);
    }
    return { token: `mock_${user.id}`, user: stripUser(user) } as T;
  }

  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const devToken = db.users.some((u) => u.email?.toLowerCase() === email) ? uid('rst') : null;
    if (devToken) { db.resets.push({ email, token: devToken, expiresAt: Date.now() + 1_800_000, used: false }); saveDb(db); }
    return { ok: true, devToken } as T;
  }

  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    const row = db.resets.find((r) => r.token === body.token && !r.used);
    if (!row || row.expiresAt < Date.now()) throw new Error('Reset link is invalid or expired.');
    const user = db.users.find((u) => u.email?.toLowerCase() === row.email);
    if (!user) throw new Error('Account not found.');
    user.password = body.password; row.used = true; saveDb(db);
    return { ok: true } as T;
  }

  if (pathname === '/api/auth/me') return { user: stripUser(authed(db, token)) } as T;

  if (pathname === '/api/demo' && method === 'GET') return { emptyData: Boolean(db.emptySince?.[authed(db, token).id]) } as T;
  if (pathname === '/api/demo/reset' && method === 'POST') {
    resetSampleData(db, authed(db, token).id);
    saveDb(db);
    return { emptyData: false } as T;
  }
  if (pathname === '/api/demo' && method === 'PUT') {
    const me = authed(db, token);
    db.emptySince ??= {};
    if (body.emptyData) db.emptySince[me.id] = new Date().toISOString(); else delete db.emptySince[me.id];
    saveDb(db);
    return { emptyData: Boolean(body.emptyData) } as T;
  }

  if (pathname === '/api/profile/check-username') {
    const me = authed(db, token), u = (params.get('username') || '').trim().toLowerCase();
    if (!USERNAME_RE.test(u)) return { available: false, error: 'Use 3-24 characters: letters, numbers, dots, hyphens, or underscores.' } as T;
    const taken = db.users.some((x) => x.username.toLowerCase() === u && x.id !== me.id);
    return { available: !taken, error: taken ? 'That username is already taken.' : null } as T;
  }

  if (pathname === '/api/profile' && method === 'PUT') {
    const me = authed(db, token);
    if (body.username) {
      const u = String(body.username).trim().toLowerCase();
      if (!USERNAME_RE.test(u)) throw new Error('Invalid username.');
      if (db.users.some((x) => x.username.toLowerCase() === u && x.id !== me.id)) throw new Error('That username is already taken.');
      me.username = u;
    }
    for (const k of ['firstName', 'lastName', 'bio', 'websiteTheme', 'websiteAccent', 'websiteFont', 'websitePublished', 'profileCompleted'] as const) {
      if (body[k] !== undefined) (me as any)[k] = typeof body[k] === 'string' ? body[k].trim() : body[k];
    }
    if (body.useDemoAvatar && !me.avatarUrl) me.avatarUrl = DEMO_AVATAR;
    me.fullName = `${me.firstName} ${me.lastName}`.trim() || me.username;
    saveDb(db);
    return { user: stripUser(me) } as T;
  }

  if (pathname === '/api/profile/avatar' && method === 'POST') {
    const me = authed(db, token), file = options.body instanceof FormData ? options.body.get('avatar') : null;
    if (!(file instanceof Blob)) throw new Error('Please select an image file.');
    const dataUrl = await new Promise<string>((res, rej) => {
      const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Upload failed.')); fr.readAsDataURL(file);
    });
    me.avatarUrl = dataUrl; saveDb(db);
    return { avatarUrl: dataUrl, user: stripUser(me) } as T;
  }

  if (pathname === '/api/bookings' && method === 'GET') return bookingsPayload(db, authed(db, token).id) as T;

  if (pathname === '/api/bookings/cancel-all' && method === 'POST') {
    const me = authed(db, token), list = visibleBookings(db, me.id).filter((b) => b.status === 'upcoming');
    list.forEach((b) => Object.assign(b, { status: 'cancelled', declineReason: 'Cancelled all upcoming calls', refunded: true, refundAmount: b.priceInr }));
    saveDb(db);
    return { cancelledCount: list.length, totalRefunded: list.reduce((s, b) => s + b.priceInr, 0), ...bookingsPayload(db, me.id) } as T;
  }

  const bkMatch = pathname.match(/^\/api\/bookings\/([^/]+)\/(accept|decline|cancel|join|restore)$/);
  if (bkMatch && method === 'POST') {
    const me = authed(db, token), row = db.bookings.find((b) => b.id === bkMatch[1] && b.creatorId === me.id);
    if (!row) throw new Error('Booking not found.');
    const action = bkMatch[2];
    if (action === 'restore') {
      Object.assign(row, { status: 'pending', declineReason: null, declineMessage: null, refunded: false, refundAmount: 0 });
      saveDb(db);
      return { restored: row.clientName, ...bookingsPayload(db, me.id) } as T;
    }
    if (action === 'join') {
      const roomCode = `creators-${row.id.replace(/[^a-z0-9]/gi, '').slice(-8)}`;
      return { roomUrl: `https://meet.creators.app/${roomCode}`, roomCode, callType: row.callType, durationMin: row.durationMin, clientName: row.clientName, clientHandle: row.clientHandle } as T;
    }
    if (action === 'accept') {
      Object.assign(row, { status: 'upcoming', expiresAt: null });
      const conflicts = db.bookings.filter((b) => b.creatorId === me.id && b.status === 'pending' && b.scheduledStart === row.scheduledStart && b.id !== row.id);
      conflicts.forEach((c) => Object.assign(c, { status: 'declined', declineReason: 'Slot booked by another request', refunded: true, refundAmount: c.priceInr, expiresAt: null }));
      saveDb(db);
      return { accepted: row.clientName, autoRefundedCount: conflicts.length, autoRefundedNames: conflicts.map((c) => c.clientName), ...bookingsPayload(db, me.id) } as T;
    }
    if (action === 'decline') {
      const refund = body.refund ?? true;
      Object.assign(row, { status: 'declined', declineReason: body.reason || 'Schedule conflict', declineMessage: body.message || null, refunded: refund, refundAmount: refund ? row.priceInr : 0 });
      saveDb(db);
      return { declined: row.clientName, refunded: refund, refundAmount: row.refundAmount, ...bookingsPayload(db, me.id) } as T;
    }
    Object.assign(row, { status: 'cancelled', declineReason: body.reason || 'Cancelled by creator', refunded: true, refundAmount: row.priceInr });
    saveDb(db);
    return { cancelled: row.clientName, refundAmount: row.priceInr, ...bookingsPayload(db, me.id) } as T;
  }

  if (pathname === '/api/availability' && method === 'GET') {
    const me = authed(db, token); const out = availPayload(db, me.id); saveDb(db); return out as T;
  }
  if (pathname === '/api/availability' && method === 'PUT') {
    const me = authed(db, token), rec = ensureAvail(db, me.id);
    Object.assign(rec, body, { updatedAt: new Date().toISOString() }); saveDb(db);
    return { saved: true, message: 'Availability saved \u00b7 Your booked calls stay as they are', ...availPayload(db, me.id) } as T;
  }
  if (pathname === '/api/availability/unavailable-days' && method === 'POST') {
    const me = authed(db, token), rec = ensureAvail(db, me.id);
    rec.unavailableDays.push({ id: uid('unavail'), startDate: body.startDate, endDate: body.endDate, label: String(body.label || '').trim() || 'Unavailable', createdAt: new Date().toISOString() });
    rec.unavailableDays.sort((a, b) => a.startDate.localeCompare(b.startDate)); saveDb(db);
    return availPayload(db, me.id) as T;
  }
  const delUnavail = pathname.match(/^\/api\/availability\/unavailable-days\/([^/]+)$/);
  if (delUnavail && method === 'DELETE') {
    const me = authed(db, token), rec = ensureAvail(db, me.id);
    rec.unavailableDays = rec.unavailableDays.filter((u) => u.id !== delUnavail[1]); saveDb(db);
    return availPayload(db, me.id) as T;
  }

  const pubGet = pathname.match(/^\/api\/public\/([^/]+)$/);
  if (pubGet && method === 'GET') {
    const u = db.users.find((x) => x.username.toLowerCase() === decodeURIComponent(pubGet[1]).toLowerCase());
    if (!u) throw new Error('Creator page not found.');
    const r = ensureAvail(db, u.id); saveDb(db);
    return { creator: stripUser(u), availability: { timezone: r.timezone, weeklyHours: r.weeklyHours, videoEnabled: r.videoEnabled, videoPrice30: r.videoPrice30, voiceEnabled: r.voiceEnabled, voicePrice15: r.voicePrice15 } } as T;
  }

  const pubBook = pathname.match(/^\/api\/public\/([^/]+)\/book$/);
  if (pubBook && method === 'POST') {
    const u = db.users.find((x) => x.username.toLowerCase() === decodeURIComponent(pubBook[1]).toLowerCase());
    if (!u) throw new Error('Creator not found.');
    const r = ensureAvail(db, u.id), durationMin = body.callType === 'video' ? 30 : 15;
    const priceInr = body.callType === 'video' ? r.videoPrice30 : r.voicePrice15;
    const start = new Date(body.scheduledStart), end = new Date(start.getTime() + durationMin * 60_000), now = new Date();
    const bookingId = uid('bk');
    db.bookings.push({
      id: bookingId, creatorId: u.id, clientName: body.clientName.trim(),
      clientHandle: body.clientHandle.includes('@') ? body.clientHandle : `@${body.clientHandle}`,
      clientType: 'fan', callType: body.callType, durationMin, priceInr,
      scheduledStart: start.toISOString(), scheduledEnd: end.toISOString(), status: 'pending',
      repeatCount: 0, note: (body.note || '').trim(), declineReason: null, declineMessage: null,
      refunded: false, refundAmount: 0, expiresAt: new Date(Math.min(now.getTime() + 48 * 3_600_000, start.getTime() - 2 * 3_600_000)).toISOString(),
      createdAt: now.toISOString(), conflictCount: 0,
    });
    saveDb(db);
    return { ok: true, bookingId, message: `Request sent to ${u.firstName || u.username}! You will only be charged if they accept.` } as T;
  }

  throw new Error(`Unhandled endpoint: ${method} ${pathname}`);
}
