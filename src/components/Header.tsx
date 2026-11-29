'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Medal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import HeaderDesktopNav, { type NavTrack } from '@/components/site/header-desktop-nav';
import HeaderMobileMenu from '@/components/site/header-mobile-menu';
import { useActiveHref, useCollapsingHeader } from '@/components/site/header-hooks';
import { cn } from '@/lib/utils';

import '@/styles/shell.css';

export interface HeaderProps {
  tracks: NavTrack[];
  abstractDeadline: string;
  conferenceDates: string;
  /** Short label for the phone/tablet nav, e.g. "6–8 Jan 2027". */
  metaDates: string;
  contactEmail: string;
}

const logoLink = 'inline-flex min-w-0 flex-[0_1_auto] transition duration-300 ease-out hover:-translate-y-0.5 hover:scale-[1.03] motion-reduce:transition-none motion-reduce:hover:transform-none';
const logoImg = 'h-[clamp(30px,8.5vw,64px)] w-auto max-w-full object-contain';

/**
 * Sticky site header. The announcement bar and logo row slide away when scrolling down and return when
 * scrolling up (`data-collapsed`, see useCollapsingHeader); the navbar stays. It sits in the page flow,
 * so pages need no top padding to clear it.
 */
export default function Header({ tracks, abstractDeadline, conferenceDates, metaDates, contactEmail }: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const slidingRef = useRef<HTMLDivElement>(null);
  const [topbarClosed, setTopbarClosed] = useState(false);
  const activeHref = useActiveHref();
  useCollapsingHeader(headerRef, slidingRef);

  return (
    <>
      <div aria-hidden="true" className="shell-progress pointer-events-none fixed inset-x-0 top-0 z-60 h-[3px] bg-accent-500 motion-reduce:hidden" />

      <header
        ref={headerRef}
        data-collapsed="false"
        className="group/header sticky top-0 z-50 transition-transform duration-[550ms] ease-out will-change-transform data-[collapsed=true]:-translate-y-(--collapse-y) motion-reduce:transition-none"
      >
        <div ref={slidingRef}>
          {/* Announcement bar */}
          <div
            role="region" aria-label="Announcements"
            className={cn('grid bg-primary-950 text-xs text-white transition-[grid-template-rows,opacity] duration-400 ease-out', topbarClosed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr]')}
            inert={topbarClosed}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="container flex h-9 items-center gap-3">
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent-400/35 bg-accent-500/18 px-2.5 py-[3px] text-[10px] font-bold uppercase tracking-[0.08em] text-accent-400">
                  <span className="size-1.5 rounded-full bg-accent-400 animate-[shell-ping_1.8s_ease-out_infinite] motion-reduce:animate-none" /> Updates
                </span>

                <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_24px,#000_calc(100%-24px),transparent)]">
                  <div className="inline-flex animate-[shell-ticker_40s_linear_infinite] items-center gap-12 whitespace-nowrap will-change-transform hover:[animation-play-state:paused] motion-reduce:animate-none [&>span]:after:ml-12 [&>span]:after:inline-block [&>span]:after:size-[5px] [&>span]:after:rounded-full [&>span]:after:bg-accent-400 [&>span]:after:align-middle [&>span]:after:content-['']">
                    <span><strong>Abstract submission is open.</strong> Submit by <strong>{abstractDeadline}</strong>.</span>
                    <span><strong>Plenary speakers announced</strong> for all four tracks.</span>
                    <span><strong>Conference dates:</strong> <span>{conferenceDates}</span>, CHRIST (Deemed to be University), Bangalore</span>
                    <span><strong>Best Paper Awards</strong> across all four tracks.</span>
                  </div>
                </div>

                <button
                  type="button" aria-label="Close announcements bar" onClick={() => setTopbarClosed(true)}
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-white/70 outline-none transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X aria-hidden="true" className="size-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Logo row */}
          <div className="bg-white">
            <div className="container flex items-center justify-between gap-[clamp(8px,2.5vw,24px)] py-3">
              <a href="https://christuniversity.in/" target="_blank" rel="noopener" className={logoLink} aria-label="CHRIST (Deemed to be University), opens in a new tab">
                <Image src="/assets/images/logos/christ_main_blue-gold.webp" width={400} height={128} alt="CHRIST (Deemed to be University)" className={logoImg} priority />
              </a>
              <Link href="/" className={logoLink} aria-label="SAINTS 2027 home">
                <Image src="/assets/images/logos/saints_main.webp" width={330} height={128} alt="SAINTS 2027 Logo" className={logoImg} priority />
              </Link>
              <div className="flex min-w-0 flex-col items-end gap-0.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-600 max-[479px]:hidden">
                  <Medal aria-hidden="true" className="size-2.5 text-accent-500" /> Gold Sponsor
                </span>
                <Image src="/assets/images/logos/rsi-supports-research-gold-sponsor.webp" width={113} height={112} alt="RSI Supports Research, Gold Sponsor" className={logoImg} priority />
              </div>
            </div>
          </div>
        </div>

        {/* Navbar (always visible) */}
        <div className="relative border-t border-primary-600/10 bg-white/90 shadow-[0_1px_0_rgb(15_14_23/0.04),0_8px_24px_-12px_rgb(30_27_75/0.18)] backdrop-blur-[14px] backdrop-saturate-[1.8]">
          <div className="container flex h-16 items-center justify-between max-lg:gap-2.5">
            {/* Compact logo: appears once the logo row has slid away */}
            <Link
              href="/" aria-label="SAINTS 2027 home"
              className="-translate-x-2 invisible opacity-0 transition duration-300 ease-out max-lg:absolute max-lg:left-4 group-data-[collapsed=true]/header:visible group-data-[collapsed=true]/header:translate-x-0 group-data-[collapsed=true]/header:opacity-100 motion-reduce:transition-none"
            >
              <Image src="/assets/images/logos/saints_main.webp" width={330} height={128} alt="SAINTS 2027" className="h-9 w-auto object-contain" />
            </Link>

            {/* Event label on phones/tablets until the logo row slides away */}
            <span className="flex min-w-0 flex-col gap-[3px] leading-none group-data-[collapsed=true]/header:hidden lg:hidden">
              <b className="font-display text-[1.05rem] font-bold tracking-[0.01em] text-primary-950">SAINTS 2027</b>
              <span className="whitespace-nowrap text-[11px] font-medium tracking-[0.02em] text-gray-500 max-[359px]:hidden">{metaDates} &middot; Bangalore</span>
            </span>

            <HeaderDesktopNav tracks={tracks} activeHref={activeHref} />

            <div className="ml-auto flex items-center gap-2 sm:gap-3 lg:ml-0">
              <Button asChild className="max-lg:py-2.5 min-[360px]:max-lg:px-4 max-[359px]:px-3">
                <Link href="/abstract">
                  <span>Submit<span className="hidden sm:inline">&nbsp;Abstract</span></span>
                  <ArrowRight aria-hidden="true" data-arrow />
                </Link>
              </Button>
              <HeaderMobileMenu tracks={tracks} contactEmail={contactEmail} />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
