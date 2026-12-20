import { useState } from 'react';
import { AudioLines, Check, ChevronDown, Clock3, Coffee, Link2, Phone, RotateCcw, Sparkles, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatInr, formatTime12h } from '@/lib/format';
import { WEBSITE_ACCENTS } from '@/lib/websiteAccent';
import { WEBSITE_FONTS, websiteFontFamily } from '@/lib/websiteFont';
import type { WebsiteFont } from '@/types';

export function PageDemo() {
  const [accent, setAccent] = useState<string>(WEBSITE_ACCENTS[0].color);
  const [font, setFont] = useState<WebsiteFont>('geist');

  return (
    <div className="tour-window overflow-hidden">
      <div className="flex items-center justify-center gap-2 border-b bg-muted/50 py-3 text-xs text-zinc-600">
        <Link2 size={14} />creators.app/anika
      </div>
      <div className="p-4 text-center" style={{ fontFamily: websiteFontFamily(font) }}>
        <svg aria-hidden="true" viewBox="0 0 320 68" preserveAspectRatio="none" className="tour-cover h-16 w-full rounded-xl" style={{ color: accent }}>
          <rect width="320" height="68" fill="currentColor" opacity=".12" />
          <circle cx="246" cy="24" r="15" fill="white" />
          <path d="M0 40 Q65 4 133 40 T254 36 T320 20 V68 H0Z" fill="currentColor" opacity=".22" />
          <path d="M0 22 Q46 24 101 51 T220 47 T320 34 V68 H0Z" fill="currentColor" opacity=".32" />
          <path d="M0 48 Q45 30 110 59 T320 47 V68 H0Z" fill="currentColor" opacity=".62" />
        </svg>
        <img className="relative mx-auto -mt-9 size-16 rounded-full border-4 border-white" src="/demo-avatar.svg" alt="" />
        <p className="text-xl font-bold tracking-tight">Anika Rao</p>
        <p className="text-sm text-zinc-600">Designer & digital creator</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {([[Video, 'Video', 30, 1500], [Phone, 'Voice', 15, 800]] as const).map(([Icon, label, minutes, price]) => (
            <div key={String(label)} className="rounded-xl border py-2">
              <div className="flex items-center justify-center gap-1.5 text-sm font-semibold">
                <Icon size={15} className="tour-cover" style={{ color: accent }} />{label} call
              </div>
              <small className="text-xs text-zinc-600">{minutes} min · {formatInr(price)}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="tour-step flex flex-wrap items-center justify-between gap-2 border-t bg-zinc-50 px-4 py-3">
        <div className="flex" role="group" aria-label="Preview accent color">
          {WEBSITE_ACCENTS.map(({ label, color }) => (
            <button key={label} aria-label={label} aria-pressed={accent === color} onClick={() => setAccent(color)}
              className="tour-swatch grid size-8 place-items-center rounded-full">
              <span className="grid size-6 place-items-center rounded-full text-white" style={{ backgroundColor: color }}>
                {accent === color && <Check size={15} strokeWidth={3} />}
              </span>
            </button>
          ))}
        </div>
        <label className="relative">
          <select className="h-9 cursor-pointer appearance-none rounded-lg border bg-white pr-7 pl-3 text-xs font-medium"
            aria-label="Preview font" value={font} onChange={e => setFont(e.target.value as WebsiteFont)}>
            {WEBSITE_FONTS.map(({ id, label }) => <option value={id} key={id}>{label}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute top-2.5 right-2" size={14} />
        </label>
      </div>
    </div>
  );
}

export function BookingDemo() {
  const [status, setStatus] = useState<'Request' | 'Upcoming' | 'Declined'>('Request');
  const accepted = status === 'Upcoming';

  return (
    <div className="tour-window booking-ticket p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-600">Sample booking</span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">{status}</span>
      </div>
      <div className="my-5 flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-orange-100 font-semibold text-orange-900">PS</span>
        <div><strong className="text-base">Priya Sharma</strong><p className="text-xs text-zinc-600">@priya.wellness</p></div>
      </div>
      <p className="text-sm leading-relaxed">“Could you review my wellness coaching page before I launch?”</p>
      <div className="my-4 grid gap-2 border-y border-dashed py-4 text-sm">
        <div className="flex items-center gap-2"><Video size={16} />Video call · 30 min <strong className="ml-auto">₹1,500</strong></div>
        <div className="flex items-center gap-2"><Clock3 size={16} />Wednesday · 2:00 PM</div>
      </div>
      <div className="tour-step" aria-live="polite">
        {status === 'Request' ? (
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" variant="outline" onClick={() => setStatus('Declined')}>Decline</Button>
            <Button size="lg" onClick={() => setStatus('Upcoming')}>Accept</Button>
          </div>
        ) : (
          <div className="tour-result flex min-h-9 items-center gap-2 text-sm font-semibold">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check size={16} /></span>
            {accepted ? 'Call confirmed' : '₹1,500 refunded'}
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setStatus('Request')}><RotateCcw />Reset</Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AvailabilityDemo() {
  const [minutes, setMinutes] = useState(15);
  const breakHeight = minutes ? minutes + 3 : 0;
  const nextStart = 14 * 60 + 30 + minutes;
  const nextTime = formatTime12h(Math.floor(nextStart / 60) + ':' + nextStart % 60);
  return (
    <div className="tour-window p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-base">Wednesday</strong><span className="text-xs text-zinc-600">India time</span>
      </div>
      <div className="mt-3 mb-3 h-[152px] text-sm font-medium">
        <div className="flex h-12 items-center gap-2 rounded-xl bg-indigo-50 px-3 text-indigo-950">
          <Video size={17} />Video call <span className="ml-auto text-xs">2:00 – 2:30 PM</span>
        </div>
        <div className="relative mt-1">
          {minutes > 0 && <div className="tour-break absolute inset-x-0 flex items-center justify-center gap-1.5 text-xs text-zinc-600" style={{ height: breakHeight }} key={minutes}>
            <Coffee size={14} />{minutes} min break
          </div>}
          <div className="tour-next absolute inset-x-0 top-1 flex h-12 items-center gap-2 rounded-xl bg-emerald-100 px-3 text-emerald-950"
            style={{ transform: 'translateY(' + breakHeight + 'px)' }} aria-live="polite">
            <Clock3 size={16} />Next opening <strong className="ml-auto">{nextTime}</strong>
          </div>
        </div>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Break between calls</legend>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-muted p-1">
          {[0, 15, 30, 45].map(value => (
            <button key={value} aria-pressed={minutes === value} onClick={() => setMinutes(value)}
              className="rounded-lg py-2 text-xs font-medium aria-pressed:bg-white aria-pressed:shadow-sm">
              {value ? value + ' min' : 'None'}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

const conversations = [
  { name: 'Zomato', status: 'Awaiting approval', summary: 'Two reels and a story sequence for a healthy dining launch. The team is waiting for your rate approval.', budget: 45000 },
  { name: 'Lenskart', status: 'In negotiation', summary: 'An eyewear unboxing with a focus on design. The team wants to know if you’re free early next month.', budget: 32000 },
];

export function BrandDemo() {
  const [lead, setLead] = useState(conversations[0]);
  return (
    <div className="tour-window overflow-hidden">
      <div className="flex items-center gap-2 bg-zinc-950 p-5 text-sm font-medium text-white">
        <AudioLines size={18} />Brand calls
        <div key={lead.name} className="tour-wave ml-auto flex h-8 items-center gap-0.5" aria-hidden="true">
          {[3, 5, 12, 21, 9, 17, 28, 13, 6, 8, 23, 32, 12, 19, 8, 5, 17, 23, 12, 5, 13, 8, 3].map((height, i) =>
            <span key={i} className="w-0.5 rounded-full bg-violet-200" style={{ height, animationDelay: i * 35 + 'ms' }} />)}
        </div>
      </div>
      <div className="p-5">
        <div className="mb-5 flex gap-2" role="group" aria-label="Sample brand conversations">
          {conversations.map(item => (
            <Button size="sm" key={item.name} variant={lead === item ? 'default' : 'outline'}
              aria-pressed={lead === item} onClick={() => setLead(item)}>{item.name}</Button>
          ))}
        </div>
        <div aria-live="polite">
          <div className="tour-brief" key={lead.name}>
            <strong className="flex items-center gap-2 text-sm"><Sparkles size={16} className="text-violet-700" />AI call summary</strong>
            <p className="my-3 text-sm leading-relaxed text-zinc-600">{lead.summary}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              <div><p className="text-xs text-zinc-600">Proposed budget</p><strong className="text-xl">{formatInr(lead.budget)}</strong></div>
              <span className="rounded-full bg-violet-50 px-2 py-1 text-xs font-medium text-violet-900">{lead.status}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
