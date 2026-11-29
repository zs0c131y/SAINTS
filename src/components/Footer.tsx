import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import { SquareArrowOutUpRight } from 'lucide-react';
import { BRAND_ICONS } from '@/components/brand-icons';
import { CONTACT_EMAIL, SCHOOL_URL, SOCIALS, VENUE_MAP } from '@/lib/site';
import { dateText, fillOptions, getFaqs, getOptions, getPlaces } from '@/lib/content';
import { sanitize } from '@/lib/sanitize';

const heading = 'mb-4 text-xs font-bold uppercase leading-normal tracking-[0.16em] text-white';
const footLink = 'transition-colors hover:text-accent-400 focus-visible:text-accent-400 focus-visible:outline-none focus-visible:underline';
const goldLink = 'border-b border-accent-500 transition-colors hover:text-accent-400';

const NAV: { href: Route; label: string; needs?: 'places' | 'faqs' }[] = [
  { href: '/#about', label: 'About' },
  { href: '/#speakers', label: 'Tracks & speakers' },
  { href: '/#schedule', label: 'Schedule' },
  { href: '/#gallery', label: 'Gallery' },
  { href: '/registration', label: 'Registration & fees' },
  { href: '/committee', label: 'Organizing committee' },
  { href: '/#visit', label: 'Places to visit', needs: 'places' },
  { href: '/#faq', label: 'FAQs', needs: 'faqs' },
];

export default async function Footer() {
  const [options, conferenceDates, places, faqs] = await Promise.all([
    getOptions(),
    dateText('Conference Dates', '6–8 January 2027'),
    getPlaces(),
    getFaqs(),
  ]);
  const footerText = options.footer_text ? sanitize(fillOptions(options.footer_text, options)) : '';
  const show = { places: places.length > 0, faqs: faqs.length > 0 };

  return (
    <footer className="bg-primary-950 text-sm text-white/70">
      <div className="container grid gap-10 py-[calc(var(--spacing-section)*0.6)] md:grid-cols-4">
        <div className="md:col-span-2">
          <a
            href="https://christuniversity.in/" target="_blank" rel="noopener" aria-label="CHRIST (Deemed to be University), opens in a new tab"
            className="inline-flex transition duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:transform-none"
          >
            <Image src="/assets/images/logos/CULOGO25_White.webp" width={331} height={112} alt="CHRIST (Deemed to be University)" className="mb-5 h-14 w-auto" />
          </a>
          <p className="max-w-sm leading-relaxed">
            SAINTS 2027, the International Conference on Scientific Advances in Natural &amp; Technological Sciences, is organised by the{' '}
            <a href={SCHOOL_URL} target="_blank" rel="noopener" className={goldLink}>School of Sciences</a>.
          </p>

          <p className={`${heading} mt-8`}>Follow CHRIST (Deemed to be University)</p>
          <ul className="flex flex-wrap gap-2.5">
            {SOCIALS.map((s) => {
              const Icon = BRAND_ICONS[s.icon];
              return (
                <li key={s.label}>
                  <a
                    href={s.href} target="_blank" rel="noopener" aria-label={`${s.label}, opens in a new tab`}
                    className="inline-flex size-[38px] items-center justify-center rounded-full border border-white/25 text-[15px] text-white/85 outline-none transition-colors hover:border-accent-400 hover:bg-accent-400/10 hover:text-accent-400 focus-visible:border-accent-400 focus-visible:bg-accent-400/10 focus-visible:text-accent-400 focus-visible:ring-2 focus-visible:ring-accent-400"
                  >
                    <Icon />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav aria-label="Conference">
          <p className={heading}>Conference</p>
          <ul className="space-y-2.5">
            {NAV.filter((n) => !n.needs || show[n.needs]).map((n) => (
              <li key={n.href}><Link href={n.href} className={footLink}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <p className={heading}>Venue</p>
          <a href={VENUE_MAP} target="_blank" rel="noopener" className={`${footLink} block leading-relaxed`}>
            CHRIST (Deemed to be University),<br />Bangalore, India <SquareArrowOutUpRight aria-hidden="true" className="ml-1 inline size-2.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="mt-3">{conferenceDates}</p>

          <p className={`${heading} mt-8`}>Contact</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className={footLink}>{CONTACT_EMAIL}</a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col gap-3 py-5 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          {footerText
            ? <span dangerouslySetInnerHTML={{ __html: footerText }} />
            : <span>&copy; 2027 SAINTS Organizing Committee. All rights reserved.</span>}
          <span>
            Designed &amp; developed by{' '}
            <a href="https://adarshg.dev" target="_blank" rel="noopener" className={`${goldLink} font-semibold text-white/85`}>Adarsh Gupta</a> and{' '}
            <a href="https://abhinavjain.dev" target="_blank" rel="noopener" className={`${goldLink} font-semibold text-white/85`}>Abhinav Jain</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
