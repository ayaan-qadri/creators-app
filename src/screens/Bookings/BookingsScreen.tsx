import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { AlertTriangle, ArrowLeft, Bell, Briefcase, Calendar, CalendarCheck, ChevronRight, Clock, Copy, MoreHorizontal, Phone, Video, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatCountdown, formatDateRange, formatInr, formatTimeWindow, getDayBadge, getHoursUntil, getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { Booking, BookingsData } from '@/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { ActiveCallRoom, CallPreviewMode, DeclineFormValues } from './bookings.utils';
import { BookingDetailsDrawer } from './components/BookingDetailsDrawer';
import { DeclineModal } from './components/DeclineModal';
import { NextCallCard } from './components/NextCallCard';
import { CallRoomModal } from './components/CallRoomModal';
import { AiLeadsModal } from './components/AiLeadsModal';
import { ConfirmCancelModal } from './components/CancelModals';

export function BookingsScreen() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [view, setView] = useState<'active' | 'past'>('active');
  const [introDismissed, setIntroDismissed] = useState(false);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelAllOpen, setCancelAllOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<CallPreviewMode>('normal');
  const [callRoom, setCallRoom] = useState<ActiveCallRoom | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });

  const update = (res: BookingsData, msg: string, kind: 'success' | 'info' = 'success') => {
    qc.setQueryData(['bookings'], res); setSelected(null); setDeclineTarget(null); setCancelTarget(null); setCancelAllOpen(false);
    toast[kind](msg);
  };
  const acceptMut = useMutation({
    mutationFn: (id: string) => apiFetch<BookingsData & { accepted: string; autoRefundedCount: number; autoRefundedNames: string[] }>(`/api/bookings/${id}/accept`, { method: 'POST' }),
    onSuccess: (r) => update(r, r.autoRefundedCount ? `Accepted ${r.accepted} · ${r.autoRefundedNames.join(', ')} refunded automatically` : `Accepted call request from ${r.accepted}`),
    onError: (e) => toast.error(e.message),
  });
  const declineMut = useMutation({
    mutationFn: ({ id, values }: { id: string; values: DeclineFormValues }) => apiFetch<BookingsData & { declined: string; refunded: boolean; refundAmount: number }>(`/api/bookings/${id}/decline`, { method: 'POST', body: JSON.stringify(values) }),
    onSuccess: (r) => update(r, r.refunded ? `Declined ${r.declined} · ${formatInr(r.refundAmount)} refunded` : `Declined request from ${r.declined}`),
    onError: (e) => toast.error(e.message),
  });
  const cancelMut = useMutation({
    mutationFn: (id: string) => apiFetch<BookingsData & { cancelled: string; refundAmount: number }>(`/api/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason: 'Cancelled by creator' }) }),
    onSuccess: (r) => update(r, `Cancelled call with ${r.cancelled} · ${formatInr(r.refundAmount)} refunded`, 'info'),
    onError: (e) => toast.error(e.message),
  });
  const cancelAllMut = useMutation({
    mutationFn: () => apiFetch<BookingsData & { cancelledCount: number; totalRefunded: number }>('/api/bookings/cancel-all', { method: 'POST' }),
    onSuccess: (r) => update(r, `Cancelled ${r.cancelledCount} upcoming calls · ${formatInr(r.totalRefunded)} refunded`, 'info'),
    onError: (e) => toast.error(e.message),
  });
  const joinMut = useMutation({
    mutationFn: (id: string) => apiFetch<ActiveCallRoom>(`/api/bookings/${id}/join`, { method: 'POST' }),
    onSuccess: setCallRoom,
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <div className="mx-auto max-w-265 px-5 py-6 sm:px-6 sm:py-8 lg:px-10"><div className="h-8 w-40 animate-pulse rounded-lg bg-muted" /><div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}</div></div>;

  if (isError || !data) return (
    <div className="mx-auto max-w-265 px-5 py-12 sm:px-6 lg:px-10">
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <p className="text-sm font-semibold text-foreground">Couldn't load bookings</p>
        <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
      </div>
    </div>
  );

  if (!introDismissed && !data.pending.length && !data.upcoming.length && !data.past.length) return (
    <div className="mx-auto max-w-205 px-5 py-12 sm:px-8 sm:py-14">
      <div className="rounded-2xl bg-primary p-8 text-primary-foreground sm:p-10">
        <Badge className="gap-1.5 bg-white/15 text-primary-foreground"><CalendarCheck className="h-3.5 w-3.5" />1:1 Bookings</Badge>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">Get paid for your time with 1:1 calls</h1>
        <p className="mt-3 max-w-lg text-sm text-primary-foreground/80">Set your weekly availability and call rates. Fans and brands request a slot — you approve every request before it lands on your calendar.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button onClick={() => navigate({ to: '/availability' })} className="bg-background text-foreground hover:bg-background/90">Get started</Button>
          <Button variant="outline" onClick={() => setIntroDismissed(true)} className="border-white/25 bg-transparent text-primary-foreground hover:bg-white/10">Go to Bookings</Button>
        </div>
      </div>
    </div>
  );

  const next = data.nextCall;
  return (
    <div className="mx-auto max-w-265 px-5 py-5 lg:px-10 lg:py-6">
      {next && previewMode !== 'normal' && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15"><Bell className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-semibold">{previewMode === 'live' ? `Your call with ${next.clientName} has started` : `Upcoming call with ${next.clientName} in 10 minutes`}</p>
              <p className="text-xs text-primary-foreground/80">{next.callType === 'video' ? 'Video' : 'Voice'} · {next.durationMin} min · {next.clientHandle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={() => joinMut.mutate(next.id)} className="bg-background text-foreground hover:bg-background/90">Join now</Button>
            <Button size="icon-sm" variant="ghost" aria-label="Dismiss banner" onClick={() => setPreviewMode('normal')} className="text-primary-foreground/80 hover:bg-white/10 hover:text-primary-foreground"><X className="h-4 w-4" /></Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {view === 'past' && <button onClick={() => setView('active')} className="mb-1.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Back to Bookings</button>}
          <h1 className="text-2xl font-bold tracking-tight">{view === 'past' ? 'Past calls' : 'Bookings'}</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{view === 'past' ? 'Review completed, declined, and refunded call requests.' : 'Manage 1:1 call requests from fans and brands, and your upcoming calls.'}</p>
        </div>
        <Button variant="outline" onClick={() => navigate({ to: '/availability' })} className="gap-2"><Calendar className="h-4 w-4 text-muted-foreground" />Manage availability & pricing</Button>
      </div>

      {view === 'active' && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Needs response', String(data.stats.pendingCount), 'Pending requests'],
            ['Upcoming calls', String(data.stats.upcomingCount), 'Confirmed on calendar'],
            ['Expected earnings', formatInr(data.stats.expectedEarnings), 'From upcoming calls'],
            ['Completed payouts', formatInr(data.stats.completedEarnings), 'Released to wallet'],
          ].map(([label, value, sub]) => (
            <Card key={label} className="gap-0 px-4 py-2.5 shadow-none">
              <div className="text-[11px] font-medium text-muted-foreground">{label}</div>
              <div className="mt-0.5 text-[19px] font-bold tracking-tight">{value}</div>
              <div className="text-[11px] text-muted-foreground">{sub}</div>
            </Card>
          ))}
        </div>
      )}

      {view === 'past' ? (
        <div className="mt-7 space-y-2.5">
          {!data.past.length ? <div className="rounded-xl border border-dashed bg-muted/40 py-12 text-center text-sm text-muted-foreground">No past calls yet.</div> : data.past.map((b) => (
            <Card key={b.id} className="flex-row flex-wrap items-center justify-between gap-4 px-4 py-3.5 shadow-none">
              <div className="flex min-w-0 items-center gap-3.5">
                <Avatar className="size-9 shrink-0"><AvatarFallback className="text-xs font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold">{b.clientName}</span>
                    <Badge variant="secondary" className={b.status === 'completed' ? 'bg-emerald-50 text-emerald-700 capitalize' : 'capitalize'}>{b.status}</Badge>
                    {b.refunded && <Badge variant="secondary" className="bg-amber-50 text-amber-700">Refunded {formatInr(b.refundAmount)}</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{formatDateRange(b.scheduledStart, b.scheduledEnd)} · {b.callType === 'video' ? 'Video' : 'Voice'} · {b.durationMin} min</p>
                  {b.declineReason && <p className="mt-0.5 text-[11px] text-muted-foreground">Reason: {b.declineReason}</p>}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3"><span className="text-sm font-semibold">{formatInr(b.priceInr)}</span><Button variant="outline" size="sm" onClick={() => setSelected(b)}>Details</Button></div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0 space-y-6">
            <section>
              <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Needs your response</h2>
                    <Badge variant="secondary" className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px]">{data.pending.length}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">Unanswered requests expire after 48h, or 2h before the call.</p>
                </div>
                <Button variant="ghost" size="xs" onClick={() => setView('past')} className="gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground">Past calls ({data.past.length})<ChevronRight className="h-3.5 w-3.5" /></Button>
              </div>
              {!data.pending.length ? (
                <div className="rounded-xl border border-dashed bg-muted/40 px-5 py-8 text-center">
                  <p className="text-sm font-medium">You're all caught up</p>
                  <p className="mt-1 text-xs text-muted-foreground">Share your booking page to receive new 1:1 call requests.</p>
                  {user && <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate({ to: '/creators/$username', params: { username: user.username } })}>Open booking page</Button>}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {data.pending.map((b) => {
                    const hrs = getHoursUntil(b.expiresAt);
                    return (
                      <Card key={b.id} className="gap-0 p-3.5 shadow-none transition-colors hover:border-foreground/25">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <Avatar className="size-9"><AvatarFallback className="text-xs font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-[14px] font-semibold">{b.clientName}</span>
                                <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground">{b.callType === 'video' ? <Video className="h-3 w-3" /> : <Phone className="h-3 w-3" />}{b.callType === 'video' ? 'Video' : 'Voice'} · {b.durationMin} min</span>
                              </div>
                              <p className="mt-0.5 text-[12px] text-muted-foreground">{b.clientHandle} · {b.repeatCount > 0 ? `Booked ${b.repeatCount} call${b.repeatCount > 1 ? 's' : ''} before` : 'First-time booking'}</p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <div className="text-[14px] font-bold">{formatInr(b.priceInr)}</div>
                            {hrs > 0 && <Badge variant="secondary" className="mt-1 gap-1 bg-amber-50 text-[10.5px] font-semibold text-amber-700"><Clock className="h-2.5 w-2.5" />Respond in {hrs}h</Badge>}
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-[12.5px] text-foreground/85"><Calendar className="h-3.5 w-3.5 text-muted-foreground" /><span className="font-medium">{formatDateRange(b.scheduledStart, b.scheduledEnd)}</span></div>
                        {b.conflictCount > 0 && <div className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-muted-foreground"><AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500" /><span>{b.conflictCount} other request{b.conflictCount > 1 ? 's' : ''} for this time — the first one you accept gets the slot</span></div>}
                        <div className="mt-2.5 flex items-center justify-between border-t pt-2.5">
                          <button onClick={() => setSelected(b)} className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground hover:text-foreground">View details<ChevronRight className="h-3.5 w-3.5" /></button>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" disabled={acceptMut.isPending} onClick={() => setDeclineTarget(b)}>Decline</Button>
                            <Button size="sm" disabled={acceptMut.isPending} onClick={() => acceptMut.mutate(b.id)}>{acceptMut.isPending && acceptMut.variables === b.id ? 'Saving…' : 'Accept'}</Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Upcoming</h2>
                <Badge variant="secondary" className="h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px]">{data.upcoming.length}</Badge>
              </div>
              {!data.upcoming.length ? <div className="rounded-xl border border-dashed bg-muted/40 py-8 text-center text-xs text-muted-foreground">No upcoming calls scheduled.</div> : (
                <Card className="divide-y gap-0 py-0 shadow-none">
                  {data.upcoming.map((b, idx) => {
                    const badge = getDayBadge(b.scheduledStart);
                    return (
                      <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                        <div className="flex items-center gap-3.5">
                          <div className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border leading-none ${badge.isToday || idx === 0 ? 'border-primary bg-primary text-primary-foreground' : 'bg-muted/40'}`}>
                            <span className="text-[8.5px] font-semibold tracking-wider opacity-80">{badge.top}</span><span className="mt-1 text-[16px] font-bold">{badge.num}</span>
                          </div>
                          <Avatar size="sm"><AvatarFallback className="text-[11px] font-semibold">{getInitials(b.clientName)}</AvatarFallback></Avatar>
                          <div>
                            <div className="text-[13.5px] font-semibold">{b.clientName}</div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground">
                              <span>{formatTimeWindow(b.scheduledStart, b.scheduledEnd)}</span>·
                              <span className="inline-flex items-center gap-1">{b.callType === 'video' ? <Video className="h-3 w-3" /> : <Phone className="h-3 w-3" />}{b.callType === 'video' ? 'Video' : 'Voice'}</span>·
                              <span>{b.durationMin} min</span>·<span className="font-medium text-foreground/80">{formatInr(b.priceInr)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {idx === 0 && <span className="mr-1 inline-flex items-center gap-1 text-[11.5px] text-muted-foreground"><Clock className="h-3 w-3" />{formatCountdown(b.scheduledStart)}</span>}
                          <Button variant="outline" size="sm" onClick={() => setSelected(b)}>Details</Button>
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
              )}
              {data.upcoming.length > 0 && (
                <div className="mt-4 flex justify-center">
                  <Button variant="outline" onClick={() => setCancelAllOpen(true)} className="border-destructive/30 px-5 text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">Cancel all upcoming calls</Button>
                </div>
              )}
            </section>
          </div>

          <div className="order-first space-y-4 lg:order-none lg:sticky lg:top-6 lg:self-start">
            {next && <NextCallCard booking={next} previewMode={previewMode} busy={joinMut.isPending} onModeChange={setPreviewMode} onJoin={(b) => joinMut.mutate(b.id)} />}
            {data.aiLeads.length > 0 && (
              <Card onClick={() => setAiOpen(true)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setAiOpen(true))} className="cursor-pointer gap-2 p-4 shadow-none transition-colors hover:border-foreground/25">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span>{data.aiLeads.length} active brand {data.aiLeads.length === 1 ? 'lead' : 'leads'}</span>
                </div>
                <p className="text-[12.5px] leading-snug text-muted-foreground">
                  {(() => {
                    const names = data.aiLeads.map((l) => l.brandName);
                    const list = names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
                    return `Pre-qualified from ${list}.`;
                  })()}
                </p>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-foreground">View leads<ChevronRight className="h-3.5 w-3.5" /></span>
              </Card>
            )}
          </div>
        </div>
      )}

      {selected && <BookingDetailsDrawer booking={selected} busy={acceptMut.isPending} onClose={() => setSelected(null)} onAccept={(b) => acceptMut.mutate(b.id)} onDecline={(b) => { setSelected(null); setDeclineTarget(b); }} onCancel={(b) => setCancelTarget(b)} onJoin={(b) => { setSelected(null); joinMut.mutate(b.id); }} />}
      {declineTarget && <DeclineModal booking={declineTarget} busy={declineMut.isPending} onClose={() => setDeclineTarget(null)} onConfirm={(values) => declineMut.mutate({ id: declineTarget.id, values })} />}
      {cancelTarget && <ConfirmCancelModal mode="single" booking={cancelTarget} upcomingCount={data.upcoming.length} expectedEarnings={data.stats.expectedEarnings} busy={cancelMut.isPending} onClose={() => setCancelTarget(null)} onConfirm={() => cancelMut.mutate(cancelTarget.id)} />}
      {cancelAllOpen && <ConfirmCancelModal mode="all" upcomingCount={data.upcoming.length} expectedEarnings={data.stats.expectedEarnings} busy={cancelAllMut.isPending} onClose={() => setCancelAllOpen(false)} onConfirm={() => cancelAllMut.mutate()} />}
      {aiOpen && <AiLeadsModal leads={data.aiLeads} onClose={() => setAiOpen(false)} />}
      {callRoom && <CallRoomModal room={callRoom} onLeave={() => { setCallRoom(null); toast.info('Call ended'); }} />}
    </div>
  );
}
