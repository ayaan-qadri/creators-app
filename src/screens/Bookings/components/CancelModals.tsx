import { formatInr } from '@/lib/format';
import type { Booking } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function ConfirmCancelModal({ mode, booking, upcomingCount, expectedEarnings, busy, onClose, onConfirm }: {
  mode: 'single' | 'all'; booking?: Booking; upcomingCount: number; expectedEarnings: number; busy: boolean; onClose: () => void; onConfirm: () => void;
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{mode === 'all' ? `Cancel all ${upcomingCount} upcoming calls?` : `Cancel call with ${booking?.clientName}?`}</DialogTitle>
          <DialogDescription>
            {mode === 'all'
              ? <>Every caller will be notified and refunded <strong className="text-foreground">{formatInr(expectedEarnings)}</strong> in full. This cannot be undone.</>
              : `${booking?.clientName} will be notified immediately and refunded ${formatInr(booking?.priceInr || 0)} in full.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button variant="outline" onClick={onClose}>{mode === 'all' ? 'Keep calls' : 'Keep call'}</Button>
          <Button disabled={busy} onClick={onConfirm} className="bg-destructive text-white hover:bg-destructive/90">{busy ? 'Cancelling...' : mode === 'all' ? 'Cancel all calls' : 'Cancel & refund'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
