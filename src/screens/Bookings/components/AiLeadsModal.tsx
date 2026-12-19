import { Briefcase } from 'lucide-react';
import type { AiLead } from '@/types';
import { formatInr } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function AiLeadsModal({ leads, onClose }: { leads: AiLead[]; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-muted-foreground" />Brand Conversations</DialogTitle>
          <DialogDescription>Inbound brand inquiries pre-qualified using your rate card.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          {leads.map((l) => (
            <div key={l.id} className="rounded-xl border p-4">
              <div className="flex items-center justify-between"><span className="text-sm font-semibold">{l.brandName}</span><Badge variant="secondary">{l.status}</Badge></div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{l.summary}</p>
              <div className="mt-3 flex justify-between text-xs"><span className="text-muted-foreground">Proposed budget</span><span className="font-bold">{formatInr(l.proposedBudget)}</span></div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
