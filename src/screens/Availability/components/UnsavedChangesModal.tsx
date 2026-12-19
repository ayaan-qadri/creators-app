import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function UnsavedChangesModal({ currentTab, saving, onCancel, onDiscard, onSaveAndContinue }: {
  currentTab: 'availability' | 'pricing';
  saving: boolean;
  onCancel: () => void;
  onDiscard: () => void;
  onSaveAndContinue: () => void;
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onCancel()}>
      <DialogContent className="gap-4 p-5 sm:max-w-[360px]" showCloseButton={false}>
        <DialogHeader className="gap-1.5">
          <DialogTitle>Save changes to {currentTab}?</DialogTitle>
          <DialogDescription className="text-xs leading-relaxed">
            You changed your {currentTab === 'pricing' ? 'call pricing' : 'weekly hours'}. If you leave now, these changes won't be saved.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="outline" disabled={saving} onClick={onDiscard}>Discard</Button>
            <Button disabled={saving} onClick={onSaveAndContinue}>{saving ? 'Saving...' : 'Save and leave'}</Button>
          </div>
          <Button type="button" variant="ghost" size="xs" disabled={saving} onClick={onCancel} className="w-full text-xs text-muted-foreground hover:text-foreground">
            Keep editing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
