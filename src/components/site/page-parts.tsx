import type { ComponentProps, ElementType, ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Ticked list used in panels and cards. `light` is for dark backgrounds. */
export function CheckList({ items, light, className }: { items: ReactNode[]; light?: boolean; className?: string }) {
  return (
    <ul className={cn('grid gap-2.5 leading-[1.55]', light ? 'text-white/85' : 'text-gray-700', className)}>
      {items.map((it, i) => (
        <li key={i} className="relative pl-7">
          <Check aria-hidden strokeWidth={3} className={cn('absolute left-0 top-[0.42em] size-[11px]', light ? 'text-accent-400' : 'text-accent-600')} />
          {it}
        </li>
      ))}
    </ul>
  );
}

/** Round gold-outlined icon badge. */
export function IconBadge({ icon: Icon, className }: { icon: ElementType<{ className?: string; 'aria-hidden'?: boolean }>; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-[52px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-accent-500 bg-white text-primary-700 transition-[background-color,color,transform] duration-300 ease-out group-hover/card:-translate-y-0.5 group-hover/card:bg-[#faf3df] group-hover/card:text-accent-600',
        className,
      )}
    >
      <Icon aria-hidden className="size-[21px]" />
    </span>
  );
}

/** White panel with the navy top rule. */
export function Panel({ className, ...p }: ComponentProps<'div'>) {
  return <div className={cn('bg-white p-card border-t border-t-hairline', className)} {...p} />;
}

/** Uppercase gold group label with a hairline underneath (committee roles, speaker categories). */
export function GroupLabel({ className, ...p }: ComponentProps<'h3'>) {
  return (
    <h3
      className={cn('mb-3.5 border-b border-hairline pb-2.5 text-xs font-semibold uppercase leading-[1.3] tracking-[0.12em] text-accent-600', className)}
      {...p}
    />
  );
}
