import { createContext, useContext } from 'react';
import { X } from 'lucide-react';

export const BookingsNoteContext = createContext<(() => void) | null>(null);

export function BookingsNote({ sidebarDismiss }: { sidebarDismiss?: () => void }) {
  const mobileDismiss = useContext(BookingsNoteContext);
  const dismiss = sidebarDismiss ?? mobileDismiss;
  if (!dismiss) return null;

  return (
    <div className={sidebarDismiss ? 'bookings-sidebar-note fixed left-60 z-10' : 'relative z-10 lg:hidden'}>
      <svg aria-hidden="true" viewBox="0 0 76 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className={`pointer-events-none absolute h-11 w-[76px] text-foreground/75 ${sidebarDismiss ? '-top-2' : '-top-6 left-28'}`}>
        <path className="demo-arrow" pathLength="1" d="M72 40C63 19 38 18 42 30C47 42 71 4 4 8M15 2L4 8L14 15" />
      </svg>
      <div role="note" aria-label="Ayaan’s design note" className={`absolute w-80 max-w-[calc(100vw-2rem)] rounded-xl border bg-popover py-3 pl-4 pr-9 text-xs leading-5 text-popover-foreground shadow-md ${sidebarDismiss ? 'left-10 top-9' : 'left-0 top-6'}`}>
        <p>I reworked the Bookings screen to make it more intuitive than the original Figma design.</p>
        <span className="mt-1 block font-semibold">- Ayaan</span>
        <button type="button" aria-label="Dismiss Bookings note" onClick={dismiss} className="absolute right-1 top-1 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
