import { useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';
import { Button } from '@/components/ui/button';
import { DialogDescription, DialogTitle } from '@/components/ui/dialog';

const GUIDE = 0.75;

export function CropPhotoModal({ imageSrc, onClose }: { imageSrc: string; onClose: () => void }) {
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const setUser = useAuthStore((s) => s.setUser);

  // Preview coordinates are fractions of the square's width.
  const { width, height } = dimensions;
  const shortSide = Math.min(width, height) || 1;
  const scale = zoom / shortSide;
  function position(x: number, y: number, nextZoom = zoom) {
    const limit = (value: number, length: number) => {
      const max = Math.max(0, (length * nextZoom / shortSide - GUIDE) / 2);
      return Math.max(-max, Math.min(max, value));
    };
    setOffset({ x: limit(x, width), y: limit(y, height) });
  }

  const uploadMut = useMutation({
    mutationKey: ['upload-avatar'],
    mutationFn: async (_action: 'save' | 'retry') => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 400;
      const size = GUIDE / scale;
      const left = (width - size) / 2 - offset.x / scale;
      const top = (height - size) / 2 - offset.y / scale;
      canvas.getContext('2d')!.drawImage(image.current!, left, top, size, size, 0, 0, 400, 400);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Could not crop photo');
      const form = new FormData();
      form.append('avatar', blob, 'avatar.png');
      return apiFetch<{ user: User }>('/api/profile/avatar', { method: 'POST', body: form });
    },
    onSuccess: (r) => { setUser(r.user); toast.success('Profile photo updated!'); onClose(); },
  });

  const showFailure = uploadMut.isError || (uploadMut.isPending && uploadMut.variables === 'retry');

  return (
    <div className="grid gap-4 text-center">
      {showFailure ? (
        <>
          <DialogTitle className="text-xl font-bold">Upload failed</DialogTitle>
          <DialogDescription className="text-xs">Check your connection and try again.</DialogDescription>
          <div role="alert" className="mx-auto flex aspect-square w-full max-w-[max(10rem,calc(100dvh-16rem))] flex-col items-center justify-center gap-2 rounded-xl bg-muted text-xs font-medium">
            <span className="grid size-10 place-items-center rounded-full bg-background shadow-xs">
              <AlertTriangle className="size-5" />
            </span>
            {uploadMut.isPending ? 'Uploading…' : 'Upload failed'}
          </div>
        </>
      ) : (
        <>
          <DialogTitle className="text-xl font-bold">Crop your photo</DialogTitle>
          <DialogDescription className="text-xs">
            For best results, use a PNG or JPG image at least 300 × 300px.
          </DialogDescription>
        </>
      )}
      {/* Keep the image mounted so retry uses the same crop. */}
      <div hidden={showFailure} className="space-y-4">
        <div
          role="group"
          aria-label="Drag the photo or use arrow keys to reposition it inside the circle"
          tabIndex={0}
          autoFocus
          className="relative mx-auto grid aspect-square w-full max-w-[max(10rem,calc(100dvh-16rem))] touch-none place-items-center overflow-hidden rounded-xl bg-muted select-none focus-visible:outline-offset-2"
          style={{ cursor: failed ? 'default' : 'grab' }}
          onPointerDown={(e) => {
            if (!width || uploadMut.isPending || !e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const side = e.currentTarget.clientWidth;
            drag.current = { x: e.clientX / side - offset.x, y: e.clientY / side - offset.y };
          }}
          onPointerMove={(e) => {
            if (!drag.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const side = e.currentTarget.clientWidth;
            position(e.clientX / side - drag.current.x, e.clientY / side - drag.current.y);
          }}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={(e) => {
            if (uploadMut.isPending || !e.key.startsWith('Arrow')) return;
            e.preventDefault();
            const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
            const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
            position(offset.x + dx * 0.01, offset.y + dy * 0.01);
          }}
        >
          {failed ? <p role="alert">Couldn’t read this photo. Please choose another image.</p> : (
            <>
              <img
                ref={image}
                src={imageSrc}
                alt="Crop preview"
                onLoad={({ currentTarget: img }) => setDimensions({ width: img.naturalWidth, height: img.naturalHeight })}
                onError={() => setFailed(true)}
                className="pointer-events-none absolute max-w-none -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: width * scale * 100 + '%', height: height * scale * 100 + '%',
                  left: (0.5 + offset.x) * 100 + '%', top: (0.5 + offset.y) * 100 + '%',
                }}
              />
              <div
                className="pointer-events-none relative aspect-square rounded-full shadow-[0_0_0_100vmax_rgb(0_0_0/20%)] outline-2 outline-white"
                style={{ width: GUIDE * 100 + '%' }}
              />
            </>
          )}
        </div>
        <div className="flex items-center gap-3 text-muted-foreground">
          <ImageIcon className="size-3.5" />
          <input
            type="range" aria-label="Zoom" min={GUIDE} max={2.2} step={0.01} value={zoom}
            disabled={!width || uploadMut.isPending}
            onChange={(e) => {
              const next = e.target.valueAsNumber;
              position(offset.x * next / zoom, offset.y * next / zoom, next);
              setZoom(next);
            }}
            className="h-5 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent accent-zinc-300 [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-zinc-200 [&::-webkit-slider-thumb]:-mt-1.5 [&::-moz-range-track]:bg-zinc-200"
          />
          <ImageIcon className="size-4.5" />
        </div>
      </div>
      <div className="grid grid-cols-[1fr_1.3fr] gap-3">
        <Button type="button" variant="ghost" disabled={uploadMut.isPending} onClick={onClose} className="h-11 text-muted-foreground">Cancel</Button>
        <Button type="button" disabled={!width || uploadMut.isPending} onClick={() => uploadMut.mutate(showFailure ? 'retry' : 'save')} className="h-11 rounded-lg">
          {uploadMut.isPending ? 'Uploading…' : uploadMut.isError ? 'Try Again' : 'Save Photo'}
        </Button>
      </div>
    </div>
  );
}
