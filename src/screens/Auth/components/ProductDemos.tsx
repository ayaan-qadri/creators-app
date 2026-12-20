import { useState } from 'react';
import { Briefcase, Check, ChevronDown, Clock3, Coffee, Link2, Calendar, RotateCcw } from 'lucide-react';
import { BrandConversations } from '@/components/BrandConversations';
import { Button } from '@/components/ui/button';
import { formatInr } from '@/lib/format';
import { WEBSITE_ACCENTS, accentStyle } from '@/lib/websiteAccent';
import { WEBSITE_FONTS, websiteFontFamily } from '@/lib/websiteFont';
import { conversations } from './sampleConversations';
import { calls, slotTime, type BookingExample } from './useBookingExample';
import type { WebsiteFont, WebsiteAccent } from '@/types';

export function PageDemo({ example }: { example: BookingExample }) {
  const { call, setCall, time, setTime, setStage } = example;
  const [accent, setAccent] = useState<WebsiteAccent>(WEBSITE_ACCENTS[0].id);
  const [font, setFont] = useState<WebsiteFont>('geist');

  return (
    <div className="tour-window overflow-hidden">
      <div className="flex items-center justify-center gap-2 border-b bg-muted/50 py-3 text-xs text-zinc-600">
        <Link2 size={14} />creators.app/anika
      </div>
      <div className="p-4" style={{ fontFamily: websiteFontFamily(font) }}>
        <div className="flex items-center gap-3 border-b pb-3">
          <img className="size-14 rounded-full" src="/anika.svg" alt="" />
          <div>
            <p className="text-lg font-bold tracking-tight">Anika Rao <span className="text-xs font-normal text-zinc-600">@anika</span></p>
            <p className="text-xs text-zinc-600">Designer & digital creator</p>
          </div>
        </div>
        <div className="my-3 grid gap-2">
          {calls.map(option => (
            <button key={option.label} className="flex items-center gap-2 rounded-xl border border-current/20 px-3 py-2 text-xs font-semibold aria-pressed:border-current aria-pressed:bg-current/5"
              aria-pressed={call === option} onClick={() => { setCall(option); setStage('request'); }}>
              <option.Icon size={16} />{option.label} Call · {option.minutes} min
              <span className="ml-auto text-sm">{formatInr(option.price)}</span>
            </button>
          ))}
        </div>
        <label className="mb-3 flex items-center justify-between gap-1 text-xs font-medium">
          Preferred time · Wed
          <input type="time" className="rounded-lg border bg-background p-2"
            value={String(Math.floor(time / 60)).padStart(2, '0') + ':' + String(time % 60).padStart(2, '0')}
            onChange={e => {
              if (!e.target.value) return;
              setTime(e.target.valueAsNumber / 60000);
              setStage('request');
            }} />
        </label>
        <Button asChild className="h-10 w-full gap-2 font-semibold" style={accentStyle(accent)}>
          <a href="#bookings" onClick={() => setStage('request')}><Calendar />Request {call.label} Call · {formatInr(call.price)}</a>
        </Button>
        <p className="mt-2 text-center text-xs text-zinc-600">Sample request · No payment</p>
      </div>
      <div className="tour-step flex flex-wrap items-center justify-between gap-2 border-t bg-zinc-50 px-4 py-3">
        <div className="flex" role="group" aria-label="Preview accent color">
          {WEBSITE_ACCENTS.map(({ id, label, color }) => (
            <button key={label} aria-label={label} aria-pressed={accent === id} onClick={() => setAccent(id)}
              className="tour-swatch grid size-8 place-items-center rounded-full">
              <span className="grid size-6 place-items-center rounded-full text-white" style={{ backgroundColor: color }}>
                {accent === id && <Check size={15} strokeWidth={3} />}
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

export function BookingDemo({ example }: { example: BookingExample }) {
  const { stage, setStage, time, call } = example;
  const accepted = stage === 'confirmed';
  const status = accepted ? 'Upcoming' : stage === 'declined' ? 'Declined' : 'Request';

  return (
    <div className="tour-window booking-ticket p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-zinc-600">Sample booking</span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">{status}</span>
      </div>
      <div className="my-5 flex items-center gap-3">
        <img className="size-11 rounded-full" alt="" src="/priya.svg" />
        <div><strong className="text-base">Priya Sharma</strong><p className="text-xs text-zinc-600">@priya.design</p></div>
      </div>
      <p className="text-sm leading-relaxed">“Can you review my portfolio? I’m applying for my first design role.”</p>
      <div className="my-4 grid gap-2 border-y border-dashed py-4 text-sm">
        <div className="flex items-center gap-2"><call.Icon size={16} />{call.label} call · {call.minutes} min <strong className="ml-auto">{formatInr(call.price)}</strong></div>
        <div className="flex items-center gap-2"><Clock3 size={16} />Wednesday · {slotTime(time)}</div>
      </div>
      <div className="tour-step" aria-live="polite">
        {status === 'Request' ? (
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" variant="outline" onClick={() => setStage('declined')}>Decline</Button>
            <Button size="lg" onClick={() => setStage('confirmed')}>Accept</Button>
          </div>
        ) : (
          <div className="tour-result flex min-h-9 items-center gap-2 text-sm font-semibold">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-800"><Check size={16} /></span>
            {accepted ? 'Call confirmed' : 'Request declined'}
            <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setStage('request')}><RotateCcw />Reset</Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AvailabilityDemo({ example }: { example: BookingExample }) {
  const [minutes, setMinutes] = useState(15);
  const breakHeight = minutes ? minutes + 3 : 0;
  const { time, stage, call } = example;
  const free = stage === 'declined';
  const nextTime = slotTime(free ? time : time + call.minutes + minutes);
  return (
    <div className="tour-window p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-base">Wednesday</strong><span className="text-xs text-zinc-600">{stage === 'request' ? 'If accepted · IST' : 'India time'}</span>
      </div>
      <div className="tour-timeline my-3 h-[152px] text-xs font-medium sm:text-sm">
        <div className="flex h-12 items-center gap-2 rounded-xl bg-indigo-50 px-3 text-indigo-950">
          {free ? <><Clock3 size={17} />Slot reopened</> : <><call.Icon size={17} />{stage === 'confirmed' ? 'Priya' : call.label + ' call'}</>}
          <span className="ml-auto text-xs">{slotTime(time)}{!free && ' – ' + slotTime(time + call.minutes)}</span>
        </div>
        <div className="relative mt-1">
          {!free && minutes > 0 && <div className="tour-break absolute inset-x-0 flex items-center justify-center gap-1.5 text-xs text-zinc-600" style={{ height: breakHeight }} key={minutes}>
            <Coffee size={14} />{minutes} min break
          </div>}
          <div className="tour-next absolute inset-x-0 top-1 flex h-12 items-center gap-2 rounded-xl bg-emerald-100 px-3 text-emerald-950"
            style={{ transform: 'translateY(' + (free ? 0 : breakHeight) + 'px)' }} aria-live="polite">
            <Clock3 size={16} />Next opening <strong className="ml-auto">{nextTime}</strong>
          </div>
        </div>
      </div>
      {free ? (
        <Button variant="outline" className="w-full" onClick={() => example.setStage('request')}><RotateCcw />Reset sample booking</Button>
      ) : <fieldset>
        <legend className="mb-2 text-sm font-medium">Break between calls</legend>
        <div className="grid grid-cols-4 gap-1 rounded-xl bg-muted p-1">
          {[0, 15, 30, 45].map(value => (
            <button key={value} aria-pressed={minutes === value} onClick={() => setMinutes(value)}
              className="rounded-lg py-2 text-xs font-medium aria-pressed:bg-white aria-pressed:shadow-sm">
              {value ? value + ' min' : 'None'}
            </button>
          ))}
        </div>
      </fieldset>}
    </div>
  );
}

export function BrandDemo() {
  return (
    <div className="tour-window p-4 text-left sm:p-5">
      <h3 className="flex items-center gap-2 text-base font-semibold"><Briefcase size={17} />Brand Conversations</h3>
      <p className="mt-1 mb-3 text-xs text-muted-foreground">Sample inquiries</p>
      <BrandConversations leads={conversations} />
    </div>
  );
}
