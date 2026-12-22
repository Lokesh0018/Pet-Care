import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface Props {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  id?: string;
  as?: 'h1' | 'h2';
}

/** Headings render each line in a mask so GSAP can reveal them line-by-line */
export function SectionHeading({ eyebrow, title, subtitle, align = 'center', className, id, as: Tag = 'h2' }: Props) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)} data-heading>
      {eyebrow && (
        <p className="eyebrow mb-5" data-reveal>
          {eyebrow}
        </p>
      )}
      <Tag id={id} className="h-section text-balance">
        {lines.map((line, i) => (
          <span key={i} className="line-mask">
            <span>{line}</span>
          </span>
        ))}
      </Tag>
      {subtitle && (
        <p className="lead mt-4 text-pretty" data-reveal>
          {subtitle}
        </p>
      )}
    </div>
  );
}
