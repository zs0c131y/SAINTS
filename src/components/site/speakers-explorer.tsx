'use client';

import { Search } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import SpeakerCard from '@/components/site/speaker-card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Person } from '@/lib/people';
import { trackTheme } from '@/lib/track-theme';

interface TrackRef { id: string; title: string; label: string }

/** Every speaker, filterable by track and by a text search over name and institution. */
export default function SpeakersExplorer({ people, tracks, initialTrack = 'all' }: { people: Person[]; tracks: TrackRef[]; initialTrack?: string }) {
  const [track, setTrack] = useState(initialTrack);
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query.trim().toLowerCase());

  const shown = useMemo(
    () => people.filter((p) => (track === 'all' || p.tracks.includes(track)) && (!q || `${p.name} ${p.affiliation}`.toLowerCase().includes(q))),
    [people, track, q],
  );

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={track} onValueChange={setTrack} className="gap-0">
          <TabsList>
            <TabsTrigger value="all">All <span className="font-mono text-xs opacity-60">{people.length}</span></TabsTrigger>
            {tracks.map((t) => (
              <TabsTrigger key={t.id} value={t.id}>
                <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: trackTheme(t.id).color }} />
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full lg:max-w-sm">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2 text-mute" />
          <Input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or institution"
            aria-label="Search speakers" className="pl-12"
          />
        </div>
      </div>

      <p className="mt-8 font-mono text-xs tracking-[0.14em] text-mute uppercase" role="status" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'speaker' : 'speakers'}
      </p>

      {shown.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((p) => <li key={p.name}><SpeakerCard person={p} /></li>)}
        </ul>
      ) : (
        <p className="mt-16 text-center text-lg text-mute">No speakers match that search.</p>
      )}
    </div>
  );
}
