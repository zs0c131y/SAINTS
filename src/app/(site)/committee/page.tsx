import SheetImage from '@/components/sheet-image';
import PageHero from '@/components/site/page-hero';
import { Section } from '@/components/site/section';
import { getCommittee } from '@/lib/content';
import { groupBy, imageSrc, sized } from '@/lib/format';
import { initials } from '@/lib/people';
import { pageMetadata } from '@/lib/seo';
import { cn } from '@/lib/utils';

export const metadata = pageMetadata({
  title: 'Organizing Committee',
  description: 'The organizing committee of SAINTS 2027, hosted by the School of Sciences at CHRIST (Deemed to be University), Bangalore.',
  path: '/committee',
});

export default async function CommitteePage() {
  const members = await getCommittee();
  const groups = Array.from(groupBy(members, (m) => m.member_role ?? ''));

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Organizing Committee' }]}
        eyebrow="The team"
        title={<>The people <em>behind</em> SAINTS</>}
        lead="Hosted by the School of Sciences at CHRIST (Deemed to be University), with advisors from universities and institutes around the world."
      />

      {groups.length > 0 && (
        <Section containerClassName="grid gap-16">
          {groups.map(([role, list]) => (
            <div key={role} className="reveal grid gap-6 border-t border-ink pt-6 lg:grid-cols-[1fr_3fr] lg:gap-16">
              <h2 className="font-display text-3xl leading-tight text-ink">
                {role || 'Members'} <span className="ml-1 font-mono text-xs tracking-widest text-mute">{String(list.length).padStart(2, '0')}</span>
              </h2>
              <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
                {list.map((m, i) => {
                  const img = imageSrc(m.member_image, 'committee');
                  const name = m.member_fullname ?? '';
                  return (
                    <li key={m.member_id ?? i} className="flex items-center gap-4">
                      <span className={cn('relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-ink font-display text-xl text-signal', img && 'size-20')}>
                        {img ? <SheetImage src={sized(img, 200)} alt="" fill sizes="80px" className="object-cover object-top" /> : initials(name)}
                      </span>
                      <div>
                        <p className="font-semibold tracking-tight text-ink">{name}</p>
                        {m.member_designation && <p className="mt-0.5 text-sm leading-snug text-mute">{m.member_designation}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </Section>
      )}
    </>
  );
}
