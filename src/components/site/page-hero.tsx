import type { Route } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Dark masthead for inner pages: breadcrumbs, a big display title, an optional lead and actions. */
export default function PageHero({
  crumbs, eyebrow, title, lead, actions, color, className,
}: {
  crumbs: { label: string; href?: Route }[];
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  /** A track colour to tint the glow with. */
  color?: string;
  className?: string;
}) {
  return (
    <section
      style={{ '--tc': color ?? '#f5b82e' } as React.CSSProperties}
      className={cn('on-dark grain relative overflow-hidden bg-ink pt-36 pb-16 text-white/75 sm:pt-44 md:pb-24', className)}
    >
      <div aria-hidden="true" className="absolute -top-40 -right-32 size-[40rem] rounded-full bg-(--tc) opacity-20 blur-3xl" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.09)_1px,transparent_0)] bg-size-[28px_28px] [mask-image:linear-gradient(180deg,#000,transparent_85%)]" />
      <div className="wrap relative">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs tracking-[0.12em] text-white/50 uppercase">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                {i > 0 && <ChevronRight className="size-3" aria-hidden="true" />}
                {c.href ? <Link href={c.href} className="transition-colors hover:text-white">{c.label}</Link> : <span aria-current="page" className="text-white/80">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="mt-10 font-mono text-xs tracking-[0.16em] text-(--tc) uppercase">{eyebrow}</p>}
        <h1 className={cn('max-w-4xl font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.98] tracking-[-0.015em] text-white [&_em]:text-(--tc)', eyebrow ? 'mt-4' : 'mt-10')}>{title}</h1>
        {lead && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 md:text-xl">{lead}</p>}
        {actions && <div className="mt-9 flex flex-wrap gap-3">{actions}</div>}
      </div>
    </section>
  );
}
