import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, CheckCircle2, Copy, Phone, Video } from 'lucide-react';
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
  const defaultDate = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);

  const { data, isLoading, error } = useQuery({
    queryKey: ['public-creator', username],
    queryFn: () => apiFetch<PublicCreatorPayload>(`/api/public/${encodeURIComponent(username)}`),
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<PublicBookingFormValues>({
    resolver: zodResolver(publicBookingSchema),
    defaultValues: { callType: 'video', clientName: '', clientHandle: '', date: defaultDate, time: '16:00', note: '' },
  });
  const callType = watch('callType');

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

  if (isLoading) return <div className="flex min-h-screen items-center justify-center bg-[#fafafa] text-sm text-muted-foreground">Loading creator page…</div>;
  if (error || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafafa] px-4 text-center">
        <h1 className="text-xl font-bold">Creator page not found</h1>
        <Link to="/bookings" className="mt-4 text-sm font-medium underline">Return to Creators.app</Link>
      </div>
    );
  }

  const { creator, availability: av } = data;
  const theme = PUBLIC_THEME_MAP[creator.websiteTheme] || PUBLIC_THEME_MAP.minimal;
  const price = callType === 'video' ? av.videoPrice30 : av.voicePrice15;
  const callOpts = [
    av.videoEnabled && { id: 'video' as const, Icon: Video, label: 'Video Call · 30 min', price: av.videoPrice30 },
    av.voiceEnabled && { id: 'voice' as const, Icon: Phone, label: 'Voice Call · 15 min', price: av.voicePrice15 },
  ].filter(Boolean) as { id: 'video' | 'voice'; Icon: typeof Video; label: string; price: number }[];

  return (
    <div className={`min-h-screen px-4 py-10 transition ${theme.page}`}>
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-between">
          {currentUser ? (
            <Link to="/bookings" className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100"><ArrowLeft className="h-3.5 w-3.5" />Back to dashboard</Link>
          ) : (
            <Link to="/auth" className="text-xs font-semibold opacity-60 hover:opacity-100">Creators.app</Link>
          )}
          <Button variant="outline" size="sm" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Public booking link copied!'); }} className="gap-1.5 border-current/20 bg-transparent text-xs opacity-80 hover:opacity-100">
            <Copy className="h-3 w-3" />creators.app/{creator.username}
          </Button>
        </div>

        <div className={`rounded-3xl border p-7 shadow-sm ${theme.card}`}>
          <div className="flex flex-col items-center text-center">
            <Avatar className="size-20">
              {creator.avatarUrl && <AvatarImage src={creator.avatarUrl} alt={creator.fullName} />}
              <AvatarFallback className="text-xl font-semibold">{getInitials(creator.fullName)}</AvatarFallback>
            </Avatar>
            <h1 className="mt-4 text-2xl font-bold tracking-tight">{creator.fullName}</h1>
            <p className="text-xs opacity-60">@{creator.username}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed opacity-80">{creator.bio}</p>
          </div>

          {submittedMsg ? (
            <div className="mt-7 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
              <h2 className="mt-3 text-base font-semibold">Request sent!</h2>
              <p className="mt-1 text-xs opacity-80">{submittedMsg}</p>
              <Button onClick={() => setSubmittedMsg(null)} className={`mt-4 ${theme.accent}`}>Book another call</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit((v) => bookMutation.mutate(v))} className="mt-7 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {callOpts.map(({ id, Icon, label, price: p }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setValue('callType', id)}
                    className={`rounded-xl border p-3.5 text-left transition ${callType === id ? 'border-current bg-current/5' : 'border-current/15 opacity-70 hover:opacity-100'}`}
                  >
                    <Icon className="h-4 w-4" />
                    <div className="mt-2 text-xs font-semibold">{label}</div>
                    <div className="mt-0.5 text-sm font-bold">{formatInr(p)}</div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] opacity-75">Your Name</Label>
                  <Input {...register('clientName')} placeholder="Karan Mehta" className="border-current/20 bg-transparent" />
                  {errors.clientName && <p className="text-[11px] text-red-500">{errors.clientName.message}</p>}
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] opacity-75">Handle / Email</Label>
                  <Input {...register('clientHandle')} placeholder="@karan.studio" className="border-current/20 bg-transparent" />
                  {errors.clientHandle && <p className="text-[11px] text-red-500">{errors.clientHandle.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] opacity-75">Preferred Date</Label>
                  <Input type="date" {...register('date')} className="border-current/20 bg-transparent text-xs" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] opacity-75">Preferred Time</Label>
                  <Input type="time" {...register('time')} className="border-current/20 bg-transparent text-xs" />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] opacity-75">What would you like to discuss?</Label>
                <Textarea rows={2} {...register('note')} placeholder="Share context so the creator can prepare…" className="border-current/20 bg-transparent" />
              </div>
              <Button type="submit" disabled={bookMutation.isPending} className={`h-11 w-full gap-2 font-semibold ${theme.accent}`}>
                <Calendar className="h-4 w-4" />
                {bookMutation.isPending ? 'Sending request…' : `Request ${callType === 'video' ? 'Video' : 'Voice'} Call · ${formatInr(price)}`}
              </Button>
              <p className="text-center text-[11px] opacity-55">{av.timezone} · Every request requires creator approval before charging.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
