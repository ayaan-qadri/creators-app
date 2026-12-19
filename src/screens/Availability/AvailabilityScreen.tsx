import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowLeft, ArrowUpRight, Calendar, Copy, Globe, Tag } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { AvailabilityData, BookingsData } from '@/types';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TIMEZONES, type AvailabilityDraft, type UnavailableDayFormValues } from './availability.utils';
import { WeeklyHoursCard } from './components/WeeklyHoursCard';
import { UnavailableDaysCard } from './components/UnavailableDaysCard';
import { BookingRulesCard } from './components/BookingRulesCard';
import { PricingTab } from './components/PricingTab';
import { UnsavedChangesModal } from './components/UnsavedChangesModal';

const toDraft = (d: AvailabilityData): AvailabilityDraft => ({
  timezone: d.timezone, breakMinutes: d.breakMinutes, noticeHours: d.noticeHours, maxDaysAhead: d.maxDaysAhead,
  weeklyHours: structuredClone(d.weeklyHours), videoEnabled: d.videoEnabled, videoPrice30: d.videoPrice30, voiceEnabled: d.voiceEnabled, voicePrice15: d.voicePrice15,
});

export function AvailabilityScreen() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['availability'], queryFn: () => apiFetch<AvailabilityData>('/api/availability') });
  const { data: bookingsData } = useQuery({ queryKey: ['bookings'], queryFn: () => apiFetch<BookingsData>('/api/bookings') });
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability');
  const [draft, setDraft] = useState<AvailabilityDraft | null>(null);
  const [savedJson, setSavedJson] = useState('');
  const [pending, setPending] = useState<{ type: 'back' } | { type: 'tab'; target: 'availability' | 'pricing' } | null>(null);

  useEffect(() => { if (data && !draft) { const n = toDraft(data); setDraft(n); setSavedJson(JSON.stringify(n)); } }, [data, draft]);
  const isDirty = useMemo(() => Boolean(draft && JSON.stringify(draft) !== savedJson), [draft, savedJson]);

  const saveMut = useMutation({
    mutationFn: (p: AvailabilityDraft) => apiFetch<AvailabilityData & { message?: string }>('/api/availability', { method: 'PUT', body: JSON.stringify(p) }),
    onSuccess: (r) => {
      qc.setQueryData(['availability'], r);
      const n = toDraft(r);
      setDraft(n);
      setSavedJson(JSON.stringify(n));
      toast.success(tab === 'pricing' ? 'Pricing saved · Your booked calls stay as they are' : (r.message || 'Availability saved'));
    },
    onError: (e) => toast.error(e.message),
  });
  const addMut = useMutation({
    mutationFn: (v: UnavailableDayFormValues) => apiFetch<AvailabilityData>('/api/availability/unavailable-days', { method: 'POST', body: JSON.stringify(v) }),
    onSuccess: (r) => { qc.setQueryData(['availability'], r); toast.success('Unavailable days added'); },
    onError: (e) => toast.error(e.message),
  });
  const delMut = useMutation({
    mutationFn: (id: string) => apiFetch<AvailabilityData>(`/api/availability/unavailable-days/${id}`, { method: 'DELETE' }),
    onSuccess: (r) => { qc.setQueryData(['availability'], r); toast.info('Unavailable days removed'); },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return <div className="mx-auto max-w-265 px-5 py-5 lg:px-10 lg:py-6"><div className="h-8 w-44 animate-pulse rounded-lg bg-muted" /><div className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" /></div>;

  if (isError || !data) return (
    <div className="mx-auto max-w-265 px-5 py-12 sm:px-6 lg:px-10">
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center">
        <p className="text-sm font-semibold text-foreground">Couldn't load availability</p>
        <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Please check your connection and try again.'}</p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">Retry</Button>
      </div>
    </div>
  );

  if (!draft) return <div className="mx-auto max-w-265 px-5 py-5 lg:px-10 lg:py-6"><div className="h-8 w-44 animate-pulse rounded-lg bg-muted" /><div className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" /></div>;

  const patch = (p: Partial<AvailabilityDraft>) => setDraft((prev) => (prev ? { ...prev, ...p } : prev));
  const runAction = (a: { type: 'back' } | { type: 'tab'; target: 'availability' | 'pricing' }) => (a.type === 'back' ? navigate({ to: '/bookings' }) : setTab(a.target));

  return (
    <div className="mx-auto max-w-265 px-5 py-5 pb-10 lg:px-10 lg:py-5 lg:pb-8">
      <button onClick={() => (isDirty ? setPending({ type: 'back' }) : navigate({ to: '/bookings' }))} className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Bookings</button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Availability & pricing</h1>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={draft.timezone} onValueChange={(timezone) => patch({ timezone })}>
            <SelectTrigger className="h-9 gap-2 bg-background text-[12.5px] font-medium"><Globe className="h-3.5 w-3.5 text-muted-foreground" /><SelectValue /></SelectTrigger>
            <SelectContent>{TIMEZONES.map((tz) => <SelectItem key={tz} value={tz} className="text-xs">{tz}</SelectItem>)}</SelectContent>
          </Select>
          <Button disabled={!isDirty || saveMut.isPending} onClick={() => saveMut.mutate(draft)} className="h-9 px-4 font-semibold">
            {saveMut.isPending ? 'Saving…' : tab === 'pricing' ? 'Save pricing' : 'Save availability'}
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(t) => { const n = t as 'availability' | 'pricing'; if (n !== tab) isDirty ? setPending({ type: 'tab', target: n }) : setTab(n); }} className="mt-3.5">
        <TabsList>
          <TabsTrigger value="availability" className="gap-1.5"><Calendar className="h-3.5 w-3.5" />Availability</TabsTrigger>
          <TabsTrigger value="pricing" className="gap-1.5"><Tag className="h-3.5 w-3.5" />Pricing</TabsTrigger>
        </TabsList>
        <TabsContent value="availability" className="mt-3.5">
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              <WeeklyHoursCard weeklyHours={draft.weeklyHours} onChange={(weeklyHours) => patch({ weeklyHours })} />
              {user && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Globe className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 leading-tight">
                      <div className="text-[10.5px] text-muted-foreground">Your booking page</div>
                      <div className="truncate text-[13px] font-semibold text-foreground">creators.app/{user.username}</div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      className="gap-1 rounded-full"
                      onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/creators/${user.username}`); toast.success('Booking page link copied!'); }}
                    >
                      <Copy className="h-3 w-3" />Copy
                    </Button>
                    <Button asChild size="xs" className="gap-1 rounded-full">
                      <Link to="/creators/$username" params={{ username: user.username }}>
                        <ArrowUpRight className="h-3 w-3" />Open
                      </Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
            <div className="space-y-3">
              <UnavailableDaysCard
                items={data.unavailableDays}
                upcomingBookings={bookingsData?.upcoming ?? []}
                busy={addMut.isPending}
                onAdd={async (v) => { await addMut.mutateAsync(v); }}
                onDelete={(id) => delMut.mutate(id)}
              />
              <BookingRulesCard breakMinutes={draft.breakMinutes} noticeHours={draft.noticeHours} maxDaysAhead={draft.maxDaysAhead} onChange={patch} onReset={() => patch(data.recommendedRules)} />
              <div className="rounded-xl border border-border bg-card p-3.5">
                <h3 className="text-[14px] font-semibold">Barter collaborations</h3>
                <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  <span>Available to you — under 10,000 Instagram followers</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-muted-foreground">
                  AI never takes a barter call, even if your AI agent is on. You'll handle those yourself.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="pricing" className="mt-3.5">
          <PricingTab videoEnabled={draft.videoEnabled} videoPrice30={draft.videoPrice30} voiceEnabled={draft.voiceEnabled} voicePrice15={draft.voicePrice15} onChange={patch} />
        </TabsContent>
      </Tabs>

      {pending && (
        <UnsavedChangesModal
          currentTab={tab}
          saving={saveMut.isPending}
          onCancel={() => setPending(null)}
          onDiscard={() => { setDraft(JSON.parse(savedJson)); const a = pending; setPending(null); runAction(a); }}
          onSaveAndContinue={async () => { try { const a = pending; await saveMut.mutateAsync(draft); setPending(null); runAction(a); } catch { /* toast handled by mutation */ } }}
        />
      )}
    </div>
  );
}
