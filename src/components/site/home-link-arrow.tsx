import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Text link with a gold underline and an arrow that eases out on hover. */
export function LinkArrow({ className, children, ...p }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        'inline-flex items-center gap-2 border-b-2 border-accent-500 pb-0.5 text-[0.9375rem] font-semibold text-primary-700 transition-[gap,color] duration-300 ease-out hover:gap-3.5 hover:text-primary-950',
        className,
      )}
      {...p}
    >
      {children}
      <ArrowRight className="size-3 text-accent-600" aria-hidden="true" />
    </Link>
  );
}

/** Inline text link: inherits colour, with a thin gold underline. */
export const INLINE_LINK = 'border-b border-accent-500 transition-colors hover:text-primary-700';
