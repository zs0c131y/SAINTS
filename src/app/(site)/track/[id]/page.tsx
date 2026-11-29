import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHero from '@/components/PageHero';
import SpeakerCard from '@/components/SpeakerCard';
import TrackCard from '@/components/TrackCard';
import { GroupLabel } from '@/components/site/page-parts';
import { Eyebrow, Section } from '@/components/site/typography';
import { getOptions, getTrack, getTrackSchedules, getTrackSpeakers, getTracks } from '@/lib/content';
import { groupBy } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { speakerPhotoUrls } from '@/lib/speakers';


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

  const [tracks, speakers, schedules] = await Promise.all([getTracks(), getTrackSpeakers(id), getTrackSchedules(id)]);
  const groups = Array.from(groupBy(speakers, (s) => s.speaker_category ?? ''));
  const others = tracks.filter((t) => t.id !== id);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Tracks', href: '/#speakers' }, { label: track.title }]}
        eyebrow="Track"
        title={track.title}
        lead={track.theme || undefined}
      />

      {speakers.length > 0 && (
        <Section>
          <Eyebrow className="mb-10">Speakers</Eyebrow>
          <div className="grid gap-10">
            {groups.map(([category, list]) => (
              <div key={category}>
                {category && <GroupLabel>{category}</GroupLabel>}
                <div className="grid items-stretch gap-3.5 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-3">
                  {list.map((s, i) => (
                    <SpeakerCard
                      key={s.speaker_id ?? i}
                      name={s.speaker_fullname ?? ''}
                      affiliation={s.speaker_affiliation ?? ''}
                      photos={speakerPhotoUrls(s)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {schedules.length > 0 && (
        <Section tone="paper">
          <Eyebrow className="mb-10">Schedule</Eyebrow>
          <div className="grid gap-6">
            {schedules.map((r, i) => (
              <iframe
                key={r.schedule_id ?? i} src={r.schedule_embed_url} loading="lazy" title={`Schedule, ${track.title}`}
                className="h-[min(70vh,640px)] w-full border border-hairline bg-white"
              />
            ))}
          </div>
        </Section>
      )}

      {others.length > 0 && (
        <Section>
          <Eyebrow className="mb-10">Other tracks</Eyebrow>
          <div className="grid gap-3.5 min-[640px]:grid-cols-2 min-[1100px]:grid-cols-4">
            {others.map((t) => <TrackCard key={t.id} track={t} />)}
          </div>
        </Section>
      )}
    </>
  );
}
