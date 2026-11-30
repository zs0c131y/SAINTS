import PageHero from '@/components/site/page-hero';
import { Section } from '@/components/site/section';
import SpeakersExplorer from '@/components/site/speakers-explorer';
import { getSpeakers, getTracks } from '@/lib/content';
import { toPeople } from '@/lib/people';
import { pageMetadata } from '@/lib/seo';
import { trackTheme } from '@/lib/track-theme';

export const metadata = pageMetadata({
  title: 'Speakers',
  description: 'Plenary speakers at SAINTS 2027, from leading universities and research institutes around the world.',
  path: '/speakers',
});

export default async function SpeakersPage() {
  const [rows, tracks] = await Promise.all([getSpeakers(), getTracks()]);
  const people = toPeople(rows);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Speakers' }]}
        eyebrow="Plenary speakers"
        title={<>{people.length} voices, <em>four</em> tracks</>}
        lead="Researchers and innovators from universities, institutes and industry around the world."
      />
      <Section>
        <SpeakersExplorer people={people} tracks={tracks.map((t) => ({ id: t.id, title: t.title, label: trackTheme(t.id).label }))} />
      </Section>
    </>
  );
}
