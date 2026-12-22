/**
 * DEMO-ONLY data. Used when VITE_API_URL is not set. Nothing here is sent anywhere.
 */
import type { BookingRequest, EnquiryRequest, SubmissionResult, TimeSlot } from '@/types';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

/** Deterministic pseudo-availability so the demo feels realistic without random flicker */
export async function getAvailability(date: string): Promise<TimeSlot[]> {
  await wait(450);
  const seed = [...date].reduce((a, c) => a + c.charCodeAt(0), 0);
  const isToday = date === new Date().toISOString().slice(0, 10);
  const nowH = new Date().getHours();
  return SLOTS.map((time, i) => ({
    time,
    available: (seed + i * 7) % 4 !== 0 && !(isToday && Number(time.slice(0, 2)) <= nowH),
  }));
}

const ref = (p: string) => `${p}-DEMO-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

export async function createBooking(_: BookingRequest): Promise<SubmissionResult> {
  await wait(1100);
  return { ok: true, status: 'received', reference: ref('BK'), demo: true };
}

export async function sendEnquiry(_: EnquiryRequest): Promise<SubmissionResult> {
  await wait(900);
  return { ok: true, status: 'received', reference: ref('EQ'), demo: true };
}
