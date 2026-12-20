import { useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import type { BookingsData } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FlaskConical, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useCallAlertStore } from '@/store/useCallAlertStore';
import type { CallPreviewMode } from '@/screens/Bookings/bookings.utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const CALL_OPTIONS: { value: CallPreviewMode; label: string }[] = [
  { value: 'normal', label: 'Scheduled' },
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

export function DemoPanel() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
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
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-1.5 text-xs font-semibold text-foreground shadow-modal hover:bg-muted"
        >
          <FlaskConical className="h-3.5 w-3.5" /><span className="max-sm:sr-only">Demo</span>
        </button>
      </PopoverTrigger>
      <PopoverContent side="bottom" align="end" collisionPadding={12} className="max-h-(--radix-popover-content-available-height) w-80 max-w-[calc(100vw-2rem)] space-y-3 overflow-y-auto p-3">
        <div>
          <div className="text-sm font-semibold">Demo controls</div>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">Preview how screens look in different situations.</p>
        </div>
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Data</div>
          <Segmented
            options={[{ value: false, label: 'Sample' }, { value: true, label: 'Empty' }]}
            value={emptyData}
            disabled={dataMut.isPending}
            onChange={(v) => dataMut.mutate(v)}
          />
        </div>
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Next call</div>
          <Segmented options={CALL_OPTIONS} value={previewMode} disabled={dataMut.isPending} onChange={showPreview} />
          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs">
            <input type="checkbox" checked={quickReminder} onChange={e => useCallAlertStore.setState({ quickReminder: e.target.checked })} />
            Use 5-second demo reminders
          </label>
          <p className="text-[11px] text-muted-foreground">Select a preview again to replay it. Scheduled restores real call times.</p>
        </div>
        <div className="border-t pt-2">
          <button
            type="button"
            disabled={dataMut.isPending}
            onClick={() => dataMut.mutate('reset')}
            className="flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-xs font-medium hover:bg-muted disabled:opacity-60"
          >
            <RotateCcw className="size-3.5" />
            {dataMut.isPending && dataMut.variables === 'reset' ? 'Resetting…' : 'Reset sample data'}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
