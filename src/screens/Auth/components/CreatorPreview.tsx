import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, CalendarDays, Check, Pause, Phone, Play, Sparkles, Video } from 'lucide-react';
import './CreatorPreview.css';

export function CreatorPreview({ paused }: { paused: boolean }) {
  const frame = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  const Control = stopped ? Play : Pause;
  return (
    <figure ref={frame} aria-label="Creator page preview with available times, a confirmed booking and a brand offer"
      className="creator-preview relative mx-auto mt-5 max-w-[68rem] overflow-hidden rounded-2xl border"
      data-paused={paused || stopped || !visible}>
      <div className="preview-stage" aria-hidden="true">
        <div className="preview-orbit" />
        <div className="preview-line" />
        <div className="preview-line outgoing" />
        <div className="preview-line partnership" />
        <div className="preview-card preview-profile">
          <svg className="preview-cover" viewBox="0 0 320 100" preserveAspectRatio="none">
            <rect width="320" height="100" fill="#e3dfff" />
            <circle cx="236" cy="33" r="20" fill="#fffaf1" />
            <path fill="#beb6f1" d="M0 60 Q48 18 98 49 T202 55 T320 30 V100 H0Z" />
            <path fill="#968ad8" d="M0 31 Q54 43 109 76 T235 65 T320 53 V100 H0Z" />
            <path fill="#665ba0" d="M0 68 Q40 53 123 89 T320 72 V100 H0Z" />
          </svg>
          <img src="/demo-avatar.svg" alt="" />
          <strong className="flex items-center justify-center gap-1">Anika Rao <BadgeCheck fill="currentColor" stroke="white" /></strong>
          <p>Designer & digital creator</p>
          <div className="preview-service"><Video />1:1 Video Call <b>₹1,500</b></div>
          <div className="preview-service"><Phone />Voice Call <b>₹800</b></div>
        </div>
        <div className="preview-card preview-schedule">
          <strong className="flex items-center gap-2"><CalendarDays />Availability</strong>
          <div className="preview-days">
            {['M','T','W','T','F'].map((day, i) => <span key={i}>{day}<b>{12+i}</b></span>)}
          </div>
          <div className="flex gap-2"><span>10:00 AM</span><span>2:00 PM</span></div>
        </div>
        <div className="preview-card preview-booking">
          <span><Check strokeWidth={3} /></span>
          <div><strong>Booking confirmed</strong><p>Video call · 2:00 PM</p></div>
        </div>
        <div className="preview-card preview-deal">
          <span><Sparkles /></span>
          <div><strong>Brand partnership</strong><p>New offer · ₹25,000</p></div>
        </div>
      </div>
      <button type="button" className="absolute right-2 grid size-9 place-items-center rounded-full border bg-background text-foreground hover:bg-muted"
        aria-label={stopped ? 'Play preview' : 'Pause preview'} onClick={() => setStopped(!stopped)}>
        <Control size={14} fill="currentColor" />
      </button>
    </figure>
  );
}
