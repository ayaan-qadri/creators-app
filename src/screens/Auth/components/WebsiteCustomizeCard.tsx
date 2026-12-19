import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WEBSITE_THEMES, websiteSchema } from '../auth.utils';

export function WebsiteCustomizeCard({ onBack, onPublished }: { onBack: () => void; onPublished: (u: User) => void }) {
  const { user, setUser } = useAuthStore();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(websiteSchema),
    defaultValues: { bio: user?.bio || `Hey, I'm ${user?.firstName || 'a creator'}! Book a 1:1 call or collaborate with me.`, websiteTheme: user?.websiteTheme || 'minimal' },
  });
  const [bio, themeId] = [watch('bio'), watch('websiteTheme')];
  const theme = WEBSITE_THEMES.find((t) => t.id === themeId) || WEBSITE_THEMES[0];
  const mut = useMutation({
    mutationFn: (v: { bio: string; websiteTheme: User['websiteTheme'] }) => apiFetch<{ user: User }>('/api/profile', { method: 'PUT', body: JSON.stringify({ ...v, websitePublished: true, profileCompleted: true }) }),
    onSuccess: (r) => { setUser(r.user); toast.success('Your creator website is live!'); onPublished(r.user); },
  });
  if (!user) return null;

  return (
    <form onSubmit={handleSubmit((v) => mut.mutate(v))} className="w-full max-w-3xl overflow-hidden rounded-2xl border bg-background shadow-modal">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5">
        <div><h2 className="text-lg font-semibold">Your website is ready</h2><p className="text-xs text-muted-foreground">Customize your theme and bio before launching your dashboard.</p></div>
        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5 text-xs font-medium">
          <span className="truncate">creators.app/{user.username}</span>
          <button type="button" aria-label="Copy website link" onClick={() => { navigator.clipboard?.writeText(`https://creators.app/${user.username}`); toast.success('Link copied!'); }} className="text-muted-foreground hover:text-foreground"><Copy className="h-3.5 w-3.5" /></button>
        </div>
      </div>
      <div className="grid md:grid-cols-2">
        <div className="flex items-center justify-center bg-muted/60 p-5">
          <div className={`w-full max-w-72.5 rounded-2xl p-5 shadow-sm ring-1 ring-black/10 transition ${theme.bg} ${theme.text}`}>
            <div className="flex flex-col items-center text-center">
              <Avatar className="size-16">{user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}<AvatarFallback className="text-lg font-semibold">{getInitials(user.fullName)}</AvatarFallback></Avatar>
              <h3 className="mt-2.5 text-base font-bold">{user.fullName}</h3>
              <p className="text-xs opacity-80">@{user.username}</p>
              <p className="mt-2 text-xs leading-relaxed opacity-80">{bio}</p>
            </div>
            <div className="mt-4 space-y-2">
              {[['1:1 Video Call · 30m', '₹1,500'], ['1:1 Voice Call · 15m', '₹800']].map(([l, p]) => (
                <div key={l} className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium ${theme.chip}`}><span>{l}</span><span className="font-semibold">{p}</span></div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between p-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">Theme</Label>
              <div className="grid grid-cols-2 gap-2">
                {WEBSITE_THEMES.map((t) => (
                  <Button key={t.id} type="button" variant="outline" onClick={() => setValue('websiteTheme', t.id)} className={`justify-between text-xs ${themeId === t.id ? 'border-primary bg-primary/5 text-foreground' : 'text-muted-foreground'}`}>
                    <span>{t.label}</span>{themeId === t.id && <Check className="h-3.5 w-3.5" />}
                  </Button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="website-bio" className="text-xs uppercase tracking-wide text-muted-foreground">Short Bio</Label>
                <span className={`text-[11px] ${bio.length > 280 ? 'text-destructive' : 'text-muted-foreground'}`}>{bio.length}/280</span>
              </div>
              <Textarea id="website-bio" rows={3} {...register('bio')} placeholder="Tell fans what they can book you for..." />
              {errors.bio && <p className="text-xs text-destructive">{errors.bio.message}</p>}
            </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <Button type="button" variant="outline" onClick={onBack} className="h-10">Back</Button>
            <Button type="submit" disabled={mut.isPending} className="h-10 flex-1 gap-2 font-semibold">{mut.isPending ? 'Publishing…' : 'Publish & Go to Dashboard'}<ExternalLink className="h-3.5 w-3.5" /></Button>
          </div>
        </div>
      </div>
    </form>
  );
}
