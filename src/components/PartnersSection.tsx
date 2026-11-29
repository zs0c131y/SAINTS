import AcademicPartners from './AcademicPartners';
import { GroupHead, LogoGrid } from './site/home-logo-grid';
import { academic, books, industry, journals } from '@/data/partners';

/** Publication, academic and industry partner logos (static: they only change with a code release). */
export default function PartnersSection() {
  return (
    <div className="mt-[calc(var(--spacing-section)*0.7)] grid gap-[clamp(36px,5vw,64px)]">
      <section className="reveal" aria-labelledby="pub-journals">
        <GroupHead id="pub-journals" title="Journal Publication Opportunities" note="Selected high quality articles will be considered for publication in reputed Scopus-indexed journals." />
        <LogoGrid logos={journals} variant="journals" />
      </section>

      <section className="reveal" aria-labelledby="pub-books">
        <GroupHead id="pub-books" title="Scopus-Indexed Book Volumes" />
        <LogoGrid logos={books} variant="books" />
      </section>

      <section className="reveal" aria-labelledby="pub-academic">
        <GroupHead id="pub-academic" title="Academic Partners" note={`${academic.length} institutions from around the world.`} />
        <AcademicPartners logos={academic} />
      </section>

      <section className="reveal" aria-labelledby="pub-industry">
        <GroupHead id="pub-industry" title="Industry Partners" />
        <LogoGrid logos={industry} variant="books" />
      </section>
    </div>
  );
}
