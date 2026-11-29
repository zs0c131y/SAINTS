'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { usePathname } from 'next/navigation';

/** Section ids on the home page and the nav link each one lights up. */
const SECTION_LINKS: Record<string, string> = { hero: '/', about: '/#about', publications: '/#publications', schedule: '/#schedule', gallery: '/#gallery' };

/** The href of the current nav item: the page we are on, or (on the home page) the section in view. */
export function useActiveHref(): string {
  const pathname = usePathname();
  const [section, setSection] = useState('/');

  useEffect(() => {
    if (pathname !== '/') return;

    // Keep the address bar free of #fragments once the scroll has landed.
    const clearHash = () => {
      if (!location.hash || !document.getElementById(location.hash.slice(1))) return;
      history.replaceState(history.state, '', '/' + location.search);
    };
    const raf = requestAnimationFrame(clearHash);
    window.addEventListener('hashchange', clearHash);

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const link = entry.isIntersecting ? SECTION_LINKS[entry.target.id] : undefined;
        if (link) setSection(link);
      }
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('section[id]').forEach((s) => io.observe(s));

    return () => { cancelAnimationFrame(raf); window.removeEventListener('hashchange', clearHash); io.disconnect(); };
  }, [pathname]);

  return pathname === '/' ? section : pathname;
}

const COLLAPSE_AT = 16;   // px scrolled before the logo row may slide away
const DOWN_DISTANCE = 3;  // px of downward travel that collapses it
const UP_DISTANCE = 28;   // px of upward travel that brings it back (hysteresis stops flicker)

/**
 * Slides the logo row out of view when scrolling down and back when scrolling up. It only flips
 * `data-collapsed` on the header (styling reacts to it) and keeps `--collapse-y` in sync with the
 * height that slides away, so React never re-renders on scroll.
 */
export function useCollapsingHeader(headerRef: RefObject<HTMLElement | null>, slidingRef: RefObject<HTMLElement | null>) {
  const pathname = usePathname();
  const collapsed = useRef(false);

  useEffect(() => {
    const header = headerRef.current;
    const sliding = slidingRef.current;
    if (!header || !sliding) return;

    const measure = () => {
      header.style.setProperty('--collapse-y', `${sliding.offsetHeight}px`);
      // Full expanded height: heroes pull up under the translucent navbar by this much.
      document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sliding);
    ro.observe(header);

    let lastY = window.scrollY;
    let travelled = 0;
    let ticking = false;
    const set = (v: boolean) => {
      if (v === collapsed.current) return;
      collapsed.current = v;
      header.dataset.collapsed = String(v);
    };
    const frame = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      const dy = y - lastY;
      if (y <= 8) { set(false); travelled = 0; }
      else if (dy !== 0) {
        if ((dy > 0) !== (travelled > 0)) travelled = 0;
        travelled += dy;
        if (travelled > DOWN_DISTANCE && y > COLLAPSE_AT) set(true);
        else if (travelled < -UP_DISTANCE) set(false);
      }
      lastY = y;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

    frame();
    // Keyboard focus inside the logo row brings it back, so focus is never on an off-screen control.
    const onFocusIn = () => set(false);
    sliding.addEventListener('focusin', onFocusIn);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); sliding.removeEventListener('focusin', onFocusIn); ro.disconnect(); };
  }, [headerRef, slidingRef, pathname]);
}
