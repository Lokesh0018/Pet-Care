import { site } from '@/config/site';
import { cn } from '@/lib/cn';

const icons: Record<keyof typeof site.social, { label: string; svg: React.ReactNode }> = {
  instagram: {
    label: 'Instagram',
    svg: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  facebook: {
    label: 'Facebook',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
      </svg>
    ),
  },
  youtube: {
    label: 'YouTube',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />
      </svg>
    ),
  },
  x: {
    label: 'X',
    svg: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z" />
      </svg>
    ),
  },
};

export function SocialIcons({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const entries = (Object.keys(site.social) as (keyof typeof site.social)[]).filter((k) => site.social[k]);
  if (!entries.length) return null;
  return (
    <ul className={cn('flex gap-2', className)}>
      {entries.map((k) => (
        <li key={k}>
          <a
            href={site.social[k]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${site.name} on ${icons[k].label}`}
            className={cn(
              'grid h-11 w-11 place-items-center rounded-full transition-colors duration-200 [&>svg]:h-5 [&>svg]:w-5',
              tone === 'dark' ? 'bg-white/10 text-cream hover:bg-cream hover:text-walnut' : 'bg-white text-walnut shadow-[var(--shadow-soft)] hover:bg-walnut hover:text-cream',
            )}
          >
            {icons[k].svg}
          </a>
        </li>
      ))}
    </ul>
  );
}
