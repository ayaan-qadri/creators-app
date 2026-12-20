import { websiteFontFamily } from '@/lib/websiteFont';
import { accentStyle } from '@/lib/websiteAccent';
import { DemoPanel } from '@/components/DemoPanel';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, CalendarOff, CheckCircle2, Copy, Phone, Video } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { formatInr, getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PUBLIC_THEME_MAP, publicBookingSchema, type PublicBookingFormValues, type PublicCreatorPayload } from './publicWebsite.utils';

export function PublicWebsiteScreen() {
  const { username } = useParams({ from: '/creators/$username' });
  const currentUser = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const defaultDate = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['public-creator', username],
    queryFn: () => apiFetch<PublicCreatorPayload>(`/api/public/${encodeURIComponent(username)}`),
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<PublicBookingFormValues>({
    resolver: zodResolver(publicBookingSchema),
    defaultValues: { callType: 'video', clientName: '', clientHandle: '', date: defaultDate, time: '16:00', note: '' },
  });
  const callType = watch('callType');

  // Keep selected callType aligned with the creator's currently enabled call formats
  useEffect(() => {
    if (!data) return;
    const { videoEnabled, voiceEnabled } = data.availability;
    if (callType === 'video' && !videoEnabled && voiceEnabled) setValue('callType', 'voice');
    else if (callType === 'voice' && !voiceEnabled && videoEnabled) setValue('callType', 'video');
  }, [data, callType, setValue]);

  const bookMutation = useMutation({
    mutationFn: (v: PublicBookingFormValues) =>
      apiFetch<{ message: string }>(`/api/public/${encodeURIComponent(username)}/book`, {
        method: 'POST',
        body: JSON.stringify({
          clientName: v.clientName,
          clientHandle: v.clientHandle,
          callType: v.callType,
          scheduledStart: new Date(`${v.date}T${v.time}:00`).toISOString(),
          note: v.note || '',
        }),
      }),
    onSuccess: (res) => {
      setSubmittedMsg(res.message);
      reset({ callType, clientName: '', clientHandle: '', date: defaultDate, time: '16:00', note: '' });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking request sent!');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) return <div className="flex min-h-dvh items-center justify-center bg-[#fafafa] text-sm text-muted-foreground">Loading creator page...</div>;
  if (error || !data) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-[#fafafa] px-4 text-center">
        <h1 className="text-xl font-bold">Creator page not found</h1>
        <p className="mt-1 text-xs text-muted-foreground">{error?.message || 'Check the link or try again.'}</p>
        <div className="mt-3 flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
          <Button asChild size="sm"><Link to={currentUser ? '/bookings' : '/auth'}>Return to Creators.app</Link></Button>
        </div>
      </div>
    );
  }

  const { creator, availability: av } = data;
  const accent = accentStyle(creator.websiteAccent);
  const theme = PUBLIC_THEME_MAP[creator.websiteTheme] || PUBLIC_THEME_MAP.minimal;
  const callOpts = [
    av.videoEnabled && { id: 'video' as const, Icon: Video, label: 'Video Call \u00b7 30 min', price: av.videoPrice30 },
    av.voiceEnabled && { id: 'voice' as const, Icon: Phone, label: 'Voice Call \u00b7 15 min', price: av.voicePrice15 },
  ].filter(Boolean) as { id: 'video' | 'voice'; Icon: typeof Video; label: string; price: number }[];
  const activeOpt = callOpts.find((o) => o.id === callType) || callOpts[0];

  return (
    <div style={{ fontFamily: websiteFontFamily(creator.websiteFont) }} className={`flex min-h-dvh flex-col items-center justify-center px-3 py-2 transition sm:py-3 ${theme.page}`}>
      <div className="w-full max-w-2xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {currentUser ? (
            <Link to="/bookings" className="inline-flex items-center gap-1.5 text-xs font-medium opacity-80 hover:opacity-100"><ArrowLeft className="h-3.5 w-3.5" />Back to dashboard</Link>
          ) : (
            <Link to="/auth" className="text-xs font-semibold opacity-80 hover:opacity-100">Creators.app</Link>
          )}
          {currentUser?.profileCompleted && <DemoPanel />}
          <Button variant="transparentOutline" size="sm" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Public booking link copied!'); }} className="gap-1.5 text-xs opacity-80 hover:opacity-100">
            <Copy className="h-3 w-3" />creators.app/{creator.username}
          </Button>
        </div>

        <div className={`rounded-2xl border p-3 shadow-sm sm:p-4 ${theme.card}`}>
          <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:items-center sm:gap-4 sm:text-left">
            <Avatar className="size-14 shrink-0">
              {creator.avatarUrl && <AvatarImage src={creator.avatarUrl} alt={creator.fullName} />}
              <AvatarFallback className="text-base font-semibold">{getInitials(creator.fullName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-center gap-x-2 sm:justify-start">
                <h1 className="text-xl font-bold tracking-tight">{creator.fullName}</h1>
                <span className="text-xs opacity-75">@{creator.username}</span>
              </div>
              {creator.bio && <p className="mt-1 text-[13px] leading-snug opacity-80">{creator.bio}</p>}
            </div>
          </div>

          {!callOpts.length ? (
            <div className="mt-3 rounded-xl border border-current/15 bg-current/5 p-3 text-center">
              <CalendarOff className="mx-auto h-6 w-6 opacity-75" />
              <h2 className="mt-2.5 text-base font-semibold">Bookings are currently paused</h2>
              <p className="mt-1 text-xs opacity-80">{creator.firstName || creator.username} isn't accepting 1:1 calls right now. Check back soon.</p>
            </div>
          ) : submittedMsg ? (
            <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-500" />
              <h2 className="mt-2.5 text-base font-semibold">Request sent!</h2>
              <p className="mt-1 text-xs opacity-80">{submittedMsg}</p>
              <Button onClick={() => setSubmittedMsg(null)} style={accent} className={`mt-3 ${theme.accent}`}>Book another call</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit((v) => bookMutation.mutate(v))} className="mt-3 space-y-2 border-t border-current/10 pt-3 sm:space-y-2.5">
              <div className={`grid gap-2.5 ${callOpts.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                {callOpts.map(({ id, Icon, label, price: p }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setValue('callType', id)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${activeOpt?.id === id ? 'border-current bg-current/5' : 'border-current/20 opacity-80 hover:opacity-100'}`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate text-xs font-semibold">{label}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold">{formatInr(p)}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="pub-client-name" className="text-[11px] opacity-75">Your Name</Label>
                  <Input id="pub-client-name" {...register('clientName')} placeholder="Karan Mehta" className={`h-9 border-current/20 bg-transparent ${theme.input}`} />
                  {errors.clientName && <p className="text-[11px] text-red-500">{errors.clientName.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pub-client-handle" className="text-[11px] opacity-75">Handle / Email</Label>
                  <Input id="pub-client-handle" {...register('clientHandle')} placeholder="@karan.studio" className={`h-9 border-current/20 bg-transparent ${theme.input}`} />
                  {errors.clientHandle && <p className="text-[11px] text-red-500">{errors.clientHandle.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="pub-date" className="text-[11px] opacity-75">Preferred Date</Label>
                  <Input id="pub-date" type="date" min={today} {...register('date')} className={`h-9 border-current/20 bg-transparent text-xs ${theme.input}`} />
                  {errors.date && <p className="text-[11px] text-red-500">{errors.date.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pub-time" className="text-[11px] opacity-75">Preferred Time</Label>
                  <Input id="pub-time" type="time" {...register('time')} className={`h-9 border-current/20 bg-transparent text-xs ${theme.input}`} />
                  {errors.time && <p className="text-[11px] text-red-500">{errors.time.message}</p>}
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="pub-note" className="text-[11px] opacity-75">What would you like to discuss?</Label>
                <Textarea id="pub-note" rows={2} {...register('note')} placeholder="Share context so the creator can prepare..." className={`min-h-14 border-current/20 bg-transparent py-2 text-sm ${theme.input}`} />
              </div>
              <Button type="submit" disabled={bookMutation.isPending} style={accent} className={`h-10 w-full gap-2 font-semibold ${theme.accent}`}>
                <Calendar className="h-4 w-4" />
                {bookMutation.isPending ? 'Sending request...' : `Request ${activeOpt?.id === 'video' ? 'Video' : 'Voice'} Call \u00b7 ${formatInr(activeOpt?.price ?? 0)}`}
              </Button>
              <p className="text-center text-[11px] opacity-75">{av.timezone} &middot; Every request requires creator approval before charging.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
