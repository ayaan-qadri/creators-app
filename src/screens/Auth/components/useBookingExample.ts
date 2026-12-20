import { useState } from 'react';
import { Phone, Video } from 'lucide-react';
import { formatTime12h } from '@/lib/format';

export const calls = [
  { label: 'Video', Icon: Video, minutes: 30, price: 1500 },
  { label: 'Voice', Icon: Phone, minutes: 15, price: 800 },
];
export const slotTime = (minutes: number) => formatTime12h(Math.floor(minutes / 60) % 24 + ':' + minutes % 60) + (minutes >= 1440 ? ' (+1 day)' : '');

export function useBookingExample() {
  const [time, setTime] = useState(14 * 60);
  const [call, setCall] = useState(calls[0]);
  const [stage, setStage] = useState<'request' | 'confirmed' | 'declined'>('request');
  return { time, setTime, stage, setStage, call, setCall };
}

export type BookingExample = ReturnType<typeof useBookingExample>;
