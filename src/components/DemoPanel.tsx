import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FlaskConical } from 'lucide-react';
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
  const { previewMode, setPreviewMode } = useCallAlertStore();
  const { data } = useQuery({ queryKey: ['demo'], queryFn: () => apiFetch<{ emptyData: boolean }>('/api/demo') });
  const dataMut = useMutation({
    mutationFn: (emptyData: boolean) => apiFetch<{ emptyData: boolean }>('/api/demo', { method: 'PUT', body: JSON.stringify({ emptyData }) }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const emptyData = dataMut.isPending ? Boolean(dataMut.variables) : Boolean(data?.emptyData);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground shadow-modal hover:bg-muted"
        >
          <FlaskConical className="h-3.5 w-3.5" />Demo
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80 max-w-[calc(100vw-2rem)] space-y-3.5 p-4">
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
          <Segmented options={CALL_OPTIONS} value={previewMode} onChange={setPreviewMode} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
