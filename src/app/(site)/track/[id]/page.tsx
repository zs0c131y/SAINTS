import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import PageHero from '@/components/site/page-hero';
import { Section, SectionHead } from '@/components/site/section';
import SpeakerCard from '@/components/site/speaker-card';
import TrackCard from '@/components/site/track-card';
import { Button } from '@/components/ui/button';
import { getOptions, getSpeakers, getTrack, getTrackSchedules, getTracks } from '@/lib/content';
import { toPeople } from '@/lib/people';
import { pageMetadata } from '@/lib/seo';
import { trackTheme } from '@/lib/track-theme';

/** Unknown ids must answer with a real 404, so wait for the full static render before streaming. */
export const ensureStatic = 'navigation';

type Params = { id: string };

/** Pre-render the tracks known at build time; new ones in the sheet render on first visit. */
export async function generateStaticParams(): Promise<Params[]> {
  return (await getTracks()).map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const [track, options] = await Promise.all([getTrack(id), getOptions()]);
  if (!track) return { title: 'Track not found', robots: { index: false, follow: true } };
  const site = options.site_fullname || 'SAINTS 2027';
  return pageMetadata({
    title: track.theme ? `${track.title}: ${track.theme}` : track.title,
    description: `${track.title}${track.theme ? `: ${track.theme}. ` : '. '}Speakers and schedule for this ${site} track.`,
    path: `/track/${track.id}`,
  });
}

export default async function TrackPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const track = await getTrack(id);
  if (!track) notFound();

  const [tracks, rows, schedules] = await Promise.all([getTracks(), getSpeakers(), getTrackSchedules(id)]);
  const speakers = toPeople(rows).filter((p) => p.tracks.includes(id));
  const others = tracks.filter((t) => t.id !== id);
  const theme = trackTheme(id);

  return (
    <>
      <PageHero
        color={theme.color}
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Tracks', href: '/#tracks' }, { label: track.title }]}
        eyebrow={`${track.title} · ${theme.label}`}
        title={track.theme || track.title}
        lead={theme.blurb}
        actions={<Button asChild size="lg"><Link href="/abstract">Submit to this track <ArrowRight data-arrow aria-hidden="true" /></Link></Button>}
      />

      {speakers.length > 0 && (
        <Section>
          <SectionHead eyebrow="Speakers" title={<><em>{speakers.length}</em> plenary speakers</>} />
          <ul className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {speakers.map((p) => <li key={p.name}><SpeakerCard person={p} /></li>)}
          </ul>
        </Section>
      )}

      {schedules.length > 0 && (
        <Section tone="white">
          <SectionHead eyebrow="Schedule" title={<>The track <em>programme</em></>} />
          <div className="grid gap-6">
            {schedules.map((r, i) => (
              <iframe
                key={r.schedule_id ?? i} src={r.schedule_embed_url} loading="lazy" title={`Schedule, ${track.title}`}
                className="h-[min(70vh,640px)] w-full rounded-3xl border border-line bg-white"
              />
            ))}
          </div>
        </Section>
      )}

      {others.length > 0 && (
        <Section tone="ink">
          <SectionHead tone="dark" eyebrow="Keep exploring" title={<>The other <em>tracks</em></>} />
          <div className="grid gap-4 md:grid-cols-3">
            {others.map((t) => (
              <TrackCard key={t.id} id={t.id} index={tracks.findIndex((x) => x.id === t.id)} title={t.title} theme={t.theme} count={t.count} compact />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
