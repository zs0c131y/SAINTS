import type { ComponentProps, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Small uppercase label with a gold rule in front, above section headings. */
export function Eyebrow({ className, light, ...p }: ComponentProps<'p'> & { light?: boolean }) {
  return (
    <p
      className={cn(
        'inline-flex items-center gap-3 text-xs font-semibold uppercase leading-[1.3] tracking-[0.14em] before:h-0.5 before:w-8 before:bg-current',
        light ? 'text-accent-400' : 'text-accent-600',
        className,
      )}
      {...p}
    />
  );
}

/** Section heading, set in the display face. `level` picks the visual scale, `as` the element. */
export function Heading({ as, level = 2, className, ...p }: ComponentProps<'h2'> & { as?: ElementType; level?: 2 | 3 }) {
  const Tag = as ?? (level === 2 ? 'h2' : 'h3');
  return (
    <Tag
      className={cn(
        'font-display font-medium text-primary-950 text-balance',
        level === 2 && 'mt-3.5 mb-6 text-[clamp(1.9rem,3.5vw,3rem)] leading-[1.08] tracking-[-0.02em] first:mt-0',
        level === 3 && 'text-[clamp(1.5rem,2.2vw,1.9rem)] leading-[1.15] tracking-[-0.014em]',
        className,
      )}
      {...p}
    />
  );
}

export function Lead({ className, ...p }: ComponentProps<'p'>) {
  return <p className={cn('mb-4 max-w-[62ch] text-[clamp(1.0625rem,1.3vw,1.25rem)] leading-[1.6] text-ink-soft text-pretty', className)} {...p} />;
}

export function BodyCopy({ className, ...p }: ComponentProps<'p'>) {
  return <p className={cn('mb-[18px] max-w-[68ch] leading-[1.7] text-muted-ink text-pretty', className)} {...p} />;
}

type SectionProps = { tone?: 'white' | 'paper' | 'navy'; id?: string; className?: string; children: ReactNode; containerClassName?: string };

/** Page band: consistent vertical rhythm, background tone and gutter-capped container. */
export function Section({ tone = 'white', containerClassName, className, children, ...p }: SectionProps) {
  return (
    <section
      className={cn('py-section', tone === 'paper' && 'bg-paper', tone === 'navy' && 'bg-primary-950 text-white', className)}
      {...p}
    >
      <div className={cn('container mx-auto', containerClassName)}>{children}</div>
    </section>
  );
}
