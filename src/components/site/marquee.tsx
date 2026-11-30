import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** An endless horizontal ticker. Pure CSS; it stops on hover and when the user prefers reduced motion. */
export default function Marquee({
  children, reverse, className, gap = 'gap-12',
}: { children: ReactNode; reverse?: boolean; className?: string; gap?: string }) {
  return (
    <div className={cn('group/marquee flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]', className)}>
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden={i === 1 || undefined}
          className={cn(
            'flex min-w-full shrink-0 items-center justify-around motion-reduce:animate-none group-hover/marquee:[animation-play-state:paused]',
            reverse ? 'animate-marquee-reverse' : 'animate-marquee',
            gap,
            'pr-12',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
