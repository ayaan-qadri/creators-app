import { useState } from 'react';
import { X } from 'lucide-react';

const DISMISSED_KEY = 'autofill-note-dismissed';

export function AutofillNote() {
  const [open, setOpen] = useState(() => !sessionStorage.getItem(DISMISSED_KEY));
  if (!open) return null;

  const dismiss = () => {
    sessionStorage.setItem(DISMISSED_KEY, '1');
    setOpen(false);
  };

  return (
    <div className="pointer-events-none absolute -inset-1.5 max-lg:hidden">
      <svg aria-hidden="true" viewBox="0 0 420 70" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="absolute -inset-x-3 -inset-y-2.5 size-[calc(100%+1.5rem)] overflow-visible text-foreground/75">
        <path className="demo-arrow" pathLength="1" d="M48 10C140 0 310 -2 392 12C420 20 418 54 384 61C290 72 120 71 34 63C6 59 2 32 20 18C36 8 70 5 104 6" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 80 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        className="absolute top-1/2 left-full ml-3 h-8 w-20 -translate-y-1/2 text-foreground/75">
        <path className="demo-arrow" pathLength="1" d="M2 18C16 10 26 24 40 16C52 10 62 13 76 16M67 9L76 16L67 23" />
      </svg>
      <div role="note" className="pointer-events-auto absolute top-1/2 left-full ml-[6.5rem] w-64 -translate-y-1/2 rounded-xl border bg-popover py-3 pr-9 pl-4 text-left text-xs leading-5 text-popover-foreground shadow-md">
        Hi! I added these autofill buttons so you don't have to copy, paste or hunt for test details. You'll find them on the next steps too.
        <span className="mt-1 block font-semibold">- Ayaan</span>
        <button type="button" aria-label="Dismiss autofill tip" onClick={dismiss} className="absolute top-1 right-1 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
