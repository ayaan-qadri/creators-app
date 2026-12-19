import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Upload, ZoomIn, ZoomOut } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';

export function CropPhotoModal({ imageSrc, onClose }: { imageSrc: string; onClose: () => void }) {
  const [zoom, setZoom] = useState(1.05);
  const setUser = useAuthStore((s) => s.setUser);
  const uploadMut = useMutation({
    mutationFn: async () => {
      const img = new Image(); img.src = imageSrc;
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      const c = document.createElement('canvas'); c.width = 400; c.height = 400;
      const min = Math.min(img.width, img.height), size = min / zoom;
      c.getContext('2d')!.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 400, 400);
      const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png', 0.92));
      const form = new FormData(); form.append('avatar', blob, 'avatar.png');
      return apiFetch<{ user: User }>('/api/profile/avatar', { method: 'POST', body: form });
    },
    onSuccess: (r) => { setUser(r.user); toast.success('Profile photo updated!'); onClose(); },
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Crop Photo</DialogTitle></DialogHeader>
        <div className="mx-auto my-2 flex h-56 w-56 items-center justify-center overflow-hidden rounded-full bg-muted ring-2 ring-border">
          <img src={imageSrc} alt="Crop preview" className="h-full w-full object-cover" style={{ transform: `scale(${zoom})` }} />
        </div>
        <div className="mt-2 flex items-center gap-3">
          <ZoomOut className="h-4 w-4 text-muted-foreground" />
          <Slider min={1} max={2.2} step={0.05} value={[zoom]} onValueChange={([v]) => setZoom(v)} className="flex-1" />
          <ZoomIn className="h-4 w-4 text-muted-foreground" />
        </div>
        {uploadMut.error && <p className="text-center text-xs text-destructive">{uploadMut.error.message}</p>}
        <div className="mt-4 flex gap-2.5">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button disabled={uploadMut.isPending} onClick={() => uploadMut.mutate()} className="flex-1 gap-1.5">
            <Upload className="h-3.5 w-3.5" />{uploadMut.isPending ? 'Uploading…' : 'Save Photo'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
