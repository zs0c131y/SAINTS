'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const KEY = 'splash';
const LOGO = 'h-[clamp(44px,9vw,84px)] w-auto object-contain max-sm:h-auto max-sm:max-h-[30vh] max-sm:w-[min(68vw,280px)]';
const MIN_MS = 900;   // show the logos at least this long
const MAX_MS = 3000;  // never hold the page longer than this

/**
 * Once-per-session logo splash for the home page. The inline script in the root layout adds
 * `splash-on` to <html> before first paint when it has not been seen this session, so there is
 * no flash of the page underneath.
 */
export default function Splash() {
  const [gone, setGone] = useState(false);
  const [out, setOut] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('splash-on')) return;   // seen this session: the overlay stays display:none

    const t0 = Date.now();
    let done = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const hide = () => {
      if (done) return;
      done = true;
      setOut(true);
      try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked */ }
      timers.push(setTimeout(() => { setGone(true); root.classList.remove('splash-on'); }, 500));
    };
    const go = () => timers.push(setTimeout(hide, Math.max(0, MIN_MS - (Date.now() - t0))));

    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
    timers.push(setTimeout(hide, MAX_MS));
    return () => { timers.forEach(clearTimeout); window.removeEventListener('load', go); };
  }, []);

  if (gone) return null;
  return (
    <div
      data-slot="splash" data-out={out || undefined} aria-hidden="true"
      className="fixed inset-0 z-[9999] hidden items-center justify-center bg-white transition-[opacity,visibility] duration-[450ms] in-[.splash-on]:flex data-[out]:invisible data-[out]:opacity-0 motion-reduce:transition-none"
    >
      <div className="flex items-center gap-[clamp(14px,3vw,32px)] px-5 duration-600 fill-mode-both animate-in fade-in-0 slide-in-from-bottom-2 zoom-in-98 motion-reduce:animate-none max-sm:flex-col max-sm:gap-[22px] max-sm:px-6">
        <Image src="/assets/images/logos/christ_main_blue-gold.webp" width={400} height={128} alt="" className={LOGO} />
        <span className="w-px self-stretch bg-linear-to-b from-transparent via-primary-600 to-transparent opacity-35 max-sm:h-px max-sm:w-14 max-sm:self-center max-sm:bg-linear-to-r" />
        <Image src="/assets/images/logos/saints_main.webp" width={330} height={128} alt="" className={LOGO} />
      </div>
    </div>
  );
}
