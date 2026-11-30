import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { BRAND_ICONS } from '@/components/brand-icons';
import { CONTACT_EMAIL, LEGACY_EDITIONS, SCHOOL_URL, SOCIALS, VENUE_MAP } from '@/lib/site';

const COLUMNS: { title: string; links: { href: Route | string; label: string; external?: boolean }[] }[] = [
  {
    title: 'Conference',
    links: [
      { href: '/#about', label: 'About' },
      { href: '/#tracks', label: 'Tracks' },
      { href: '/speakers', label: 'Speakers' },
      { href: '/#programme', label: 'Programme' },
      { href: '/committee', label: 'Committee' },
    ],
  },
  {
    title: 'Take part',
    links: [
      { href: '/abstract', label: 'Submit an abstract' },
      { href: '/registration', label: 'Registration & fees' },
      { href: '/#dates', label: 'Key dates' },
      { href: '/#faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Elsewhere',
    links: [
      { href: SCHOOL_URL, label: 'School of Sciences', external: true },
      { href: VENUE_MAP, label: 'Venue on the map', external: true },
      ...LEGACY_EDITIONS.map((e) => ({ href: e.href, label: `${e.label} site`, external: true })),
    ],
  },
];

export default function Footer({ dates }: { dates: string }) {
  return (
    <footer className="on-dark grain relative overflow-hidden bg-ink text-white/70">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-72 left-1/2 size-[56rem] -translate-x-1/2 rounded-full bg-signal/10 blur-3xl" />
      <div className="wrap relative pt-20 pb-10">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <p className="font-display text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] text-white">
              Discovery to <em className="text-signal">scalable</em> solutions.
            </p>
            <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed">
              The International Conference on Scientific Advances in Natural &amp; Technological Sciences. {dates}, CHRIST (Deemed to be University), Bangalore.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-white/15 px-5 py-3 text-sm text-white transition-colors hover:border-signal hover:text-signal">
              <Mail className="size-4" aria-hidden="true" /> {CONTACT_EMAIL}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {COLUMNS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h2 className="font-mono text-[0.6875rem] font-medium tracking-[0.16em] text-white/40 uppercase">{c.title}</h2>
                <ul className="mt-5 grid gap-3 text-[0.95rem]">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-white/75 transition-colors hover:text-white">
                          {l.label} <ArrowUpRight className="size-3.5 opacity-50" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link href={l.href as Route} className="text-white/75 transition-colors hover:text-white">{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t border-white/10 pt-8">
          <div className="flex items-center gap-5">
            <a href="https://christuniversity.in/" target="_blank" rel="noopener" aria-label="CHRIST (Deemed to be University)">
              <Image src="/assets/images/logos/CULOGO25_White.webp" alt="" width={330} height={110} className="h-10 w-auto" />
            </a>
            <p className="text-sm">&copy; 2027 SAINTS · School of Sciences, CHRIST (Deemed to be University)</p>
          </div>
          <ul className="flex items-center gap-1.5">
            {SOCIALS.map(({ label, href, icon }) => {
              const Icon = BRAND_ICONS[icon];
              return (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener" aria-label={label} className="grid size-10 place-items-center rounded-full border border-white/12 text-white/70 transition-colors hover:border-signal hover:text-signal">
                    <Icon className="size-4" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
