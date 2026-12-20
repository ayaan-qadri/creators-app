import { useState, type ComponentProps, type ReactNode } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import type { BookingsData } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FlaskConical, Lightbulb, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useCallAlertStore } from '@/store/useCallAlertStore';
import type { CallPreviewMode } from '@/screens/Bookings/bookings.utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const CALL_OPTIONS: { value: CallPreviewMode; label: string }[] = [
  { value: 'normal', label: 'As booked' },
  { value: 'soon', label: 'Starting soon' },
  { value: 'live', label: 'Live' },
];

function Segmented<T extends string | boolean>({ options, value, disabled, onChange }: {
  options: { value: T; label: string }[]; value: T; disabled?: boolean; onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-1 rounded-lg bg-muted p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          disabled={disabled}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 whitespace-nowrap rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors disabled:opacity-60 ${value === o.value ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2 px-4 py-3">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{title}</div>
      {children}
      {hint && <p className="text-[11px] leading-4 text-muted-foreground">{hint}</p>}
    </div>
  );
}

function PanelButton({ children, ...props }: ComponentProps<'button'>) {
  return (
    <button type="button" className="flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs font-medium hover:bg-muted disabled:opacity-60" {...props}>
      {children}
    </button>
  );
}

function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs">
      <input type="checkbox" className="size-3.5 accent-foreground" checked={checked} onChange={e => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

type DemoPanelProps = {
  showData?: boolean;
  onPanelChange?: (open: boolean) => void;
  onDismissTip?: () => void;
  tipSettings?: {
    hidden: boolean;
    setHidden: (hidden: boolean) => void;
    replay: () => void;
  };
};

export function DemoPanel({ showData, onDismissTip, onPanelChange, tipSettings }: DemoPanelProps) {
  const qc = useQueryClient();
  const [open, setPanelOpen] = useState(false);
  const setOpen = (next: boolean) => {
    setPanelOpen(next);
    onPanelChange?.(next);
  };
  const user = useAuthStore(s => s.user);
  const { preview, now, setPreview, quickReminder } = useCallAlertStore();
  const previewMode = !preview || Date.parse(preview.scheduledEnd) <= now ? 'normal'
    : Date.parse(preview.scheduledStart) > now ? 'soon' : 'live';
  const showPreview = (mode: CallPreviewMode) => {
    if (!user) return;
    const next = qc.getQueryData<BookingsData>(['bookings'])?.upcoming.find(b => Date.parse(b.scheduledEnd) > Date.now());
    setPreview(mode, user.id, next);
    setOpen(false);
  };
  const { data } = useQuery({ queryKey: ['demo'], queryFn: () => apiFetch<{ emptyData: boolean }>('/api/demo') });
  const dataMut = useMutation({
    mutationFn: (mode: boolean | 'reset') => mode === 'reset'
      ? apiFetch<{ emptyData: boolean }>('/api/demo/reset', { method: 'POST' })
      : apiFetch<{ emptyData: boolean }>('/api/demo', { method: 'PUT', body: JSON.stringify({ emptyData: mode }) }),
    onSuccess: async (result, mode) => {
      if (user) setPreview('normal', user.id);
      qc.setQueryData(['demo'], result);
      await qc.invalidateQueries();
      if (mode === 'reset') {
        useCallAlertStore.setState({ quickReminder: false });
        setOpen(false);
        toast.success('Sample data reset');
      }
    },
    onError: (error) => toast.error(error.message),
  });
  const emptyData = dataMut.isPending && typeof dataMut.variables === 'boolean' ? dataMut.variables : Boolean(data?.emptyData);

  return (
    <Popover open={open} onOpenChange={next => {
      if (next) onDismissTip?.();
      setOpen(next);
    }}>
      <div className="relative inline-flex shrink-0">
        <PopoverTrigger asChild>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-1.5 text-xs font-semibold text-foreground shadow-modal hover:bg-muted"
          >
            <FlaskConical className="h-3.5 w-3.5" /><span className="max-sm:sr-only">Demo</span>
          </button>
        </PopoverTrigger>
        {onDismissTip && (
          <div className="absolute top-full left-1/2 z-40 lg:top-1/2 lg:left-full">
            <svg aria-hidden="true" viewBox="0 0 64 44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className="pointer-events-none absolute -left-3 h-11 w-16 text-foreground/75 lg:top-1 lg:left-0">
              <path className="demo-arrow max-lg:hidden" pathLength="1" d="M30 42C12 37 11 24 19 26C31 29 30 8 5 5M14 2L4 5L11 13" />
              <path className="demo-arrow lg:hidden" pathLength="1" d="M47 42C48 26 25 22 28 32C32 44 46 17 12 4M15 16L12 4L24 6" />
            </svg>
            <div role="note" className="fixed top-[90px] right-4 w-64 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-xl border border-border bg-popover py-3 pr-8 pl-4 text-left text-xs leading-5 text-popover-foreground shadow-md lg:absolute lg:top-12 lg:left-3">
              I added this so you can switch between sample and empty data, preview a live call, or test reminders.
              <span className="mt-1 block font-semibold">- Ayaan</span>
              <button type="button" aria-label="Dismiss demo tip" onClick={onDismissTip} className="absolute top-1 right-1 rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <PopoverContent
        side="bottom"
        align="end"
        collisionPadding={12}
        onOpenAutoFocus={e => e.preventDefault()}
        className="max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-2rem)] divide-y overflow-y-auto p-0"
      >
        <div className="px-4 py-3">
          <div className="text-sm font-semibold">Demo controls</div>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">Preview how screens look in different situations.</p>
        </div>
        {showData && (
          <Section title="Sample data">
            <Segmented
              options={[{ value: false, label: 'Sample' }, { value: true, label: 'Empty' }]}
              value={emptyData}
              disabled={dataMut.isPending}
              onChange={(v) => dataMut.mutate(v)}
            />
            <PanelButton disabled={dataMut.isPending} onClick={() => dataMut.mutate('reset')}>
              <RotateCcw className="size-3.5" />
              {dataMut.isPending && dataMut.variables === 'reset' ? 'Resetting...' : 'Reset sample data'}
            </PanelButton>
          </Section>
        )}
        <Section title="Next call" hint="Preview how your next call looks when it's about to start or live. As booked shows its real time.">
          <Segmented options={CALL_OPTIONS} value={previewMode} disabled={dataMut.isPending} onChange={showPreview} />
          <Checkbox checked={quickReminder} onChange={checked => useCallAlertStore.setState({ quickReminder: checked })}>
            Use 5-second demo reminders
          </Checkbox>
        </Section>
        {tipSettings && (
          <Section title="Walkthrough tips">
            <PanelButton onClick={() => {
              setOpen(false);
              tipSettings.replay();
            }}>
              <Lightbulb className="size-3.5" />
              Replay tips
            </PanelButton>
            <Checkbox checked={tipSettings.hidden} onChange={tipSettings.setHidden}>
              Don't show tips when I sign in
            </Checkbox>
          </Section>
        )}
      </PopoverContent>
    </Popover>
  );
}
