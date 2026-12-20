import { useState } from 'react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { getInitials } from '@/lib/format';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { ActiveCallRoom } from '../bookings.utils';

export function CallRoomModal({ room, onLeave }: { room: ActiveCallRoom; onLeave: () => void }) {
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(room.callType === 'video');
  return (
    <Dialog open onOpenChange={(o) => !o && onLeave()}>
      <DialogContent className="gap-0 border-white/10 bg-[#111111] p-0 text-white sm:max-w-xl" showCloseButton={false}>
        <DialogTitle className="sr-only">Call room with {room.clientName}</DialogTitle>
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div><div className="text-sm font-semibold">{room.clientName}</div><div className="text-[11px] text-white/75">{room.callType === 'video' ? '1:1 Video Call' : '1:1 Voice Call'} &middot; {room.durationMin} min &middot; {room.roomCode}</div></div>
          <Badge className="gap-1.5 bg-emerald-500/20 text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Connected</Badge>
        </div>
        <div className="flex flex-col items-center px-3 py-6 text-center sm:py-8">
          <Avatar className="size-20"><AvatarFallback className="bg-white/15 text-xl font-semibold text-white">{getInitials(room.clientName)}</AvatarFallback></Avatar>
          <p className="mt-3 text-sm font-medium text-white/90">Waiting for {room.clientName.split(' ')[0]} to join...</p>
          <p className="mt-1 text-xs text-white/75">{room.roomUrl}</p>
        </div>
        <div className="flex justify-center gap-3 border-t border-white/10 px-3 py-3">
          <Button size="icon-lg" aria-label={mic ? 'Mute microphone' : 'Unmute microphone'} onClick={() => setMic((m) => !m)} className={`size-11 rounded-full ${mic ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-destructive text-white hover:bg-destructive/90'}`}>{mic ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}</Button>
          {room.callType === 'video' && <Button size="icon-lg" aria-label={cam ? 'Turn off camera' : 'Turn on camera'} onClick={() => setCam((c) => !c)} className={`size-11 rounded-full ${cam ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-destructive text-white hover:bg-destructive/90'}`}>{cam ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}</Button>}
          <Button onClick={onLeave} className="h-11 gap-2 rounded-full bg-destructive px-5 font-semibold text-white hover:bg-destructive/90"><PhoneOff className="h-4 w-4" />Leave</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
