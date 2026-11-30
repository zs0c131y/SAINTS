import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Small mono label above a heading, with a gold tick. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('inline-flex items-center gap-3 font-mono text-xs font-medium tracking-[0.16em] text-signal-deep uppercase', className)}>
      <span aria-hidden="true" className="h-px w-8 bg-current" />
      {children}
    </p>
  );
}

type Tone = 'paper' | 'white' | 'ink';

const TONES: Record<Tone, string> = {
  paper: 'bg-paper',
  white: 'bg-white',
  ink: 'on-dark grain relative overflow-hidden bg-ink text-white/75',
};

/** A full-width band with the site's vertical rhythm. `ink` flips the text colours for dark sections. */
export function Section({
  id, tone = 'paper', className, containerClassName, children,
}: { id?: string; tone?: Tone; className?: string; containerClassName?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn('py-section', TONES[tone], className)}>
      <div className={cn('wrap', tone === 'ink' && 'relative', containerClassName)}>{children}</div>
    </section>
  );
}

/** Eyebrow, display heading and optional lead. Use `serif` words via <em> in the title for the italic accent. */
export function SectionHead({
  eyebrow, title, lead, tone = 'light', className, action,
}: { eyebrow?: string; title: ReactNode; lead?: ReactNode; tone?: 'light' | 'dark'; className?: string; action?: ReactNode }) {
  const dark = tone === 'dark';
  return (
    <div className={cn('mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-3xl">
        {eyebrow && <Eyebrow className={cn('mb-5', dark && 'text-signal')}>{eyebrow}</Eyebrow>}
        <h2 className={cn('font-display text-[clamp(2.5rem,5.5vw,4.5rem)] leading-[1.02] tracking-[-0.01em] [&_em]:text-signal-deep', dark ? 'text-white [&_em]:text-signal' : 'text-ink')}>
          {title}
        </h2>
        {lead && <p className={cn('mt-5 max-w-2xl text-lg leading-relaxed', dark ? 'text-white/65' : 'text-body')}>{lead}</p>}
      </div>
      {action}
    </div>
  );
}
