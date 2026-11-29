import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

/** Bulleted list with gold ticks. */
export function CheckList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="grid gap-2.5 leading-[1.55] text-gray-700">
      {items.map((it, i) => (
        <li key={i} className="relative pl-7">
          <Check className="absolute top-[0.42em] left-0 size-[11px] text-accent-600" strokeWidth={4} aria-hidden="true" />
          {it}
        </li>
      ))}
    </ul>
  );
}
