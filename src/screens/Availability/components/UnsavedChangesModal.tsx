import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function UnsavedChangesModal({ currentTab, saving, onCancel, onDiscard, onSaveAndContinue }: {
  currentTab: 'availability' | 'pricing'; saving: boolean; onCancel: () => void; onDiscard: () => void; onSaveAndContinue: () => void;
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onCancel()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Unsaved changes</DialogTitle>
          <DialogDescription>You have unsaved changes to your {currentTab}. Do you want to save them before leaving?</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button variant="outline" disabled={saving} onClick={onDiscard}>Discard</Button>
          <Button disabled={saving} onClick={onSaveAndContinue}>{saving ? 'Saving…' : 'Save & continue'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
