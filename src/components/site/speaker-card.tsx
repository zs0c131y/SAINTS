'use client';

import { useState } from 'react';
import SheetImage from '@/components/sheet-image';
import { initials, type Person } from '@/lib/people';
import { trackTheme } from '@/lib/track-theme';
import { cn } from '@/lib/utils';

/** Photo with fallbacks: tries each candidate in turn (a sheet link can expire), then shows initials. */
function Avatar({ photos, name, sizes }: { photos: string[]; name: string; sizes: string }) {
  const [i, setI] = useState(0);
  const src = photos[i];
  if (!src) {
    return (
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center bg-linear-to-br from-ink-3 to-ink-2 font-display text-6xl text-white/80">
        {initials(name)}
      </div>
    );
  }
  return (
    <SheetImage
      key={src} src={src} alt="" fill sizes={sizes} onError={() => setI(i + 1)}
      className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover/speaker:scale-105"
    />
  );
}

/** One speaker: a portrait, a name, an affiliation and a dot per track they speak in. */
export default function SpeakerCard({ person, className, sizes = '(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw' }: { person: Person; className?: string; sizes?: string }) {
  return (
    <article className={cn('group/speaker flex flex-col', className)}>
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-ink-3">
        <Avatar photos={person.photos} name={person.name} sizes={sizes} />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-ink/60 to-transparent" />
        <ul className="absolute bottom-3 left-3 flex gap-1.5" aria-label="Tracks">
          {person.tracks.map((t) => (
            <li key={t} title={`Track ${t}`} className="size-2.5 rounded-full ring-2 ring-white/80" style={{ backgroundColor: trackTheme(t).color }} />
          ))}
        </ul>
      </div>
      <h3 className="mt-4 text-[1.05rem] leading-snug font-semibold tracking-tight text-ink">{person.name}</h3>
      {person.affiliation && <p className="mt-1 text-sm leading-snug text-mute">{person.affiliation}</p>}
    </article>
  );
}
