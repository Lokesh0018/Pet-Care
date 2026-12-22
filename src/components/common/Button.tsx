import { useRef, type ReactNode, type MouseEventHandler } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useMagnetic } from '@/hooks/useMagnetic';

type Variant = 'primary' | 'light' | 'outline' | 'ghost' | 'honey' | 'sage' | 'glass';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  children: ReactNode;
  to?: string;
  href?: string;
  type?: 'button' | 'submit';
  onClick?: MouseEventHandler<HTMLElement>;
  variant?: Variant;
  size?: Size;
  /** Trailing icon; defaults to an arrow. Pass null for none. */
  icon?: ReactNode | null;
  leadingIcon?: ReactNode;
  magnetic?: boolean;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  external?: boolean;
  state?: unknown;
  ariaExpanded?: boolean;
  ariaControls?: string;
}

const variants: Record<Variant, string> = {
  primary: 'bg-forest text-cream hover:bg-forest-deep shadow-[0_10px_24px_-10px_rgb(23_75_42/0.7)]',
  light: 'bg-cream text-forest hover:bg-white shadow-[0_10px_24px_-12px_rgb(0_0_0/0.35)]',
  honey: 'bg-honey text-forest-deep hover:bg-[#f0c86c]',
  outline: 'border-2 border-forest/20 text-forest hover:border-forest hover:bg-forest/5',
  ghost: 'text-forest hover:bg-forest/8',
  // For use over photography / video
  sage: 'bg-sage text-forest-deep hover:bg-cream shadow-[0_14px_34px_-14px_rgb(0_0_0/0.55)] hover:scale-[1.03] transition-[background-color,scale,box-shadow]',
  glass: 'border border-cream/45 bg-white/10 text-cream backdrop-blur-md hover:border-cream hover:bg-cream hover:text-forest-deep',
};
const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-sm gap-2',
  md: 'h-12 px-6 text-[0.95rem] gap-2.5',
  lg: 'h-14 px-7 text-base gap-3',
};

export function Button({
  children, to, href, type = 'button', onClick, variant = 'primary', size = 'md', icon, leadingIcon,
  magnetic = false, disabled, className, ariaLabel, external, state, ariaExpanded, ariaControls,
}: ButtonProps) {
  const ref = useRef<HTMLElement>(null);
  useMagnetic(ref, magnetic && !disabled);

  const trailing = icon === null ? null : (icon ?? <ArrowRight className="h-4 w-4" aria-hidden="true" />);
  const cls = cn(
    'group relative inline-flex cursor-pointer select-none items-center justify-center overflow-hidden rounded-full font-display font-semibold transition-[background-color,border-color,color,box-shadow] duration-300 disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {leadingIcon && <span className="relative z-10 inline-flex">{leadingIcon}</span>}
      <span className="relative z-10">{children}</span>
      {trailing && (
        <span className="relative z-10 inline-flex transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-x-1">
          {trailing}
        </span>
      )}
    </>
  );

  if (to)
    return (
      <Link ref={ref as React.Ref<HTMLAnchorElement>} to={to} state={state} className={cls} aria-label={ariaLabel} onClick={onClick}>
        {content}
      </Link>
    );
  if (href)
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        className={cls}
        aria-label={ariaLabel}
        onClick={onClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} className={cls} aria-label={ariaLabel} aria-expanded={ariaExpanded} aria-controls={ariaControls} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  );
}
