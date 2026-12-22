/**
 * API integration layer. Every network call goes through here.
 * If VITE_API_URL is empty the app runs in an explicit demo mode (src/api/mock.ts)
 * and the UI says so — nothing is ever presented as a confirmed booking.
 *
 * Expected backend contract:
 *   GET  {API}/availability?date=YYYY-MM-DD   → { slots: { time: string; available: boolean }[] }
 *   POST {API}/bookings   (BookingRequest, header Idempotency-Key) → { reference: string; status: 'received' | 'confirmed' }
 *   POST {API}/enquiries  (EnquiryRequest)                         → { reference: string }
 */
import type { BookingRequest, EnquiryRequest, SubmissionResult, TimeSlot } from '@/types';
import * as mock from './mock';

const API = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';
export const isDemoMode = !API;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${API}${path}`, {
      ...init,
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...init?.headers },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(body?.message ?? `Request failed (${res.status})`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

const toError = (e: unknown): SubmissionResult => ({
  ok: false,
  error:
    e instanceof DOMException && e.name === 'AbortError'
      ? 'The request timed out. Please check your connection and try again.'
      : e instanceof Error
        ? e.message
        : 'Something went wrong. Please try again.',
});

export async function getAvailability(date: string): Promise<TimeSlot[]> {
  if (isDemoMode) return mock.getAvailability(date);
  const data = await request<{ slots: TimeSlot[] }>(`/availability?date=${encodeURIComponent(date)}`);
  return data.slots;
}

export async function createBooking(payload: BookingRequest, idempotencyKey: string): Promise<SubmissionResult> {
  try {
    if (isDemoMode) return await mock.createBooking(payload);
    const data = await request<{ reference: string; status: 'received' | 'confirmed' }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return { ok: true, status: data.status, reference: data.reference, demo: false };
  } catch (e) {
    return toError(e);
  }
}

export async function sendEnquiry(payload: EnquiryRequest): Promise<SubmissionResult> {
  try {
    if (isDemoMode) return await mock.sendEnquiry(payload);
    const data = await request<{ reference: string }>('/enquiries', { method: 'POST', body: JSON.stringify(payload) });
    return { ok: true, status: 'received', reference: data.reference, demo: false };
  } catch (e) {
    return toError(e);
  }
}
