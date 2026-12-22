import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The countdown to the next item in an auto-rotating set, drawn as a bar that fills up. Its CSS animation
 * is the timer: it pauses with `running` and calls `onDone` when full. Give it a `key` of the current item
 * so it starts again from empty whenever the item changes. Renders nothing when rotation is off.
 */
export function AutoProgress({ enabled, running, duration, onDone, className }: { enabled: boolean; running: boolean; duration: number; onDone: () => void; className?: string }) {
  if (!enabled) return null;
  return (
    <span
      aria-hidden="true"
      className={cn('auto-progress pointer-events-none absolute block origin-left', className)}
      style={{ animationDuration: `${duration}ms`, animationPlayState: running ? 'running' : 'paused' }}
      onAnimationEnd={onDone}
    />
  );
}

/** Pause / play for automatic rotation (WCAG 2.2.2: moving content must be pausable) */
export function AutoToggle({ stopped, onToggle, what, className }: { stopped: boolean; onToggle: () => void; what: string; className?: string }) {
  const Icon = stopped ? Play : Pause;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={stopped ? `Play automatic ${what} rotation` : `Pause automatic ${what} rotation`}
      className={cn('grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors duration-200', className)}
    >
      <Icon className="h-4 w-4 fill-current" aria-hidden="true" />
    </button>
  );
}
