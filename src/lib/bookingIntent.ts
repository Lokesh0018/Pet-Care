import { useSyncExternalStore } from 'react';

/** Lets any section pre-select a service or plan in the booking form before scrolling to it */
export interface BookingIntent { service?: string; plan?: string; n: number; }

let intent: BookingIntent = { n: 0 };
const subs = new Set<() => void>();

export function requestBooking(p: { service?: string; plan?: string }) {
  intent = { ...p, n: intent.n + 1 };
  subs.forEach((f) => f());
}

const subscribe = (cb: () => void) => {
  subs.add(cb);
  return () => { subs.delete(cb); };
};

export const useBookingIntent = () => useSyncExternalStore(subscribe, () => intent);
