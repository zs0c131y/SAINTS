import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import { Fragment, type ReactNode } from 'react';
import { Eyebrow } from '@/components/site/typography';
import { cn } from '@/lib/utils';

/** Hero art shared by the home page and the inner-page heroes. */
export function HeroBackdrop() {
  return (
    <>
      <Image
        src="/assets/images/website-assets/hero-section-1280.webp"
        alt="" width={1920} height={1200} priority fetchPriority="high" sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Navy under the text, clearing to the right so the photo shows. */}
      <div className="absolute inset-0 max-md:bg-primary-950/72 md:bg-[linear-gradient(90deg,rgb(8_19_48/0.88)_0%,rgb(8_19_48/0.66)_45%,rgb(8_19_48/0.3)_100%)]" />
      <div className="absolute right-0 bottom-0 left-0 h-1 bg-accent-500" />
    </>
  );
}

export interface Crumb { label: string; href?: Route }

interface Props {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  actions?: ReactNode;
  /** Fade the hero text in (registration / abstract pages). */
  reveal?: boolean;
}

/** Inner-page hero: breadcrumb, eyebrow, title, optional lead and action buttons. */
export default function PageHero({ crumbs, eyebrow, title, lead, actions, reveal }: Props) {
  const r = reveal ? 'reveal' : undefined;
  return (
    <section id="page-hero" className="relative -mt-(--header-h) overflow-hidden bg-primary-950 pt-(--header-h) text-white">
      <HeroBackdrop />
      <div className="relative z-10 container mx-auto py-section">
        <nav className="flex gap-2.5 text-[0.8125rem] text-white/60" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <Fragment key={c.label}>
              {i > 0 && <span aria-hidden="true">/</span>}
              {c.href ? <Link href={c.href} className="text-white/85 transition-colors hover:text-accent-400">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </Fragment>
          ))}
        </nav>
        <Eyebrow light className={cn('mt-6', r)}>{eyebrow}</Eyebrow>
        <h1 className={cn('mt-4 mb-4 font-display text-[clamp(2.25rem,4.6vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.02em] text-white text-balance', r)}>{title}</h1>
        {lead && <p className={cn('mb-8 max-w-3xl text-lg text-white/80', r)}>{lead}</p>}
        {actions && <div className={cn('flex flex-col gap-3 sm:flex-row', r)}>{actions}</div>}
      </div>
    </section>
  );
}
