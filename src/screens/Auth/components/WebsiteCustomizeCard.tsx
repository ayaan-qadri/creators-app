import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, Link2, Lock, ShoppingBag } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { getInitials } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import type { User, WebsiteAccent, WebsiteFont } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { WEBSITE_ACCENTS, WEBSITE_FONTS, websiteSchema } from '../auth.utils';

export function WebsiteCustomizeCard({ onBack, onPublished }: { onBack: () => void; onPublished: (u: User) => void }) {
  const { user, setUser } = useAuthStore();
  const { handleSubmit, setValue, watch } = useForm<{ websiteAccent: WebsiteAccent; websiteFont: WebsiteFont }>({
    resolver: zodResolver(websiteSchema),
    defaultValues: {
      websiteAccent: user?.websiteAccent || 'purple',
      websiteFont: user?.websiteFont || 'geist',
    },
  });

  const accentId = watch('websiteAccent');
  const fontId = watch('websiteFont');
  const accent = WEBSITE_ACCENTS.find((a) => a.id === accentId) || WEBSITE_ACCENTS[0];
  const font = WEBSITE_FONTS.find((f) => f.id === fontId) || WEBSITE_FONTS[0];

  const mut = useMutation({
    mutationFn: (v: { websiteAccent: WebsiteAccent; websiteFont: WebsiteFont }) =>
      apiFetch<{ user: User }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ ...v, websitePublished: true, profileCompleted: true }),
      }),
    onSuccess: (r) => {
      setUser(r.user);
      toast.success('Your creator website is live!');
      onPublished(r.user);
    },
  });

  if (!user) return null;

  return (
    <form onSubmit={handleSubmit((v) => mut.mutate(v))} className="w-full rounded-xl border bg-background p-3 sm:p-4">
      <div className="mb-3 text-center">
        <h2 className="text-xl font-bold tracking-tight">Here's your website</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Preview and customize the look. You can always change this later.</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_290px]">
        {/* Browser-chrome creator page preview */}
        <div className="overflow-hidden rounded-xl border border-border bg-white" style={{ fontFamily: font.stack }}>
          <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-3 py-2">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            </div>
            <div className="mx-auto rounded-md bg-white px-3 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border">
              creators.app/{user.username}
            </div>
          </div>

          <div className="grid gap-3 p-3 sm:grid-cols-[175px_1fr_140px]">
            {/* Left profile column */}
            <div>
              <div className="h-12 w-full rounded-lg sm:h-20 bg-gradient-to-br from-zinc-900 via-zinc-700 to-amber-700/70" />
              <div className="-mt-6 flex flex-col items-center text-center">
                <Avatar className="size-12 ring-2 ring-white">
                  {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.fullName} />}
                  <AvatarFallback className="text-sm font-semibold">{getInitials(user.fullName)}</AvatarFallback>
                </Avatar>
                <div className="mt-1.5 text-xs font-bold">{user.fullName}</div>
                <div className="text-[10px] text-muted-foreground">@{user.username}</div>
                <p className="mt-1.5 line-clamp-2 text-[10px] leading-snug text-muted-foreground">
                  {user.bio || 'Creator, mentor & independent builder helping others grow.'}
                </p>
                <div className="mt-2.5 flex w-full gap-1.5">
                  <span className={`flex-1 rounded-md px-2 py-1 text-center text-[10px] font-semibold ${accent.btn}`}>Send Enquiry</span>
                  <span className="rounded-md border border-border px-2 py-1 text-[10px] font-medium text-foreground">Connect</span>
                </div>
              </div>
            </div>

            {/* Middle feed preview */}
            <div className="space-y-2 border-border/60 sm:border-x sm:px-3">
              <div className="flex gap-2 border-b border-border/60 pb-1.5 text-[10px] font-medium text-muted-foreground">
                <span className="text-foreground">All</span>
                <span>Members Only</span>
                <span>Public</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="col-span-2 h-12 sm:h-20 rounded-md bg-muted" />
                <div className="grid gap-1.5">
                  <div className="rounded-md bg-muted" />
                  <div className="flex items-center justify-center rounded-md bg-zinc-900 text-[10px] font-semibold text-white">+3</div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="h-2 w-4/5 rounded bg-muted" />
                <div className="h-2 w-3/5 rounded bg-muted" />
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <div className="h-8 rounded-md sm:h-14 bg-muted" />
                <div className="h-8 rounded-md sm:h-14 bg-muted" />
              </div>
            </div>

            {/* Right subscriptions column */}
            <div className="grid grid-cols-2 gap-2 sm:block sm:space-y-2">
              <div className="col-span-2 rounded-lg bg-zinc-950 p-2.5 text-white">
                <div className="text-[9px] font-semibold uppercase tracking-wide text-white/70">Live Q&amp;A</div>
                <div className="mt-1 text-[10.5px] font-semibold leading-tight">Building a Slow Morning Routine</div>
                <div className={`mt-2 inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold ${accent.btn}`}>Join session</div>
              </div>
              <div className="col-span-2 text-[10px] font-semibold text-foreground">Subscriptions</div>
              {[['Community', '\u20b9199/mo'], ['Inner Circle', '\u20b9599/mo']].map(([name, price]) => (
                <div key={name} className="rounded-lg border border-border p-2">
                  <div className="text-[10px] font-semibold">{name}</div>
                  <div className="text-[10px] font-bold">{price}</div>
                  <div className={`mt-1.5 rounded px-2 py-0.5 text-center text-[9.5px] font-semibold ${accent.btn}`}>Subscribe</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right customization panel */}
        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-border p-3">
            <h3 className="text-sm font-semibold">Make it yours</h3>
            <p className="mt-0.5 text-[11.5px] text-muted-foreground">Pick a look for your site. You can change this anytime.</p>

            <div className="mt-3.5">
              <div className="mb-2 text-[11px] font-medium text-muted-foreground">Color</div>
              <div className="flex items-center gap-3">
                {WEBSITE_ACCENTS.map((a) => {
                  const active = accentId === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setValue('websiteAccent', a.id)}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className={`flex h-7 w-7 items-center justify-center rounded-full ${a.dot} ${active ? 'ring-2 ring-foreground ring-offset-2' : ''}`}>
                        {active && <Check className="h-3.5 w-3.5 text-white" />}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{a.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-2 text-[11px] font-medium text-muted-foreground">Font</div>
              <div className="space-y-1.5">
                {WEBSITE_FONTS.map((f) => {
                  const active = fontId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setValue('websiteFont', f.id)}
                      style={{ fontFamily: f.stack }}
                      className={`flex w-full items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-xs transition-colors ${
                        active ? 'border-foreground bg-muted/60 font-semibold text-foreground' : 'border-border text-muted-foreground hover:bg-muted/30 hover:text-foreground'
                      }`}
                    >
                      <span className="text-xs font-bold">Aa</span>
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <ul className="space-y-2 rounded-xl border border-border bg-muted/30 p-3.5 text-[11.5px] text-muted-foreground">
            <li className="flex items-center gap-2"><Lock className="h-3.5 w-3.5 shrink-0" />Post exclusive content for your subscribers</li>
            <li className="flex items-center gap-2"><ShoppingBag className="h-3.5 w-3.5 shrink-0" />Sell memberships &amp; one-off unlocks</li>
            <li className="flex items-center gap-2"><Link2 className="h-3.5 w-3.5 shrink-0" />Replace every other bio link with this one</li>
          </ul>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="h-10">Back</Button>
        <Button type="submit" disabled={mut.isPending} className={`h-10 px-6 font-semibold ${accent.btn}`}>
          {mut.isPending ? 'Publishing...' : 'Complete Building the Website'}
        </Button>
      </div>
    </form>
  );
}
