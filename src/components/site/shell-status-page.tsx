import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const frame = 'mx-auto w-[min(100%-3rem,72rem)] max-[760px]:w-[min(100%-2rem,32rem)]';
const rule = 'border-[#ded9cb]';

/** The primary action ("Back to home", "Try again"). Style a <Link> or <button> with it. */
export const statusAction = 'inline-flex min-h-12 items-center gap-[0.65rem] rounded-[0.35rem] bg-primary-950 px-[1.15rem] py-2.5 font-semibold text-white outline-none transition-colors hover:bg-primary-700 focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-4 [&>span]:text-accent-400';

interface Props {
  code: string;
  title: string;
  lead: string;
  action: ReactNode;
  shortcuts: { href: Route; label: string }[];
  /** 404 page: logo masthead, illustration and a support line. */
  full?: { supportEmail: string };
}

/** Standalone status page (404 / error). Lives outside the site layout, so it brings its own frame. */
export default function StatusPage({ code, title, lead, action, shortcuts, full }: Props) {
  return (
    <div className="min-h-screen bg-[#f8f6f0] font-sans text-primary-950">
      {full && (
        <header className={cn('border-b', rule)}>
          <div className={cn(frame, 'flex min-h-[4.75rem] items-center gap-[clamp(0.75rem,2vw,1.4rem)] max-[760px]:min-h-[3.75rem]')}>
            <a href="https://christuniversity.in/" target="_blank" rel="noopener" aria-label="CHRIST (Deemed to be University), opens in a new tab">
              <Image src="/assets/images/logos/christ_main_blue-gold.webp" alt="" width={400} height={128} className="block h-auto w-[clamp(6.25rem,24vw,8.125rem)]" />
            </a>
            <Link href="/" aria-label="SAINTS 2027 home" className={cn('border-l pl-[clamp(0.75rem,2vw,1.4rem)]', rule)}>
              <Image src="/assets/images/logos/saints_main.webp" alt="" width={330} height={128} className="block h-auto w-[clamp(6.25rem,24vw,8.125rem)]" />
            </Link>
          </div>
        </header>
      )}

      <main aria-labelledby="page-title" className={cn(frame, 'grid grid-cols-2 items-center gap-[clamp(2rem,6vw,6rem)] py-[clamp(2.75rem,5.8vw,5rem)] max-[760px]:grid-cols-1 max-[760px]:gap-6 max-[760px]:pt-8 max-[760px]:pb-[1.4rem]')}>
        <div>
          <h1 id="page-title" className="font-display text-[clamp(2.75rem,5.5vw,5rem)] font-bold leading-[0.98] tracking-[-0.04em] text-balance">
            <span className="mb-[1.15rem] block w-fit border-b-[3px] border-accent-400 pb-[0.2em] text-[clamp(5rem,9vw,8.5rem)] leading-[0.75] tracking-[-0.045em] text-primary-700 max-[760px]:mb-[0.85rem]">{code}</span>
            {title}
          </h1>
          <p className="mt-[1.15rem] mb-[1.7rem] max-w-[32ch] text-[clamp(1rem,1.6vw,1.125rem)] leading-[1.65] text-[#484e5d] max-[760px]:mt-3 max-[760px]:mb-[1.2rem]">{lead}</p>
          {action}
          <nav aria-label="Conference links" className={cn('mt-[1.65rem] border-t max-[760px]:mt-[1.15rem]', rule)}>
            <ul className="mt-[0.6rem] flex flex-wrap gap-x-[1.2rem] max-[760px]:mt-[0.3rem]">
              {shortcuts.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="inline-flex min-h-11 items-center gap-[0.3rem] text-[0.9375rem] font-semibold underline-offset-[0.25em] outline-none hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-primary-600">
                    {s.label} <span aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {full && (
          <figure aria-hidden="true" className="relative m-0 overflow-hidden rounded-xl bg-[#081226] after:pointer-events-none after:absolute after:inset-3.5 after:rounded-[0.35rem] after:border after:border-accent-400/50 after:content-[''] max-[760px]:after:inset-2.5">
            <Image src="/assets/images/website-assets/404-microscope.webp" width={1000} height={1000} alt="" className="block aspect-square h-auto w-full object-contain" />
          </figure>
        )}
      </main>

      {full && (
        <footer className={cn(frame, 'border-t pt-[1.15rem] pb-6 text-sm leading-[1.7] text-[#484e5d]', rule)}>
          <p>Need help? <a href={`mailto:${full.supportEmail}`} className="font-semibold underline underline-offset-[0.18em] [overflow-wrap:anywhere]">{full.supportEmail}</a></p>
        </footer>
      )}
    </div>
  );
}
