import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowUpRight, Briefcase, Calendar, CalendarCheck, ChevronRight, Clock, Copy, History, Inbox, MoreHorizontal, Phone, Sparkles, Video, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatCountdown, formatDateRange, formatInr, formatTimeWindow, getDayBadge, getHoursUntil, getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallAlertStore, JOIN_WINDOW, MINUTE } from '@/store/useCallAlertStore';
import type { Booking, BookingsData } from '@/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { DeclineFormValues } from './bookings.utils';
import { BookingSummary } from './components/BookingSummary';
import { BookingDetailsDrawer } from './components/BookingDetailsDrawer';
import { DeclineModal } from './components/DeclineModal';
import { NextCallCard } from './components/NextCallCard';
import { useJoinCall } from '@/components/CallNotifications';
import { AiLeadsModal } from './components/AiLeadsModal';
import { ConfirmCancelModal } from './components/CancelModals';

type BookingsTab = 'requests' | 'upcoming' | 'past';

// Stretch the details button across its row while keeping the other actions above it.
const rowDetails = 'after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring';
const rowActions = '[&_button]:relative [&_button]:z-20';

function groupBySlot(bookings: Booking[]) {
  const map = new Map<string, Booking[]>();
  for (const b of bookings) {
    const key = b.scheduledStart;
    const list = map.get(key) ?? [];
    list.push(b);
    map.set(key, list);
  }
  return Array.from(map.entries()).map(([start, items]) => ({
    key: start,
    scheduledStart: items[0].scheduledStart,
    scheduledEnd: items[0].scheduledEnd,
    items,
  }));
}

export function BookingsScreen() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState<BookingsTab | null>(null);
  const [introDismissed, setIntroDismissed] = useState(false);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelAllOpen, setCancelAllOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const { preview, now } = useCallAlertStore();

  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });

  const groupedPending = useMemo(() => groupBySlot(data?.pending ?? []), [data?.pending]);
  const activeTab: BookingsTab = tab ?? (data?.pending.length ? 'requests' : 'upcoming');

  const update = (res: BookingsData, msg: string, kind: 'success' | 'info' = 'success') => {
    qc.setQueryData(['bookings'], res);
    setSelected(null);
    setDeclineTarget(null);
    setCancelTarget(null);
    setCancelAllOpen(false);
    toast[kind](msg);
  };
  const acceptMut = useMutation({
    mutationFn: (id: string) => apiFetch<BookingsData & { accepted: string; autoRefundedCount: number; autoRefundedNames: string[] }>(`/api/bookings/${id}/accept`, { method: 'POST' }),
    onSuccess: (r) => update(r, r.autoRefundedCount ? `Accepted ${r.accepted} \u00b7 ${r.autoRefundedNames.join(', ')} refunded automatically` : `Accepted call request from ${r.accepted}`),
    onError: (e) => toast.error(e.message),
  });
  const restoreMut = useMutation({
    mutationFn: (id: string) => apiFetch<BookingsData & { restored: string }>(`/api/bookings/${id}/restore`, { method: 'POST' }),
    onSuccess: (r) => { qc.setQueryData(['bookings'], r); toast.success(`Restored ${r.restored}'s request`); },
    onError: (e) => toast.error(e.message),
  });
  const declineMut = useMutation({
    mutationFn: ({ id, values }: { id: string; values: DeclineFormValues }) => apiFetch<BookingsData & { declined: string; refunded: boolean; refundAmount: number }>(`/api/bookings/${id}/decline`, { method: 'POST', body: JSON.stringify(values) }),
    onSuccess: (r, vars) => {
      qc.setQueryData(['bookings'], r);
      setSelected(null);
      setDeclineTarget(null);
      const firstName = r.declined.trim().split(/\s+/)[0];
      toast.success(`Request declined \u00b7 ${firstName} is refunded ${formatInr(r.refundAmount)}`, {
        className: 'decline-toast',
        action: { label: 'Undo', onClick: () => restoreMut.mutate(vars.id) },
      });
    },
    onError: (e) => toast.error(e.message),
  });
  const cancelMut = useMutation({
    mutationFn: (id: string) => apiFetch<BookingsData & { cancelled: string; refundAmount: number }>(`/api/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason: 'Cancelled by creator' }) }),
    onSuccess: (r) => update(r, `Cancelled call with ${r.cancelled} \u00b7 ${formatInr(r.refundAmount)} refunded`, 'info'),
    onError: (e) => toast.error(e.message),
  });
  const cancelAllMut = useMutation({
    mutationFn: () => apiFetch<BookingsData & { cancelledCount: number; totalRefunded: number }>('/api/bookings/cancel-all', { method: 'POST' }),
    onSuccess: (r) => update(r, `Cancelled ${r.cancelledCount} upcoming calls \u00b7 ${formatInr(r.totalRefunded)} refunded`, 'info'),
    onError: (e) => toast.error(e.message),
  });
  const joinMut = useJoinCall();

  if (isLoading) {
    return (
      <div>
        <div className="h-7 w-36 animate-pulse rounded-lg bg-muted" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted" />
        <div className="dashboard-grid mt-3">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
          <div className="h-56 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="m-auto w-full max-w-md">
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-center">
          <p className="text-sm font-semibold text-foreground">Couldn't load bookings</p>
          <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
        </div>
      </div>
    );
  }

  const isEmpty = !data.pending.length && !data.upcoming.length && !data.past.length;
  if (!introDismissed && isEmpty) {
    return (
      <div>
        <div className="mb-3">
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Get booked for 1:1 calls by fans and brands.</p>
        </div>

        <div className="relative mt-3 overflow-hidden rounded-2xl bg-primary p-4 text-primary-foreground sm:p-5">
          <div className="pointer-events-none absolute -right-16 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full border border-white/10 md:block" />
          <div className="pointer-events-none absolute -right-4 top-1/2 hidden h-52 w-52 -translate-y-1/2 rounded-full border border-white/10 md:block" />

          <div className="relative grid items-center gap-5 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65">Bookings &middot; 1:1 Calls</div>
              <h2 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Get paid for your time, and let brands come to you
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
                Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices, and approve every request.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button onClick={() => navigate({ to: '/availability' })} className="h-10 gap-1.5 bg-background px-5 font-semibold text-foreground hover:bg-background/90">
                  Set up bookings <ArrowUpRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={() => setIntroDismissed(true)} className="h-10 border-white/25 bg-transparent px-4 text-primary-foreground hover:bg-white/10">
                  Go to Bookings
                </Button>
              </div>
              <p className="mt-3 text-xs text-white/60">Takes about 3 minutes. Nothing goes live until you share your link.</p>
            </div>

            <div className="hidden md:flex md:flex-col md:items-end md:gap-3">
              <div className="w-72 -rotate-2 rounded-2xl bg-background p-4 text-foreground shadow-lg ring-1 ring-black/10">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">Priya Sharma</div>
                    <div className="text-[11.5px] text-muted-foreground">Video &middot; 30 min &middot; Thu 4:00 PM</div>
                  </div>
                  <div className="text-sm font-bold">&#8377;1,500</div>
                </div>
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-border py-1.5 text-center text-xs font-medium text-foreground">Decline</div>
                  <div className="rounded-lg bg-primary py-1.5 text-center text-xs font-semibold text-primary-foreground">Accept</div>
                </div>
              </div>
              <div className="mr-3 inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-[11.5px] font-medium text-foreground shadow-md">
                <Briefcase className="h-3 w-3 text-muted-foreground" />
                Nike wants a collab call
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Get started &middot; 2 steps &middot; 2 is optional
            </span>
            <span className="text-xs font-medium text-muted-foreground">0 of 2 done</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="gap-0 p-3 shadow-none">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-muted text-xs font-semibold text-foreground">1</span>
              <h3 className="mt-3 text-sm font-semibold">Set your hours &amp; prices</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Pick when people can book you and what each call costs, all on one page.
              </p>
              <Button size="sm" onClick={() => navigate({ to: '/availability' })} className="mt-4 w-fit gap-1.5">
                <CalendarCheck className="h-3.5 w-3.5" />Set hours &amp; prices
              </Button>
            </Card>
            <Card className="gap-0 p-3 shadow-none">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-muted text-xs font-semibold text-foreground">2</span>
              <div className="mt-3 flex items-center gap-2">
                <h3 className="text-sm font-semibold">Let AI take brand calls</h3>
                <Badge variant="secondary" className="text-[10.5px] font-medium">Optional</Badge>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
              </p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const next = data.upcoming.find(b => Date.parse(b.scheduledEnd) > now);
  const current = preview && preview.id === next?.id && Date.parse(preview.scheduledEnd) > now ? preview : next;
  const joinBooking = (b: Booking) => joinMut.mutate(b.id === current?.id ? current : b);
  const minutes = current ? Math.ceil((Date.parse(current.scheduledStart) - now) / MINUTE) : Infinity;

  const leadsButton = !current && data.aiLeads.length > 0 && (
    <Button
      variant="outline"
      size="sm"
      aria-haspopup="dialog"
      aria-label={`${data.aiLeads.length} brand ${data.aiLeads.length === 1 ? 'lead' : 'leads'}`}
      onClick={() => setAiOpen(true)}
      className="group h-8 gap-1.5 rounded-full border-indigo-200/80 bg-indigo-50/70 px-3 text-xs font-semibold text-indigo-950 hover:border-indigo-300 hover:bg-indigo-100 hover:text-indigo-950"
    >
      <Sparkles className="size-3.5 text-indigo-600" />
      Brand {data.aiLeads.length === 1 ? 'lead' : 'leads'}
      <span className="min-w-4.5 rounded-full bg-indigo-600 px-1 text-[11px] leading-4.5 text-white tabular-nums">{data.aiLeads.length}</span>
      <ChevronRight className="size-3.5 text-indigo-600 transition-transform group-hover:translate-x-0.5" />
    </Button>
  );

  const renderRequestRow = (b: Booking, showSlotTime: boolean) => {
    const hrs = getHoursUntil(b.expiresAt);
    const isUrgent = hrs > 0 && hrs <= 24;
    return (
      <div key={b.id} className="relative isolate flex flex-col gap-2 p-3 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={() => setSelected(b)} className={`${rowDetails} flex min-w-0 flex-1 items-start gap-3 text-left`}>
          <Avatar className="mt-0.5 size-9 shrink-0">
            <AvatarFallback className="text-xs font-semibold">{getInitials(b.clientName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="truncate text-[14px] font-semibold text-foreground">{b.clientName}</span>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                {b.callType === 'video' ? <Video className="h-3 w-3" /> : <Phone className="h-3 w-3" />}
                {b.durationMin}m
              </span>
              <span className="text-xs font-semibold text-foreground">{formatInr(b.priceInr)}</span>
              {b.repeatCount > 0 && (
                <Badge variant="secondary" className="h-4.5 px-1.5 text-[10.5px] font-medium">Repeat</Badge>
              )}
              {hrs > 0 && (
                <span className={`inline-flex items-center gap-1 text-[11px] font-medium ${isUrgent ? 'text-amber-700' : 'text-muted-foreground'}`}>
                  <Clock className="h-3 w-3" />{hrs}h left
                </span>
              )}
            </div>
            {showSlotTime && (
              <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-medium text-foreground/85">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span>{formatDateRange(b.scheduledStart, b.scheduledEnd)}</span>
              </div>
            )}
            {b.note && (
              <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{b.note}</p>
            )}
          </div>
        </button>

        <div className={`${rowActions} flex shrink-0 items-center justify-end gap-2 pl-12 sm:pl-0`}>
          <Button variant="outline" size="sm" disabled={acceptMut.isPending} onClick={() => setDeclineTarget(b)}>Decline</Button>
          <Button size="sm" disabled={acceptMut.isPending} onClick={() => acceptMut.mutate(b.id)}>
            {acceptMut.isPending && acceptMut.variables === b.id ? 'Saving...' : 'Accept'}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
            <span><strong className="font-semibold text-foreground">{formatInr(data.stats.expectedEarnings)}</strong> expected</span>
            <span>&middot;</span>
            <span><strong className="font-semibold text-foreground">{formatInr(data.stats.completedEarnings)}</strong> completed</span>
            <span>&middot;</span>
            <Link to="/wallet" className="font-medium text-foreground underline-offset-4 hover:underline">View wallet</Link>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate({ to: '/availability' })} className="h-9 gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />Availability & pricing
        </Button>
      </div>

      {!isEmpty && <BookingSummary data={data} />}

      <div className={current ? "dashboard-grid mt-3" : "mt-3"}>
        <div className="min-w-0">
          <Tabs value={activeTab} onValueChange={(v) => setTab(v as BookingsTab)}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TabsList aria-label="Bookings" className="w-full gap-1 rounded-xl border bg-muted p-1 group-data-horizontal/tabs:h-14 min-[440px]:w-fit min-[440px]:group-data-horizontal/tabs:h-10">
                {([
                  { value: 'requests', label: 'Needs you', Icon: Inbox, count: data.pending.length },
                  { value: 'upcoming', label: 'Upcoming', Icon: Calendar, count: data.upcoming.length },
                  { value: 'past', label: 'Past', Icon: History, count: data.past.length },
                ] as const).map(({ value, label, Icon, count }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className="h-full flex-wrap gap-x-1.5 gap-y-0 rounded-lg px-1 text-xs font-semibold hover:bg-background/70 data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground min-[440px]:flex-none min-[440px]:flex-nowrap min-[440px]:px-2 min-[440px]:text-sm xl:px-3"
                  >
                    <Icon aria-hidden="true" />
                    <span className="max-[440px]:order-last max-[440px]:w-full">{label}</span>
                    <span className="min-w-4 rounded-full bg-foreground/10 px-1 text-[11px] leading-4 tabular-nums in-data-[state=active]:bg-white/20">{count}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              {activeTab === 'requests' && data.pending.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:ml-auto sm:mr-1">
                  <Clock className="size-3.5" />
                  <span className="hidden sm:inline">Auto-expires after <strong className="font-semibold text-foreground">48h</strong></span>
                  <span className="sm:hidden">48h expiry</span>
                </span>
              )}
              {(activeTab !== 'upcoming' || data.upcoming.length > 0) && leadsButton}
            </div>

            <TabsContent value="requests" className="mt-1 space-y-2">
              {!groupedPending.length ? (
                <div className="rounded-xl border border-dashed bg-muted/30 px-3 py-4 text-center">
                  <p className="text-sm font-medium">You're all caught up</p>
                  <p className="mt-1 text-xs text-muted-foreground">New 1:1 call requests will show up here for approval.</p>
                  {user && (
                    <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate({ to: '/creators/$username', params: { username: user.username } })}>
                      Share booking page
                    </Button>
                  )}
                </div>
              ) : (
                groupedPending.map((group) =>
                  group.items.length > 1 ? (
                    <Card key={group.key} className="gap-0 overflow-hidden py-0 shadow-none">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-amber-50/70 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                          <Calendar className="h-3.5 w-3.5 text-amber-700" />
                          {formatDateRange(group.scheduledStart, group.scheduledEnd)}
                        </span>
                        <span className="flex flex-wrap items-center gap-2 text-amber-900">
                          <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold">Pick 1 of {group.items.length}</span>
                          <span>The rest are refunded automatically</span>
                        </span>
                      </div>
                      <div className="divide-y">{group.items.map((b) => renderRequestRow(b, false))}</div>
                    </Card>
                  ) : (
                    <Card key={group.key} className="gap-0 overflow-hidden py-0 shadow-none">
                      {renderRequestRow(group.items[0], true)}
                    </Card>
                  )
                )
              )}
            </TabsContent>

            <TabsContent value="upcoming" className="mt-1">
              {!data.upcoming.length ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-muted/30 py-4 text-center">
                  <div aria-hidden="true" className="relative mb-1 grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Calendar className="size-7" strokeWidth={1.75} />
                    <Clock className="absolute -right-0.5 -bottom-0.5 size-5 rounded-full bg-white ring-2 ring-white" />
                  </div>
                  <p className="text-sm font-semibold text-foreground">No upcoming calls scheduled.</p>
                  {leadsButton}
                </div>
              ) : (
                <>
                  <Card className="divide-y gap-0 py-0 shadow-none">
                    {data.upcoming.map((b, idx) => {
                      const badge = getDayBadge(b.scheduledStart);
                      return (
                        <div key={b.id} className="relative isolate flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-muted/50">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border leading-none ${badge.isToday || idx === 0 ? 'border-primary bg-primary text-primary-foreground' : 'bg-muted/40'}`}>
                              <span className="text-[8.5px] font-semibold tracking-wider opacity-80">{badge.top}</span>
                              <span className="mt-1 text-[16px] font-bold">{badge.num}</span>
                            </div>
                            <Avatar size="sm"><AvatarFallback className="text-[11px] font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setSelected(b)}
                                aria-label={`View details for ${b.clientName}`}
                                className={`${rowDetails} block max-w-full truncate text-left text-[13.5px] font-semibold`}
                              >
                                {b.clientName}
                              </button>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                <span>{formatTimeWindow(b.scheduledStart, b.scheduledEnd)}</span>&middot;
                                <span className="inline-flex items-center gap-1">{b.callType === 'video' ? <Video className="h-3 w-3" /> : <Phone className="h-3 w-3" />}{b.durationMin}m</span>&middot;
                                <span className="font-medium text-foreground">{formatInr(b.priceInr)}</span>
                              </div>
                            </div>
                          </div>
                          <div className={`${rowActions} flex shrink-0 items-center gap-2`}>
                            {b.id === current?.id && minutes <= 0 ? (
                              <>
                                <Badge className="gap-1.5 bg-red-50 text-[11px] font-semibold text-red-700 hover:bg-red-50">
                                  <span className="h-1.5 w-1.5 rounded-full bg-red-600" />Live
                                </Badge>
                                <Button size="sm" onClick={() => joinBooking(b)} className="gap-1.5 bg-destructive text-white hover:bg-destructive/90">
                                  <Video className="h-3.5 w-3.5" />Join now
                                </Button>
                              </>
                            ) : b.id === current?.id && minutes <= JOIN_WINDOW / MINUTE ? (
                              <>
                                <Badge className="gap-1.5 bg-emerald-50 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />Starts in {minutes} min
                                </Badge>
                                <Button size="sm" onClick={() => joinBooking(b)} className="gap-1.5">
                                  <Video className="h-3.5 w-3.5" />Join
                                </Button>
                              </>
                            ) : (
                              <>
                                {b.id === next?.id && <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex"><Clock className="h-3 w-3" />{formatCountdown(b.scheduledStart)}</span>}
                                <span aria-hidden="true" className={buttonVariants({ variant: 'outline', size: 'sm' })}>Details</span>
                              </>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem className="whitespace-nowrap" onClick={() => { navigator.clipboard?.writeText(`https://meet.creators.app/${b.id}`); toast.success('Call link copied!'); }}><Copy className="h-3.5 w-3.5" />Copy call link</DropdownMenuItem>
                                <DropdownMenuItem className="whitespace-nowrap" onClick={() => joinBooking(b)}><Video className="h-3.5 w-3.5" />Open call room</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" className="whitespace-nowrap" onClick={() => setCancelTarget(b)}><X className="h-3.5 w-3.5" />Cancel call</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      );
                    })}
                  </Card>
                  <div className="mt-2 flex justify-center">
                    <Button size="sm" onClick={() => setCancelAllOpen(true)} className="bg-destructive text-xs font-semibold text-white hover:bg-destructive/90">
                      Cancel all upcoming calls
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="past" className="mt-1">
              {!data.past.length ? (
                <div className="rounded-xl border border-dashed bg-muted/30 py-4 text-center text-xs text-muted-foreground">
                  No past calls yet.
                </div>
              ) : (
                <Card className="divide-y gap-0 py-0 shadow-none">
                  {data.past.map((b) => (
                    <div key={b.id} className="relative isolate flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-muted/50">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-9 shrink-0"><AvatarFallback className="text-xs font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelected(b)}
                              aria-label={`View details for ${b.clientName}`}
                              className={`${rowDetails} truncate text-left text-[13.5px] font-semibold`}
                            >
                              {b.clientName}
                            </button>
                            <Badge variant="secondary" className={b.status === 'completed' ? 'bg-emerald-50 text-emerald-700 capitalize' : 'capitalize'}>{b.status}</Badge>
                            {b.refunded && <Badge variant="secondary" className="bg-amber-50 text-amber-800">Refunded {formatInr(b.refundAmount)}</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">{formatDateRange(b.scheduledStart, b.scheduledEnd)} &middot; {b.callType === 'video' ? 'Video' : 'Voice'} &middot; {b.durationMin}m</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-sm font-semibold">{formatInr(b.priceInr)}</span>
                        <span aria-hidden="true" className={buttonVariants({ variant: 'outline', size: 'sm' })}>Details</span>
                      </div>
                    </div>
                  ))}
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {current && (
          <div className="order-first space-y-3 lg:order-none lg:sticky lg:top-3 lg:self-start">
            <NextCallCard booking={current} now={now} busy={joinMut.isPending} onJoin={() => joinMut.mutate(current)} />
            {data.aiLeads.length > 0 && (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setAiOpen(true)}
                className="flex w-full items-center gap-2.5 rounded-xl border bg-card px-3 py-2.5 text-left text-xs text-card-foreground transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring sm:px-4"
              >
                <Sparkles className="size-4 shrink-0" strokeWidth={1.5} />
                <span className="min-w-0 flex-1 text-balance break-words leading-snug">
                  Your AI agent spoke with {data.aiLeads.length} {data.aiLeads.length === 1 ? 'brand' : 'brands'} —{' '}
                  {data.aiLeads.slice(0, 2).map(lead => lead.brandName).join(data.aiLeads.length > 2 ? ', ' : ' and ')}
                  {data.aiLeads.length > 2 && ` and ${data.aiLeads.length - 2} more`}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
                  View all <ChevronRight className="size-3.5" strokeWidth={1.5} />
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {selected && <BookingDetailsDrawer booking={selected} busy={acceptMut.isPending} onClose={() => setSelected(null)} onAccept={(b) => acceptMut.mutate(b.id)} onDecline={(b) => { setSelected(null); setDeclineTarget(b); }} onCancel={(b) => setCancelTarget(b)} onJoin={(b) => { setSelected(null); joinBooking(b); }} />}
      {declineTarget && <DeclineModal booking={declineTarget} busy={declineMut.isPending} onClose={() => setDeclineTarget(null)} onConfirm={(values) => declineMut.mutate({ id: declineTarget.id, values })} />}
      {cancelTarget && <ConfirmCancelModal mode="single" booking={cancelTarget} upcomingCount={data.upcoming.length} expectedEarnings={data.stats.expectedEarnings} busy={cancelMut.isPending} onClose={() => setCancelTarget(null)} onConfirm={() => cancelMut.mutate(cancelTarget.id)} />}
      {cancelAllOpen && <ConfirmCancelModal mode="all" upcomingCount={data.upcoming.length} expectedEarnings={data.stats.expectedEarnings} busy={cancelAllMut.isPending} onClose={() => setCancelAllOpen(false)} onConfirm={() => cancelAllMut.mutate()} />}
      {aiOpen && <AiLeadsModal leads={data.aiLeads} onClose={() => setAiOpen(false)} />}
    </div>
  );
}
