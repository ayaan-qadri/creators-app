import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowLeft, Globe } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { AvailabilityData } from '@/types';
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
  const navigate = useNavigate(), qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['availability'], queryFn: () => apiFetch<AvailabilityData>('/api/availability') });
  const [tab, setTab] = useState<'availability' | 'pricing'>('availability');
  const [draft, setDraft] = useState<AvailabilityDraft | null>(null);
  const [savedJson, setSavedJson] = useState('');
  const [pending, setPending] = useState<{ type: 'back' } | { type: 'tab'; target: 'availability' | 'pricing' } | null>(null);

  useEffect(() => { if (data && !draft) { const n = toDraft(data); setDraft(n); setSavedJson(JSON.stringify(n)); } }, [data, draft]);
  const isDirty = useMemo(() => Boolean(draft && JSON.stringify(draft) !== savedJson), [draft, savedJson]);

  const saveMut = useMutation({
    mutationFn: (p: AvailabilityDraft) => apiFetch<AvailabilityData & { message?: string }>('/api/availability', { method: 'PUT', body: JSON.stringify(p) }),
    onSuccess: (r) => { qc.setQueryData(['availability'], r); const n = toDraft(r); setDraft(n); setSavedJson(JSON.stringify(n)); toast.success(r.message || 'Availability saved'); },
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

  if (isLoading || !data || !draft) return <div className="mx-auto max-w-260 px-8 py-10"><div className="h-8 w-44 animate-pulse rounded-lg bg-muted" /><div className="mt-6 h-80 animate-pulse rounded-2xl bg-muted" /></div>;

  const patch = (p: Partial<AvailabilityDraft>) => setDraft((prev) => (prev ? { ...prev, ...p } : prev));
  const runAction = (a: { type: 'back' } | { type: 'tab'; target: 'availability' | 'pricing' }) => (a.type === 'back' ? navigate({ to: '/bookings' }) : setTab(a.target));

  return (
    <div className="mx-auto max-w-265 px-6 py-8 lg:px-10">
      <button onClick={() => (isDirty ? setPending({ type: 'back' }) : navigate({ to: '/bookings' }))} className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Bookings</button>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-[28px] font-bold tracking-tight">Availability</h1><p className="mt-1 text-[13.5px] text-muted-foreground">Set when people can book you, and what your calls cost.</p></div>
        <div className="flex items-center gap-2.5">
          <Select value={draft.timezone} onValueChange={(timezone) => patch({ timezone })}>
            <SelectTrigger className="h-9 gap-2 bg-background text-[12.5px] font-medium"><Globe className="h-3.5 w-3.5 text-muted-foreground" /><SelectValue /></SelectTrigger>
            <SelectContent>{TIMEZONES.map((tz) => <SelectItem key={tz} value={tz} className="text-xs">{tz}</SelectItem>)}</SelectContent>
          </Select>
          <Button disabled={!isDirty || saveMut.isPending} onClick={() => saveMut.mutate(draft)} className="h-9 px-4 font-semibold">{saveMut.isPending ? 'Saving…' : 'Save availability'}</Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(t) => { const n = t as 'availability' | 'pricing'; if (n !== tab) isDirty ? setPending({ type: 'tab', target: n }) : setTab(n); }} className="mt-6">
        <TabsList variant="line"><TabsTrigger value="availability">Availability</TabsTrigger><TabsTrigger value="pricing">Pricing</TabsTrigger></TabsList>
        <TabsContent value="availability" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <WeeklyHoursCard weeklyHours={draft.weeklyHours} onChange={(weeklyHours) => patch({ weeklyHours })} />
            <div className="space-y-4">
              <UnavailableDaysCard items={data.unavailableDays} busy={addMut.isPending} onAdd={async (v) => { await addMut.mutateAsync(v); }} onDelete={(id) => delMut.mutate(id)} />
              <BookingRulesCard breakMinutes={draft.breakMinutes} noticeHours={draft.noticeHours} maxDaysAhead={draft.maxDaysAhead} onChange={patch} onReset={() => patch(data.recommendedRules)} />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="pricing"><PricingTab videoEnabled={draft.videoEnabled} videoPrice30={draft.videoPrice30} voiceEnabled={draft.voiceEnabled} voicePrice15={draft.voicePrice15} onChange={patch} /></TabsContent>
      </Tabs>

      {pending && <UnsavedChangesModal currentTab={tab} saving={saveMut.isPending} onDiscard={() => { setDraft(JSON.parse(savedJson)); const a = pending; setPending(null); runAction(a); }} onSaveAndContinue={async () => { const a = pending; await saveMut.mutateAsync(draft); setPending(null); runAction(a); }} />}
    </div>
  );
}
