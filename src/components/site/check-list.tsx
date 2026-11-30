import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A list with gold ticks. `dark` for ink backgrounds. */
export default function CheckList({ items, dark, className }: { items: ReactNode[]; dark?: boolean; className?: string }) {
  return (
    <ul className={cn('grid gap-3.5', className)}>
      {items.map((it, i) => (
        <li key={i} className={cn('flex gap-3 leading-relaxed', dark ? 'text-white/80' : 'text-body')}>
          <span className={cn('mt-1 grid size-5 shrink-0 place-items-center rounded-full', dark ? 'bg-signal text-ink' : 'bg-ink text-signal')}>
            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
