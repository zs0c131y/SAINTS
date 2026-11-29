'use client';

import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { expandableStyle, FRAME_HEIGHT, useExpandable } from '@/components/site/use-expandable';
import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  /** How many children show while collapsed. */
  limit: number;
  children: ReactNode;
}

type WithClass = { className?: string; inert?: boolean };

/**
 * Shows the first `limit` children; a button animates the rest open. Every child is in the server-rendered
 * HTML (the extras are only clipped), so nothing is lost for search engines; clipped ones are `inert`.
 */
export default function Collapsible({ className, limit, children }: Props) {
  const items = Children.toArray(children);
  const measureCollapsed = (content: HTMLElement) => {
    const grid = content.firstElementChild as HTMLElement | null;
    const kids = grid ? Array.from(grid.children).slice(0, limit) : [];
    return kids.reduce((m, el) => Math.max(m, (el as HTMLElement).offsetTop + (el as HTMLElement).offsetHeight), 0) || 280;
  };
  const { rootRef, contentRef, open, toggle } = useExpandable({ measureCollapsed });
  const expandable = items.length > limit;

  if (!expandable) return <div className={className}>{items}</div>;

  return (
    <div ref={rootRef} style={expandableStyle(280)}>
      <div className={cn('-m-1 overflow-hidden p-1 [overflow-anchor:none] [@media(scripting:none)]:!max-h-none', FRAME_HEIGHT)}>
        <div ref={contentRef}>
          <div className={cn('relative', className)}>
            {items.map((child, i) =>
              i >= limit && isValidElement<WithClass>(child)
                ? cloneElement(child as ReactElement<WithClass>, { inert: !open })
                : child,
            )}
          </div>
        </div>
      </div>
      <div className="mt-[22px] text-center [@media(scripting:none)]:hidden">
        <Button type="button" variant="ghost" className="rounded-[18px] active:scale-[0.97]" aria-expanded={open} onClick={toggle}>
          {open ? 'Show fewer' : `Show all ${items.length}`}
        </Button>
      </div>
    </div>
  );
}
