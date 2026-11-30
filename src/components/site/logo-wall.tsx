import Image from 'next/image';
import type { Logo } from '@/data/partners';
import { cn } from '@/lib/utils';

/** A logo on a white tile. The logo files vary wildly in size and aspect, so each sits in a fixed box. */
export function LogoTile({ logo, className }: { logo: Logo; className?: string }) {
  return (
    <div className={cn('relative grid h-24 w-44 shrink-0 place-items-center rounded-2xl bg-white p-4', className)}>
      <div className="relative size-full">
        <Image src={logo.src} alt={logo.alt} fill sizes="176px" className="object-contain" />
      </div>
    </div>
  );
}

/** A responsive grid of logo tiles. */
export function LogoGrid({ logos, className }: { logos: Logo[]; className?: string }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6', className)}>
      {logos.map((l) => (
        <li key={l.src}><LogoTile logo={l} className="w-full" /></li>
      ))}
    </ul>
  );
}
