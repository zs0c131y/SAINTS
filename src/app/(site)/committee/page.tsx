import PageHero from '@/components/PageHero';
import SheetImage from '@/components/sheet-image';
import { GroupLabel } from '@/components/site/page-parts';
import { Section } from '@/components/site/typography';
import { getCommittee } from '@/lib/content';
import { groupBy, imageSrc, sized } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';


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
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Organizing Committee' }]} eyebrow="Team" title="Organizing Committee" />

      {groups.length > 0 && (
        <Section containerClassName="grid gap-10">
          {groups.map(([role, list]) => (
            <div key={role} className="reveal">
              {role && <GroupLabel>{role}</GroupLabel>}
              <ul className="grid gap-x-7 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((m, i) => (
                  <li key={m.member_id ?? i} className="flex items-center gap-3.5">
                    {imageSrc(m.member_image, 'committee') && (
                      <SheetImage
                        src={sized(imageSrc(m.member_image, 'committee')!, 160)} alt={m.member_fullname ?? ''} width={96} height={96} sizes="96px"
                        className="size-24 shrink-0 rounded-[18px] object-cover object-top"
                      />
                    )}
                    <div>
                      <p className="text-base font-semibold leading-[1.3] tracking-[-0.006em] text-primary-950">{m.member_fullname}</p>
                      {m.member_designation && <p className="text-[0.8125rem] leading-[1.45] text-muted-ink">{m.member_designation}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Section>
      )}
    </>
  );
}
