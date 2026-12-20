import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Globe, MousePointerClick, Video } from 'lucide-react';
import { AvailabilityDemo, BookingDemo, BrandDemo, PageDemo } from './ProductDemos';
import type { BookingExample } from './useBookingExample';
import './ProductSections.css';

const sections = [
  {
    id: 'creator-page', name: 'Creator Page', Icon: Globe, Demo: PageDemo,
    title: 'Make the link yours.',
    copy: 'Turn your profile into a booking page. Show your rates for voice and video calls, then share the same link in your bio and DMs.',
    hint: 'Try a button color or change the page font.',
  },
  {
    id: 'bookings', name: 'Bookings', Icon: Video, Demo: BookingDemo,
    title: 'Read the request. Then decide.',
    copy: 'See who’s calling and what they need before you commit. Accept a request to reserve the time, or decline it to keep the slot open.',
    hint: 'Accept or decline a sample request.',
  },
  {
    id: 'availability', name: 'Availability', Icon: CalendarDays, Demo: AvailabilityDemo,
    title: 'Build in a breather.',
    copy: 'Set weekly hours, block days off and choose how much notice you need. Add a break so you can prepare for the next call.',
    hint: 'Change the break to move the next opening.',
  },
  {
    id: 'brand-deals', name: 'Brand Deals', Icon: BriefcaseBusiness, Demo: BrandDemo,
    title: 'Review brand inquiries.',
    copy: 'See what each brand is asking for, how much they’re offering and where the conversation stands. The examples here show the Brand Conversations view in Bookings.',
    hint: '',
  },
];

export function ProductNav() {
  const [active, setActive] = useState('');
  const [atEnd, setAtEnd] = useState(false);
  const [target, setTarget] = useState(() => window.location.hash.slice(1));
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id);
        else setActive(current => current === entry.target.id ? '' : current);
      }
    }, { rootMargin: '-35% 0px -60% 0px' });
    sections.forEach(({ id }) => observer.observe(document.getElementById(id)!));
    // On tall screens the last section can't scroll up to the active area.
    const endObserver = new IntersectionObserver(([entry]) => setAtEnd(entry.intersectionRatio >= .95), { threshold: .95 });
    endObserver.observe(document.getElementById('tour-end')!);
    const onHashChange = () => setTarget(window.location.hash.slice(1));
    window.addEventListener('hashchange', onHashChange);
    return () => {
      observer.disconnect();
      endObserver.disconnect();
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  // Both final links can land at the same scroll position.
  const currentSection = atEnd && target !== active ? sections[sections.length - 1].id : active;
  return (
    <nav aria-label="Product" className="tour-nav order-last col-span-2 flex justify-center gap-3 text-xs text-muted-foreground sm:gap-7 sm:text-sm lg:order-none lg:col-span-1">
      {sections.map(({ name, id }) => (
        <a key={id} href={'#' + id} aria-current={currentSection === id ? 'location' : undefined}
          className="relative py-2 hover:text-foreground">{name}</a>
      ))}
    </nav>
  );
}

function FeatureArtwork({ id }: { id: string }) {
  return (
    <svg className="tour-art" viewBox="0 0 600 460" aria-hidden="true" fill="none" stroke="currentColor">
      {id === 'creator-page' && (
        <path d="M42 347C12 248 195 69 257 82C336 99 41 417 107 432C187 449 460 -7 515 25S271 437 357 447C421 455 558 205 611 249" strokeWidth="62" strokeLinecap="round" />
      )}
      {id === 'bookings' && (
        <g transform="translate(300 230)" strokeWidth="73">
          {Array.from({ length: 10 }, (_, index) => <path d="M0 0V-260" transform={'rotate(' + (index * 36 + 12) + ')'} key={index} />)}
        </g>
      )}
      {id === 'availability' && (
        <g transform="translate(300 230)">
          <circle r="244" strokeWidth="32" strokeDasharray="4 21.55" />
          <circle r="211" strokeWidth="2" />
          <circle r="280" strokeWidth="2" />
        </g>
      )}
      {id === 'brand-deals' && (
        <g transform="rotate(-18 300 230)" strokeWidth="4">
          {[0, 1, 2, 3].map(i => <rect key={i} x={56 + i * 18} y={36 + i * 18} width="440" height="330" rx="36" />)}
        </g>
      )}
    </svg>
  );
}

export function ProductSections({ example }: { example: BookingExample }) {
  const tour = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('tour-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.25 });
    tour.current!.querySelectorAll('.tour-stage').forEach(stage => observer.observe(stage));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={tour} className="product-tour">
      {sections.map(({ id, Icon, Demo, name, title, copy, hint }) => (
        <section id={id} key={id} className="tour-section" aria-labelledby={id + '-title'}>
          <div className="tour-copy">
            <p className="tour-label flex items-center gap-2 text-sm font-medium"><Icon size={17} />{name}</p>
            <h2 id={id + '-title'} className="mt-2 text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:mt-3 lg:text-[2.6rem]">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base sm:leading-relaxed">{copy}</p>
            {hint && <p className="mt-3 flex items-center gap-2 text-sm font-medium sm:mt-4"><MousePointerClick size={17} className="shrink-0" />{id === 'bookings' && (example.stage === 'confirmed' || example.stage === 'declined')
                ? <a href="#availability" className="underline underline-offset-4">See how your schedule changed</a>
                : id === 'availability' && example.stage === 'declined' ? 'The declined call left this slot open.' : hint}</p>}
          </div>
          <div className="tour-stage" role="group" aria-label={name + ' demo'}>
            <FeatureArtwork id={id} />
            <Demo example={example} />
          </div>
        </section>
      ))}
    </div>
  );
}
