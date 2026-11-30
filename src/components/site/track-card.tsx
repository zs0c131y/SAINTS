import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { trackTheme } from '@/lib/track-theme';
import { cn } from '@/lib/utils';

interface Props {
  id: string;
  index: number;
  title: string;
  theme: string;
  count: number;
  className?: string;
  compact?: boolean;
}

/** A track as a dark card with its colour glowing in the corner. Links to the track page. */
export default function TrackCard({ id, index, title, theme, count, className, compact }: Props) {
  const t = trackTheme(id);
  return (
    <Link
      href={`/track/${id}`}
      style={{ '--tc': t.color } as React.CSSProperties}
      className={cn(
        'group/track on-dark relative flex flex-col justify-between overflow-hidden rounded-3xl bg-ink-2 p-7 text-white outline-none transition-transform duration-500 ease-out-expo hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-signal md:p-8',
        compact ? 'min-h-72' : 'min-h-96',
        className,
      )}
    >
      <div aria-hidden="true" className="absolute -top-24 -right-24 size-72 rounded-full bg-(--tc) opacity-25 blur-3xl transition-opacity duration-500 group-hover/track:opacity-50" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-(--tc)" />

      <div className="relative flex items-start justify-between">
        <span className="font-mono text-sm tracking-[0.12em] text-(--tc)">{String(index + 1).padStart(2, '0')}</span>
        <span className="grid size-10 place-items-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 group-hover/track:border-(--tc) group-hover/track:bg-(--tc) group-hover/track:text-ink">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="relative mt-16">
        <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-white/50 uppercase">{t.label} · {count} speakers</p>
        <h3 className={cn('mt-3 font-display leading-[1.08] text-white', compact ? 'text-2xl' : 'text-[clamp(1.6rem,2.6vw,2.25rem)]')}>
          {theme || title}
        </h3>
      </div>
    </Link>
  );
}
