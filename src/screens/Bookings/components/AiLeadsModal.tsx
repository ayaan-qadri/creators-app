import { Briefcase } from 'lucide-react';
import type { AiLead } from '@/types';
import { BrandConversations } from '@/components/BrandConversations';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function AiLeadsModal({ leads, onClose }: { leads: AiLead[]; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-muted-foreground" />Brand Conversations</DialogTitle>
          <DialogDescription>Sample inquiries with summaries, statuses and proposed budgets.</DialogDescription>
        </DialogHeader>
        <BrandConversations leads={leads} />
      </DialogContent>
    </Dialog>
  );
}
