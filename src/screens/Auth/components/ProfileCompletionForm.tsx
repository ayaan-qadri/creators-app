import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertTriangle, Camera, Check, WandSparkles } from 'lucide-react';
import { apiFetch, DEMO_AVATAR, demoProfile } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InlineFieldError, profileSchema } from '../auth.utils';
import { CropPhotoModal } from './CropPhotoModal';

function buildSuggestions(first: string, last: string, raw: string) {
  const f = first.toLowerCase().replace(/[^a-z0-9]/g, '');
  const l = last.toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = raw.replace(/[^a-z0-9]/g, '') || f || 'creator';
  const candidates = [
    f && l ? `${f}.${l}` : `${base}.hq`,
    f && l ? `${f}_${l[0]}` : `${base}_app`,
    `its${f || base}`,
  ];
  return Array.from(new Set(candidates)).filter((c) => c !== raw && c.length >= 3).slice(0, 3);
}

export function ProfileCompletionForm({ onSaved, cropSrc, setCropSrc }: {
  onSaved: (u: User) => void;
  cropSrc: string | null;
  setCropSrc: (src: string | null) => void;
}) {
  const { user, setUser } = useAuthStore();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [photoRequiredErr, setPhotoRequiredErr] = useState(false);

  const [useDemoAvatar, setUseDemoAvatar] = useState(false);
  const avatarUrl = user?.avatarUrl || (useDemoAvatar ? DEMO_AVATAR : null);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: user?.firstName || '', lastName: user?.lastName || '', username: user?.username || '' },
  });
  const [first, last, raw] = [watch('firstName'), watch('lastName'), (watch('username') || '').trim().toLowerCase()];
  const [debounced, setDebounced] = useState(raw);
  useEffect(() => { const t = window.setTimeout(() => setDebounced(raw), 300); return () => window.clearTimeout(t); }, [raw]);

  useEffect(() => {
    if (user?.avatarUrl) setPhotoRequiredErr(false);
  }, [user?.avatarUrl]);

  const checkQ = useQuery({
    queryKey: ['check-username', debounced],
    queryFn: () => apiFetch<{ available: boolean; error: string | null }>(`/api/profile/check-username?username=${encodeURIComponent(debounced)}`),
    enabled: debounced.length >= 3,
  });
  const saveMut = useMutation({
    mutationFn: (v: { firstName: string; lastName: string; username: string }) => apiFetch<{ user: User }>('/api/profile', { method: 'PUT', body: JSON.stringify({ ...v, useDemoAvatar, profileCompleted: true }) }),
    onSuccess: (r) => { setUser(r.user); onSaved(r.user); },
  });

  const autofillProfile = () => {
    const profile = demoProfile();
    reset(profile);
    setDebounced(profile.username);
    setUseDemoAvatar(!user?.avatarUrl);
    setUploadErr(null);
    setPhotoRequiredErr(false);
    saveMut.reset();
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    toast.dismiss('oauth-sign-in');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      return setUploadErr('Please use a PNG, JPG, or WebP image.');
    }
    if (f.size > 5 * 1024 * 1024) {
      return setUploadErr('This file is too large. Please use a PNG or JPG under 5MB.');
    }
    const fr = new FileReader();
    fr.onload = () => {
      setUploadErr(null);
      setPhotoRequiredErr(false);
      setCropSrc(String(fr.result));
    };
    fr.onerror = () => setUploadErr('Could not read this photo. Please try another file.');
    fr.readAsDataURL(f);
  };

  const taken = Boolean(checkQ.data && !checkQ.data.available);
  const avatarErrorMsg = uploadErr || (photoRequiredErr ? 'A profile photo is required' : null);
  const usernameErrorMsg = errors.username?.message || (taken ? 'This username is already taken.' : null) || saveMut.error?.message;
  const suggestions = useMemo(() => (taken ? buildSuggestions(first, last, raw) : []), [taken, first, last, raw]);

  return (
    <>
      <form
        hidden={Boolean(cropSrc)}
        onSubmit={handleSubmit((v) => {
          if (uploadErr) return;
          if (!avatarUrl) {
            setPhotoRequiredErr(true);
            return;
          }
          if (!taken) saveMut.mutate(v);
        })}
        className="space-y-3"
      >
        <div className="text-center">
          <h2 className="text-[20px] font-semibold">Complete your profile</h2>
          <p className="mt-1 text-xs text-muted-foreground">This is how fans will see you.</p>
        </div>

        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className={`group relative rounded-full p-0.5 transition-colors ${avatarErrorMsg ? 'ring-2 ring-destructive' : ''}`}
            title="Upload profile photo"
            aria-label="Upload profile photo"
          >
            <Avatar className="size-20">
              {avatarUrl && <AvatarImage src={avatarUrl} alt={`${first} ${last}`.trim()} />}
              <AvatarFallback className="text-xl font-semibold">{getInitials(`${first} ${last}`.trim() || raw || 'C')}</AvatarFallback>
            </Avatar>
            {!avatarUrl && <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground transition-colors group-hover:bg-primary/90">
              <Camera className="h-3.5 w-3.5" />
            </span>}
          </button>
          {avatarUrl && (
            <button type="button" onClick={() => fileRef.current?.click()} className="mt-1 py-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              Replace Photo
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={onFile} className="hidden" />
          {avatarErrorMsg && (
            <p role="alert" className="mt-2 flex items-center gap-1 text-[11px] font-medium text-destructive">
              <AlertTriangle className="h-3 w-3 shrink-0" />
              <span>{avatarErrorMsg}</span>
            </p>
          )}
          {uploadErr && avatarUrl && (
            <button type="button" className="mt-1 text-xs underline underline-offset-2" onClick={() => setUploadErr(null)}>
              Keep current photo
            </button>
          )}
          {!uploadErr && (
            <Button type="button" variant="outline" size="xs" className="mt-2 gap-1.5" disabled={saveMut.isPending} onClick={autofillProfile}>
              <WandSparkles /> Autofill demo profile
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="profile-first-name" className="text-xs">First Name</Label>
            <Input id="profile-first-name" placeholder="Aanya" className={`h-10 ${errors.firstName ? 'border-destructive' : ''}`} {...register('firstName')} />
            <InlineFieldError message={errors.firstName?.message} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="profile-last-name" className="text-xs">Last Name</Label>
            <Input id="profile-last-name" placeholder="Kapoor" className={`h-10 ${errors.lastName ? 'border-destructive' : ''}`} {...register('lastName')} />
            <InlineFieldError message={errors.lastName?.message} />
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="profile-username" className="text-xs">Username</Label>
          <Input
            id="profile-username"
            placeholder="Choose a username"
            aria-invalid={Boolean(usernameErrorMsg)}
            className={`h-10 ${usernameErrorMsg ? 'border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20' : ''}`}
            {...register('username')}
          />
          <InlineFieldError message={usernameErrorMsg} />
          {taken && suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
              <span className="text-muted-foreground">Try:</span>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setValue('username', s, { shouldValidate: true })}
                  className="rounded-full border border-border bg-muted/50 px-2 py-0.5 font-medium text-foreground transition-colors hover:border-foreground/30 hover:bg-muted"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between pt-0.5 text-[11px]">
            <span className="text-muted-foreground">creators.app/{raw || 'username'}</span>
            {checkQ.isFetching ? (
              <span className="text-muted-foreground">Checking...</span>
            ) : checkQ.data?.available ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700"><Check className="h-3 w-3" /> Available</span>
            ) : null}
          </div>
        </div>

        <Button type="submit" disabled={saveMut.isPending || taken || Boolean(uploadErr)} className="h-10 w-full font-semibold">
          {saveMut.isPending ? 'Saving...' : 'Continue'}
        </Button>
      </form>
      {cropSrc && <CropPhotoModal imageSrc={cropSrc} onClose={() => setCropSrc(null)} />}
    </>
  );
}
