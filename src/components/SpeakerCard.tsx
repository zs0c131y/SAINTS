'use client';

import { useState } from 'react';
import SheetImage from '@/components/sheet-image';

interface Props { name: string; affiliation: string; photos: string[] }

/** Filled head-and-shoulders silhouette, cropped at the bottom edge like a portrait. */
function Silhouette() {
  return (
    <svg viewBox="0 0 88 88" className="block size-full fill-[#c3d0e8]" aria-hidden="true">
      <circle cx="44" cy="35" r="16" />
      <path d="M8 92c0-21 16-35 36-35s36 14 36 35z" />
    </svg>
  );
}

/** Speaker photo with a fallback chain: each failed URL moves on to the next, then to the silhouette. */
export default function SpeakerCard({ name, affiliation, photos }: Props) {
  const [failed, setFailed] = useState(0);
  const url = photos[failed];

  return (
    <article className="flex items-start gap-3.5 border border-hairline bg-white p-3 transition-colors duration-200 hover:border-primary-700">
      <div
        className={
          'relative size-[88px] shrink-0 overflow-hidden rounded-[18px] ' +
          (url ? 'bg-primary-50' : 'bg-linear-to-b from-[#f3f6fc] to-primary-50 shadow-[inset_0_0_0_1px_rgb(37_68_127/0.08)]')
        }
      >
        {url ? (
          <SheetImage key={url} src={url} alt={name} fill sizes="88px" className="object-cover object-top" onError={() => setFailed((n) => n + 1)} />
        ) : <Silhouette />}
      </div>
      <div className="min-w-0">
        <h4 className="text-[0.9375rem] font-semibold leading-[1.3] tracking-[-0.006em] text-primary-950">{name}</h4>
        <p className="mt-0.5 text-[0.8125rem] leading-[1.45] text-muted-ink">{affiliation}</p>
      </div>
    </article>
  );
}
