import { useEffect, useRef, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, Globe, MousePointerClick, Video } from 'lucide-react';
import { AvailabilityDemo, BookingDemo, BrandDemo, PageDemo } from './ProductDemos';
import './ProductSections.css';

const sections = [
  {
    id: 'creator-page', name: 'Creator Page', Icon: Globe, Demo: PageDemo,
    title: 'One link for your audience.',
    copy: 'Customize your page and share one link. Visitors can see your rates and request a voice or video call.',
    hint: 'Try a color or font on Anika’s page.',
  },
  {
    id: 'bookings', name: 'Bookings', Icon: Video, Demo: BookingDemo,
    title: 'You decide which calls to take.',
    copy: 'Read the request first. Accept to add the call to your schedule, or decline to free up the time and refund the caller.',
    hint: 'Accept or decline a sample request.',
  },
  {
    id: 'availability', name: 'Availability', Icon: CalendarDays, Demo: AvailabilityDemo,
    title: 'Leave room between calls.',
    copy: 'Set weekly hours, block days off and choose how much notice you need. Add a break so you can prepare for the next call.',
    hint: 'Change the break to move the next opening.',
  },
  {
    id: 'brand-deals', name: 'Brand Deals', Icon: BriefcaseBusiness, Demo: BrandDemo,
    title: 'See what a brand has in mind.',
    copy: 'Let your AI agent take the first call. Review the campaign, budget and next steps before you follow up.',
    hint: 'Switch brands to compare sample offers.',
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

export function ProductSections() {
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
    <div ref={tour} className="mx-auto mt-6 max-w-[68rem] text-left sm:mt-8">
      {sections.map(({ id, Icon, Demo, name, title, copy, hint }) => (
        <section id={id} key={id} className="tour-section border-t" aria-labelledby={id + '-title'}>
          <div className="tour-copy">
            <p className="flex items-center gap-2 text-sm font-medium"><Icon size={17} />{name}</p>
            <h2 id={id + '-title'} className="mt-2 text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:mt-3 lg:text-[2.6rem]">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base sm:leading-relaxed">{copy}</p>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium sm:mt-4"><MousePointerClick size={17} className="shrink-0" />{hint}</p>
          </div>
          <div className="tour-stage" role="group" aria-label={name + ' demo'}><Demo /></div>
        </section>
      ))}
    </div>
  );
}
