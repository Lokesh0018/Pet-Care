import type { ReactNode } from 'react';
import { CircleAlert, Info, LoaderCircle } from 'lucide-react';
import { isDemoMode } from '@/api/client';

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error" role="alert">
      <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" /> {message}
    </p>
  );
}

export function DemoBanner({ what }: { what: string }) {
  if (!isDemoMode) return null;
  return (
    <div className="flex gap-3 rounded-2xl border border-honey/60 bg-honey/15 p-4 text-sm text-charcoal">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
      <p>
        <strong className="font-semibold">Demo mode.</strong> Online {what} isn't connected yet, so requests submitted here are not
        sent to anyone. {import.meta.env.DEV && 'Set VITE_API_URL in .env to connect your booking service.'}
      </p>
    </div>
  );
}

export function Spinner() {
  return <LoaderCircle className="h-5 w-5 animate-[spin_0.9s_linear_infinite]" aria-hidden="true" />;
}

export function Field({ label, htmlFor, children, optional, hint }: { label: string; htmlFor: string; children: ReactNode; optional?: boolean; hint?: string }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="field-label">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export const newKey = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
