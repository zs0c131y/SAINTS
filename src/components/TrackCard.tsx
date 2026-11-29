import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { pad2 } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Track } from '@/lib/content';

/** Track tile used on the home page and under "other tracks". Pass `index` to fade it in on scroll. */
export default function TrackCard({ track, index }: { track: Track; index?: number }) {
  return (
    <Link
      href={`/track/${track.id}`}
      className={cn(
        'group relative flex flex-col border border-hairline bg-white p-card transition-colors duration-300 hover:border-primary-700 hover:bg-[#fbfaf6]',
        'before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:origin-left before:scale-x-0 before:bg-accent-500 before:transition-transform before:duration-500 before:ease-out hover:before:scale-x-100',
        index !== undefined && 'reveal',
      )}
    >
      <span className="mb-[18px] block font-display text-[2.75rem] leading-none font-normal tracking-[-0.02em] text-primary-200 tabular-nums">
        {pad2(Number(track.id) || track.id)}
      </span>
      <h3 className="mb-2 font-display text-[1.4rem] leading-[1.2] font-semibold tracking-[-0.008em] text-primary-950">{track.title}</h3>
      {track.theme && <p className="mb-5 text-[0.9375rem] leading-normal text-muted-ink">{track.theme}</p>}
      <span className="mt-auto inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-primary-700 transition-[gap,color] duration-300 ease-out group-hover:gap-3.5 group-hover:text-primary-950">
        View track <ArrowRight className="size-[11px] text-accent-600" aria-hidden="true" />
      </span>
    </Link>
  );
}
