import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const FIELDS = [
  { key: 'breakMinutes', label: 'Break between calls', opts: [['0', 'No break'], ['15', '15 min'], ['30', '30 min'], ['45', '45 min']] },
  { key: 'noticeHours', label: 'Minimum notice', opts: [['2', '2 hours'], ['12', '12 hours'], ['24', '24 hours'], ['48', '48 hours']] },
  { key: 'maxDaysAhead', label: 'Book up to', opts: [['14', '14 days ahead'], ['30', '30 days ahead'], ['60', '60 days ahead'], ['90', '90 days ahead']] },
] as const;

export function BookingRulesCard({ breakMinutes, noticeHours, maxDaysAhead, onChange, onReset }: {
  breakMinutes: number; noticeHours: number; maxDaysAhead: number;
  onChange: (p: { breakMinutes?: number; noticeHours?: number; maxDaysAhead?: number }) => void; onReset: () => void;
}) {
  const vals = { breakMinutes, noticeHours, maxDaysAhead };
  return (
    <Card className="gap-0 p-4 shadow-none lg:py-3">
      <h3 className="text-[14px] font-semibold">Booking rules</h3>
      <p className="mt-0.5 text-balance text-xs text-muted-foreground">Recommended settings. Most creators keep these.</p>
      <div className="mt-3 lg:mt-2 space-y-2.5">
        {FIELDS.map(({ key, label, opts }) => (
          <div key={key} className="flex items-center justify-between gap-3 text-[12.5px]">
            <span className="whitespace-nowrap text-foreground/85">{label}</span>
            <Select value={String(vals[key])} onValueChange={(v) => onChange({ [key]: Number(v) })}>
              <SelectTrigger className="h-8 w-32 shrink-0 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{opts.map(([v, t]) => <SelectItem key={v} value={v}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        ))}
      </div>
      <Button variant="link" size="xs" onClick={onReset} className="mt-3 lg:mt-2 h-auto self-start px-0 text-[12px] font-semibold">Reset to recommended</Button>
    </Card>
  );
}
