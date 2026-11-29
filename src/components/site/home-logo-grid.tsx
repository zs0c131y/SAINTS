import Image from 'next/image';
import type { Logo } from '@/data/partners';
import { cn } from '@/lib/utils';

export type LogoVariant = 'journals' | 'books' | 'academic';

const GRID: Record<LogoVariant, string> = {
  journals: 'grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-[18px]',
  books: 'grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-[18px]',
  academic: 'grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3.5',
};

const IMG_BOX: Record<LogoVariant, string> = {
  journals: 'h-[120px] p-[18px] sm:h-[150px] sm:p-6',
  books: 'h-[170px] p-7',
  academic: 'h-[110px] px-[18px] py-4',
};

const IMG: Record<LogoVariant, string> = {
  journals: 'h-auto max-h-full w-full object-contain',
  books: 'h-auto max-h-full w-auto max-w-full',
  academic: 'h-full w-full object-contain',
};

/** A responsive grid of partner logos on white cards (static assets, so next/image can size them). */
export function LogoGrid({ logos, variant, className, id }: { logos: Logo[]; variant: LogoVariant; className?: string; id?: string }) {
  return (
    <ul id={id} className={cn('mt-6 grid', GRID[variant], className)}>
      {logos.map((l) => (
        <li key={l.src}>
          <figure className="h-full border border-hairline bg-white transition duration-300 hover:-translate-y-1 hover:border-primary-700 hover:shadow-[0_18px_36px_-22px_#0813304d]">
            <div className={cn('flex items-center justify-center', IMG_BOX[variant])}>
              <Image src={l.src} width={l.width} height={l.height} alt={l.alt} sizes="(min-width: 1024px) 200px, 40vw" className={IMG[variant]} />
            </div>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/** Group heading: a heavy rule, the title and an optional note with a gold edge. */
export function GroupHead({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2.5 border-t-2 border-primary-950 pt-[18px]">
      <h3 id={id} className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-[1.15] font-semibold tracking-[-0.014em] text-primary-950">{title}</h3>
      {note && <p className="max-w-[44ch] border-l-[3px] border-accent-500 pl-3.5 text-[0.9375rem] leading-normal text-muted-ink">{note}</p>}
    </header>
  );
}
