import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Visible only in development — reminds the owner to supply real business data */
export function DevNote({ children, className }: { children: ReactNode; className?: string }) {
  if (!import.meta.env.DEV) return null;
  return (
    <p className={cn('rounded-xl border border-dashed border-honey bg-[#fff4d6] px-3 py-2 text-xs text-charcoal', className)}>
      <strong className="font-semibold">Dev note:</strong> {children}
    </p>
  );
}
