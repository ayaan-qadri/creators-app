import { Phone, Video } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export function PricingTab({ videoEnabled, videoPrice30, voiceEnabled, voicePrice15, onChange }: {
  videoEnabled: boolean; videoPrice30: number; voiceEnabled: boolean; voicePrice15: number;
  onChange: (p: { videoEnabled?: boolean; videoPrice30?: number; voiceEnabled?: boolean; voicePrice15?: number }) => void;
}) {
  const rows = [
    { key: 'video', title: '1:1 Video Call \u00b7 30 min', desc: 'Deep-dive feedback sessions, strategy reviews, and brand briefings.', enabled: videoEnabled, price: videoPrice30, toggle: (v: boolean) => onChange({ videoEnabled: v }), setPrice: (v: number) => onChange({ videoPrice30: v }), Icon: Video },
    { key: 'voice', title: '1:1 Voice Call \u00b7 15 min', desc: 'Quick Q&As, introductions, and portfolio pointers over audio.', enabled: voiceEnabled, price: voicePrice15, toggle: (v: boolean) => onChange({ voiceEnabled: v }), setPrice: (v: number) => onChange({ voicePrice15: v }), Icon: Phone },
  ];
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {rows.map(({ key, title, desc, enabled, price, toggle, setPrice, Icon }) => (
        <Card key={key} className="gap-0 p-3 shadow-none sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted"><Icon className="h-4 w-4" /></div><div><h3 className="text-[14.5px] font-semibold">{title}</h3><p className="mt-0.5 text-xs text-muted-foreground">{desc}</p></div></div>
            <Switch checked={enabled} onCheckedChange={toggle} aria-label={`Enable ${title}`} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Label htmlFor={`price-${key}`} className="text-xs text-muted-foreground">Session price (INR)</Label>
            <div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">&#8377;</span><Input id={`price-${key}`} type="number" min={0} step={100} value={price} disabled={!enabled} onChange={(e) => setPrice(Math.max(0, Number(e.target.value) || 0))} className="w-36 pl-7 font-semibold" /></div>
          </div>
        </Card>
      ))}
    </div>
  );
}
