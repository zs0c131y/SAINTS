'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Initial inline style: collapsed, with a fallback height until the real one is measured. */
export const expandableStyle = (collapsedGuess: number): CSSProperties =>
  ({ '--p': 0, '--c': collapsedGuess, '--full': 99999 }) as CSSProperties;

/** max-height of the clipping frame, driven by --p (0 collapsed, 1 open), --c and --full (px, unitless). */
export const FRAME_HEIGHT = 'max-h-[calc((var(--c)+(var(--full)-var(--c))*var(--p))*1px)]';

/**
 * One rAF-driven progress value (--p) animates the frame height and anything else bound to it. When folding up,
 * the page is scrolled by exactly the height that disappears, in the same frame, so the button stays put under
 * the pointer instead of the page jumping to the next section and back.
 */
export function useExpandable({ measureCollapsed, shiftExtra = 0 }: {
  /** Pixel height of the collapsed frame, measured from the content element. */
  measureCollapsed?: (content: HTMLElement) => number;
  /** Extra px of layout (e.g. a margin bound to --p) that also changes between collapsed and open. */
  shiftExtra?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pRef = useRef(0);
  const rafRef = useRef(0);
  const [open, setOpen] = useState(false);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (!root || !content) return;
    root.style.setProperty('--full', String(content.scrollHeight));
    if (measureCollapsed) root.style.setProperty('--c', String(measureCollapsed(content)));
  }, [measureCollapsed]);

  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const ro = new ResizeObserver(measure);
    ro.observe(content);
    return () => ro.disconnect();
  }, [measure]);
  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const toggle = useCallback(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (!root || !content) return;
    const next = !open;
    setOpen(next);
    cancelAnimationFrame(rafRef.current);
    measure();

    const from = pRef.current;
    const to = next ? 1 : 0;
    const full = content.scrollHeight;
    const collapsed = measureCollapsed ? measureCollapsed(content) : parseFloat(root.style.getPropertyValue('--c')) || 0;
    const perUnit = full - collapsed + shiftExtra; // layout px per unit of progress
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 0 : (next ? 750 : 650) * Math.abs(to - from);
    const startY = window.scrollY;
    const start = performance.now();

    const frame = (now: number) => {
      const t = duration === 0 ? 1 : Math.min(1, (now - start) / duration);
      const p = from + (to - from) * easeInOut(t);
      pRef.current = p;
      root.style.setProperty('--p', String(p));
      if (!next) window.scrollTo({ top: Math.max(0, startY + (p - from) * perUnit), behavior: 'instant' });
      if (t < 1) rafRef.current = requestAnimationFrame(frame);
    };
    rafRef.current = requestAnimationFrame(frame);
  }, [open, measure, measureCollapsed, shiftExtra]);

  return { rootRef, contentRef, open, toggle };
}
