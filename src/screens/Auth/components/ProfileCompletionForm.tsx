import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertCircle, Camera, Check } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBox, profileSchema } from '../auth.utils';
import { CropPhotoModal } from './CropPhotoModal';

export function ProfileCompletionForm({ onSaved }: { onSaved: (u: User) => void }) {
  const { user, setUser } = useAuthStore();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user?.firstName || '', lastName: user?.lastName || '', username: user?.username || '' },
  });
  const [first, last, raw] = [watch('firstName'), watch('lastName'), (watch('username') || '').trim().toLowerCase()];
  const [debounced, setDebounced] = useState(raw);
  useEffect(() => { const t = window.setTimeout(() => setDebounced(raw), 300); return () => window.clearTimeout(t); }, [raw]);

  const checkQ = useQuery({
    queryKey: ['check-username', debounced],
    queryFn: () => apiFetch<{ available: boolean; error: string | null }>(`/api/profile/check-username?username=${encodeURIComponent(debounced)}`),
    enabled: debounced.length >= 3,
  });
  const saveMut = useMutation({
    mutationFn: (v: { firstName: string; lastName: string; username: string }) => apiFetch<{ user: User }>('/api/profile', { method: 'PUT', body: JSON.stringify({ ...v, profileCompleted: true }) }),
    onSuccess: (r) => { setUser(r.user); onSaved(r.user); },
  });

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadErr(null); const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) return setUploadErr('Invalid file type. Upload a JPG, PNG, or WebP.');
    if (f.size > 5 * 1024 * 1024) return setUploadErr('File is too large. Max 5 MB.');
    const fr = new FileReader(); fr.onload = () => setCropSrc(String(fr.result)); fr.readAsDataURL(f);
  };

  const taken = Boolean(checkQ.data && !checkQ.data.available);
  return (
    <>
      <form onSubmit={handleSubmit((v) => !taken && saveMut.mutate(v))} className="space-y-4">
        <div className="text-center"><h2 className="text-[20px] font-semibold">Complete your profile</h2><p className="mt-1 text-xs text-muted-foreground">This is how fans will see you.</p></div>
        <div className="flex flex-col items-center">
          <button type="button" onClick={() => fileRef.current?.click()} className="group relative rounded-full" title="Upload profile photo" aria-label="Upload profile photo">
            <Avatar className="size-20">
              {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
              <AvatarFallback className="text-xl font-semibold">{getInitials(`${first} ${last}`.trim() || raw || 'C')}</AvatarFallback>
            </Avatar>
            <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground transition-colors group-hover:bg-primary/90"><Camera className="h-3.5 w-3.5" /></span>
          </button>
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile} className="hidden" />
          {uploadErr && <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-destructive"><AlertCircle className="h-3 w-3" />{uploadErr}</p>}
        </div>
        <ErrorBox message={saveMut.error?.message || errors.firstName?.message || errors.lastName?.message || errors.username?.message} />
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label htmlFor="profile-first-name" className="text-xs">First Name</Label><Input id="profile-first-name" placeholder="Aanya" className="h-10" {...register('firstName')} /></div>
          <div className="space-y-1"><Label htmlFor="profile-last-name" className="text-xs">Last Name</Label><Input id="profile-last-name" placeholder="Kapoor" className="h-10" {...register('lastName')} /></div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="profile-username" className="text-xs">Username</Label>
          <Input id="profile-username" placeholder="Choose a username" className="h-10" {...register('username')} />
          <div className="flex items-center justify-between pt-0.5 text-[11px]">
            <span className="text-muted-foreground">creators.app/{raw || 'username'}</span>
            {checkQ.isFetching ? <span className="text-muted-foreground">Checking…</span> : checkQ.data?.available ? <span className="inline-flex items-center gap-1 font-medium text-emerald-700"><Check className="h-3 w-3" /> Available</span> : taken ? <span className="font-medium text-destructive">{checkQ.data?.error}</span> : null}
          </div>
        </div>
        <Button type="submit" disabled={saveMut.isPending || taken} className="h-10 w-full font-semibold">{saveMut.isPending ? 'Saving…' : 'Continue'}</Button>
      </form>
      {cropSrc && <CropPhotoModal imageSrc={cropSrc} onClose={() => setCropSrc(null)} />}
    </>
  );
}
