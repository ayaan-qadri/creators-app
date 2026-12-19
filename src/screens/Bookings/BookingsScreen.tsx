import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowUpRight, Briefcase, Calendar, CalendarCheck, ChevronRight, Clock, Copy, MoreHorizontal, Phone, Video, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatCountdown, formatDateRange, formatInr, formatTimeWindow, getDayBadge, getHoursUntil, getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallAlertStore } from '@/store/useCallAlertStore';
import type { Booking, BookingsData } from '@/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ActiveCallRoom, CallPreviewMode, DeclineFormValues } from './bookings.utils';
import { BookingDetailsDrawer } from './components/BookingDetailsDrawer';
import { DeclineModal } from './components/DeclineModal';
import { NextCallCard } from './components/NextCallCard';
import { CallRoomModal } from './components/CallRoomModal';
import { AiLeadsModal } from './components/AiLeadsModal';
import { ConfirmCancelModal } from './components/CancelModals';

type BookingsTab = 'requests' | 'upcoming' | 'past';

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
  const { previewMode, setPreviewMode } = useCallAlertStore();
  const [callRoom, setCallRoom] = useState<ActiveCallRoom | null>(null);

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
      toast.success(`Request declined \u00b7 ${r.declined} is refunded ${formatInr(r.refundAmount)}`, {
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
  const joinMut = useMutation({
    mutationFn: (id: string) => apiFetch<ActiveCallRoom>(`/api/bookings/${id}/join`, { method: 'POST' }),
    onSuccess: setCallRoom,
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-265 px-5 py-5 lg:px-10 lg:py-6">
        <div className="h-7 w-36 animate-pulse rounded-lg bg-muted" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted" />
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
          <div className="h-56 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-265 px-5 py-12 sm:px-6 lg:px-10">
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <p className="text-sm font-semibold text-foreground">Couldn't load bookings</p>
          <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
        </div>
      </div>
    );
  }

  if (!introDismissed && !data.pending.length && !data.upcoming.length && !data.past.length) {
    return (
      <div className="mx-auto max-w-265 px-5 py-5 lg:px-10 lg:py-6">
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Get booked for 1:1 calls by fans and brands.</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-primary p-7 text-primary-foreground sm:p-10">
          <div className="pointer-events-none absolute -right-16 top-1/2 hidden h-72 w-72 -translate-y-1/2 rounded-full border border-white/10 md:block" />
          <div className="pointer-events-none absolute -right-4 top-1/2 hidden h-52 w-52 -translate-y-1/2 rounded-full border border-white/10 md:block" />

          <div className="relative grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65">Bookings &middot; 1:1 Calls</div>
              <h2 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Get paid for your time, and let brands come to you
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
                Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices, and approve every request.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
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

        <div className="mt-7">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Get started &middot; 2 steps &middot; 2 is optional
            </span>
            <span className="text-xs font-medium text-muted-foreground">0 of 2 done</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="gap-0 p-5 shadow-none">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-muted text-xs font-semibold text-foreground">1</span>
              <h3 className="mt-3 text-sm font-semibold">Set your hours &amp; prices</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Pick when people can book you and what each call costs, all on one page.
              </p>
              <Button size="sm" onClick={() => navigate({ to: '/availability' })} className="mt-4 w-fit gap-1.5">
                <CalendarCheck className="h-3.5 w-3.5" />Set hours &amp; prices
              </Button>
            </Card>
            <Card className="gap-0 p-5 shadow-none">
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

  const next = data.nextCall;

  const renderRequestRow = (b: Booking, showSlotTime: boolean) => {
    const hrs = getHoursUntil(b.expiresAt);
    const isUrgent = hrs > 0 && hrs <= 24;
    return (
      <div key={b.id} className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={() => setSelected(b)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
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

        <div className="flex shrink-0 items-center justify-end gap-2 pl-12 sm:pl-0">
          <Button variant="outline" size="sm" disabled={acceptMut.isPending} onClick={() => setDeclineTarget(b)}>Decline</Button>
          <Button size="sm" disabled={acceptMut.isPending} onClick={() => acceptMut.mutate(b.id)}>
            {acceptMut.isPending && acceptMut.variables === b.id ? 'Saving...' : 'Accept'}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-265 px-5 py-5 lg:px-10 lg:py-6">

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

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_296px]">
        <div className="min-w-0">
          <Tabs value={activeTab} onValueChange={(v) => setTab(v as BookingsTab)}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border">
              <TabsList variant="line" className="-mb-px">
                <TabsTrigger value="requests" className="gap-1.5">
                  Requests
                  {data.pending.length > 0 && (
                    <Badge className="h-4.5 min-w-4.5 justify-center rounded-full px-1.5 text-[10.5px]">{data.pending.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="gap-1.5">
                  Upcoming
                  <span className="text-xs text-muted-foreground">{data.upcoming.length}</span>
                </TabsTrigger>
                <TabsTrigger value="past" className="gap-1.5">
                  Past
                  <span className="text-xs text-muted-foreground">{data.past.length}</span>
                </TabsTrigger>
              </TabsList>
              {activeTab === 'requests' && data.pending.length > 0 && (
                <span className="hidden pb-2 text-[11.5px] text-muted-foreground sm:inline">Auto-expires after 48h</span>
              )}
            </div>

            <TabsContent value="requests" className="mt-4 space-y-3">
              {!groupedPending.length ? (
                <div className="rounded-xl border border-dashed bg-muted/30 px-5 py-10 text-center">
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
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-amber-50/70 px-4 py-2.5 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                          <Calendar className="h-3.5 w-3.5 text-amber-700" />
                          {formatDateRange(group.scheduledStart, group.scheduledEnd)}
                        </span>
                        <span className="font-medium text-amber-800">
                          Pick 1 of {group.items.length}. Others refund automatically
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

            <TabsContent value="upcoming" className="mt-4">
              {!data.upcoming.length ? (
                <div className="rounded-xl border border-dashed bg-muted/30 py-10 text-center text-xs text-muted-foreground">
                  No upcoming calls scheduled.
                </div>
              ) : (
                <>
                  <Card className="divide-y gap-0 py-0 shadow-none">
                    {data.upcoming.map((b, idx) => {
                      const badge = getDayBadge(b.scheduledStart);
                      return (
                        <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border leading-none ${badge.isToday || idx === 0 ? 'border-primary bg-primary text-primary-foreground' : 'bg-muted/40'}`}>
                              <span className="text-[8.5px] font-semibold tracking-wider opacity-80">{badge.top}</span>
                              <span className="mt-1 text-[16px] font-bold">{badge.num}</span>
                            </div>
                            <Avatar size="sm"><AvatarFallback className="text-[11px] font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                            <div className="min-w-0">
                              <div className="truncate text-[13.5px] font-semibold">{b.clientName}</div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                <span>{formatTimeWindow(b.scheduledStart, b.scheduledEnd)}</span>&middot;
                                <span className="inline-flex items-center gap-1">{b.callType === 'video' ? <Video className="h-3 w-3" /> : <Phone className="h-3 w-3" />}{b.durationMin}m</span>&middot;
                                <span className="font-medium text-foreground">{formatInr(b.priceInr)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {idx === 0 && previewMode === 'live' ? (
                              <>
                                <Badge className="gap-1.5 bg-red-50 text-[11px] font-semibold text-red-700 hover:bg-red-50">
                                  <span className="h-1.5 w-1.5 rounded-full bg-red-600" />Live
                                </Badge>
                                <Button size="sm" onClick={() => joinMut.mutate(b.id)} className="gap-1.5 bg-destructive text-white hover:bg-destructive/90">
                                  <Video className="h-3.5 w-3.5" />Join now
                                </Button>
                              </>
                            ) : idx === 0 && previewMode === 'soon' ? (
                              <>
                                <Badge className="gap-1.5 bg-emerald-50 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />Starts in 8 min
                                </Badge>
                                <Button size="sm" onClick={() => joinMut.mutate(b.id)} className="gap-1.5">
                                  <Video className="h-3.5 w-3.5" />Join
                                </Button>
                              </>
                            ) : (
                              <>
                                {idx === 0 && <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex"><Clock className="h-3 w-3" />{formatCountdown(b.scheduledStart)}</span>}
                                <Button variant="outline" size="sm" onClick={() => setSelected(b)}>Details</Button>
                              </>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuItem className="whitespace-nowrap" onClick={() => { navigator.clipboard?.writeText(`https://meet.creators.app/${b.id}`); toast.success('Call link copied!'); }}><Copy className="h-3.5 w-3.5" />Copy call link</DropdownMenuItem>
                                <DropdownMenuItem className="whitespace-nowrap" onClick={() => joinMut.mutate(b.id)}><Video className="h-3.5 w-3.5" />Open call room</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem variant="destructive" className="whitespace-nowrap" onClick={() => setCancelTarget(b)}><X className="h-3.5 w-3.5" />Cancel call</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      );
                    })}
                  </Card>
                  <div className="mt-3 flex justify-end">
                    <Button variant="ghost" size="xs" onClick={() => setCancelAllOpen(true)} className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive">
                      Cancel all upcoming calls
                    </Button>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="past" className="mt-4">
              {!data.past.length ? (
                <div className="rounded-xl border border-dashed bg-muted/30 py-10 text-center text-xs text-muted-foreground">
                  No past calls yet.
                </div>
              ) : (
                <Card className="divide-y gap-0 py-0 shadow-none">
                  {data.past.map((b) => (
                    <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Avatar className="size-9 shrink-0"><AvatarFallback className="text-xs font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-[13.5px] font-semibold">{b.clientName}</span>
                            <Badge variant="secondary" className={b.status === 'completed' ? 'bg-emerald-50 text-emerald-700 capitalize' : 'capitalize'}>{b.status}</Badge>
                            {b.refunded && <Badge variant="secondary" className="bg-amber-50 text-amber-800">Refunded {formatInr(b.refundAmount)}</Badge>}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">{formatDateRange(b.scheduledStart, b.scheduledEnd)} &middot; {b.callType === 'video' ? 'Video' : 'Voice'} &middot; {b.durationMin}m</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-sm font-semibold">{formatInr(b.priceInr)}</span>
                        <Button variant="outline" size="sm" onClick={() => setSelected(b)}>Details</Button>
                      </div>
                    </div>
                  ))}
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="order-first space-y-3 lg:order-none lg:sticky lg:top-6 lg:self-start">
          {next && <NextCallCard booking={next} previewMode={previewMode} busy={joinMut.isPending} onModeChange={setPreviewMode} onJoin={(b) => joinMut.mutate(b.id)} />}
          {data.aiLeads.length > 0 && (
            <Card onClick={() => setAiOpen(true)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setAiOpen(true))} className="cursor-pointer gap-1.5 p-4 shadow-none transition-colors hover:border-foreground/25">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  {data.aiLeads.length} active brand {data.aiLeads.length === 1 ? 'lead' : 'leads'}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">
                {(() => {
                  const names = data.aiLeads.map((l) => l.brandName);
                  return names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
                })()}
              </p>
            </Card>
          )}
        </div>
      </div>

      {selected && <BookingDetailsDrawer booking={selected} busy={acceptMut.isPending} onClose={() => setSelected(null)} onAccept={(b) => acceptMut.mutate(b.id)} onDecline={(b) => { setSelected(null); setDeclineTarget(b); }} onCancel={(b) => setCancelTarget(b)} onJoin={(b) => { setSelected(null); joinMut.mutate(b.id); }} />}
      {declineTarget && <DeclineModal booking={declineTarget} busy={declineMut.isPending} onClose={() => setDeclineTarget(null)} onConfirm={(values) => declineMut.mutate({ id: declineTarget.id, values })} />}
      {cancelTarget && <ConfirmCancelModal mode="single" booking={cancelTarget} upcomingCount={data.upcoming.length} expectedEarnings={data.stats.expectedEarnings} busy={cancelMut.isPending} onClose={() => setCancelTarget(null)} onConfirm={() => cancelMut.mutate(cancelTarget.id)} />}
      {cancelAllOpen && <ConfirmCancelModal mode="all" upcomingCount={data.upcoming.length} expectedEarnings={data.stats.expectedEarnings} busy={cancelAllMut.isPending} onClose={() => setCancelAllOpen(false)} onConfirm={() => cancelAllMut.mutate()} />}
      {aiOpen && <AiLeadsModal leads={data.aiLeads} onClose={() => setAiOpen(false)} />}
      {callRoom && <CallRoomModal room={callRoom} onLeave={() => { setCallRoom(null); toast.info('Call ended'); }} />}
    </div>
  );
}
