import Link from 'next/link';
import { ArrowRight, Award, Download, FileText, GraduationCap, Lightbulb, Mic, Presentation, Trophy, type LucideIcon } from 'lucide-react';
import CheckList from '@/components/site/check-list';
import D from '@/components/site/d';
import PageHero from '@/components/site/page-hero';
import { Eyebrow, Section, SectionHead } from '@/components/site/section';
import { Button } from '@/components/ui/button';
import { pageMetadata } from '@/lib/seo';
import { ABSTRACT_FORM } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Abstract Submission',
  description: 'Abstract submission for SAINTS 2027: guidelines, important dates, presentation categories, and awards.',
  path: '/abstract',
});

const AWARDS: { icon: LucideIcon; title: string; intro: string; points?: string[] }[] = [
  { icon: Trophy, title: 'Best Oral Presentation Award', intro: 'Presented to the author delivering the most outstanding oral presentation, based on:', points: ['Scientific quality', 'Originality and innovation', 'Technical merit', 'Clarity of presentation', 'Relevance to conference themes'] },
  { icon: Award, title: 'Best Poster Presentation Award', intro: 'Presented to the author of the most impactful poster, based on:', points: ['Scientific excellence', 'Innovation', 'Visual presentation', 'Effective communication of research findings'] },
  { icon: GraduationCap, title: 'Best Thesis Pitch Award', intro: 'Recognising exceptional thesis work presented by postgraduate and doctoral researchers.' },
  { icon: Lightbulb, title: 'Innovation Award', intro: 'Recognising innovative technologies, prototypes, start-ups, or translational research with significant societal or industrial impact.' },
];

const TEMPLATE = '/assets/SAINTS_Abstract_template.docx';

export default function AbstractPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Abstract Submission' }]}
        eyebrow="Call for abstracts"
        title={<>Share your <em>research</em></>}
        lead={<>Abstracts are accepted until <D k="Abstract Deadline" fb="25 November 2026" /> through the online submission form.</>}
        actions={<>
          <Button asChild size="lg"><a href={ABSTRACT_FORM} target="_blank" rel="noopener">Submit abstract <ArrowRight data-arrow aria-hidden="true" /></a></Button>
          <Button asChild size="lg" variant="glass"><Link href="#guidelines">Read guidelines</Link></Button>
        </>}
      />

      {/* WHO + DATES */}
      <Section containerClassName="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <div className="reveal grid gap-6 text-lg leading-relaxed">
          <Eyebrow>Invitation</Eyebrow>
          <p className="font-display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-[1.15] text-ink">
            Researchers, academicians, industry professionals, innovators and students are invited to submit original, unpublished work.
          </p>
          <p>Submissions should align with the thematic tracks of SAINTS 2027, which aims to foster interdisciplinary collaboration and a global exchange of ideas on Energy, Water, Health, Environment, Advanced Materials, Artificial Intelligence, Data Science and Sustainable Development.</p>
          <p>All abstracts must use the official SAINTS 2027 Abstract Template and be submitted through the online portal.</p>
        </div>

        <aside className="on-dark grain reveal relative overflow-hidden rounded-3xl bg-ink p-8 text-white md:p-10">
          <div aria-hidden="true" className="absolute -top-20 -right-20 size-64 rounded-full bg-signal/25 blur-3xl" />
          <p className="relative font-mono text-xs tracking-[0.16em] text-signal uppercase">Important dates</p>
          <dl className="relative mt-6 grid divide-y divide-white/12">
            {[
              { label: 'Submission deadline', k: 'Abstract Deadline', fb: '25 November 2026' },
              { label: 'Notification of acceptance', k: 'Acceptance Notification', fb: '30 November 2026' },
              { label: 'Full paper submission', k: 'Full Paper Submission', fb: '31 December 2026' },
            ].map((d) => (
              <div key={d.k} className="py-5 first:pt-0 last:pb-0">
                <dt className="text-sm text-white/55">{d.label}</dt>
                <dd className="mt-1 font-display text-3xl text-white"><D k={d.k} fb={d.fb} /></dd>
              </div>
            ))}
          </dl>
        </aside>
      </Section>

      {/* CATEGORIES */}
      <Section tone="white" id="categories">
        <SectionHead eyebrow="Presentation categories" title={<>Oral or <em>poster</em></>} lead="SAINTS 2027 features two presentation formats." />
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { icon: Mic, title: 'Oral presentations', items: ['10 minutes of presentation', '5 minutes of discussion and Q&A', 'Delivered in English', 'Selected presentations may be considered for special awards'] },
            { icon: Presentation, title: 'Poster presentations', items: ['Displayed during dedicated poster sessions', 'Chances to meet participants, experts and industry representatives', 'Poster dimensions and guidelines are shared after acceptance'] },
          ].map(({ icon: Icon, title, items }) => (
            <div key={title} className="reveal rounded-3xl border border-line bg-paper p-8 md:p-10">
              <span className="grid size-12 place-items-center rounded-2xl bg-ink text-signal"><Icon className="size-5" aria-hidden="true" /></span>
              <h3 className="mt-8 font-display text-3xl text-ink">{title}</h3>
              <CheckList className="mt-6" items={items} />
            </div>
          ))}
        </div>
        <div className="reveal mt-4 rounded-3xl border border-line p-8 md:p-10">
          <h3 className="text-lg font-semibold tracking-tight text-ink">Presentation preference</h3>
          <p className="mt-2 text-body">When you submit, you can state a preference. The Scientific Committee makes the final decision after peer review, based on the programme.</p>
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {['Oral presentation', 'Poster presentation', 'Either oral or poster'].map((t) => (
              <li key={t} className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-medium text-ink">{t}</li>
            ))}
          </ul>
        </div>
      </Section>

      {/* GUIDELINES */}
      <Section id="guidelines" containerClassName="grid items-start gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="reveal lg:sticky lg:top-32">
          <SectionHead className="mb-8 md:mb-8" eyebrow="Guidelines" title={<>Preparing your <em>abstract</em></>} lead="These requirements apply to every submission." />
          <Button asChild variant="ink" size="lg"><a href={TEMPLATE} download><FileText aria-hidden="true" /> Download template</a></Button>
          <p className="mt-3 font-mono text-xs text-mute">SAINTS_Abstract_template.docx</p>
        </div>
        <div className="reveal rounded-3xl border border-line bg-white p-8 md:p-10">
          <CheckList className="gap-5 text-[1.05rem]" items={[
            'Submit in Microsoft Word format (.doc or .docx)',
            'Use the official SAINTS 2027 Abstract Template',
            'Maximum length: one page',
            'Describe the background and objectives, methodology, key results, and major conclusions and significance',
            'Write in clear and concise English',
            'Submit original work that has not been previously published',
          ]} />
        </div>
      </Section>

      {/* PUBLICATION */}
      <Section tone="ink" id="publication" containerClassName="grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <SectionHead className="mb-0 md:mb-0" tone="dark" eyebrow="Publication" title={<>Accepted abstracts are <em>published</em></>} lead="All accepted abstracts appear in the SAINTS 2027 Book of Abstracts." />
        <div className="reveal grid gap-8">
          <CheckList dark className="text-lg" items={[
            'Assigned an ISBN',
            'Made available to all conference participants',
            'A permanent record of the scientific contributions presented at the conference',
          ]} />
          <p className="leading-relaxed text-white/65">Selected high-quality papers may also be invited for conference proceedings, edited books, or special issues of partner journals, subject to peer review.</p>
        </div>
      </Section>

      {/* AWARDS */}
      <Section id="awards">
        <SectionHead eyebrow="Awards and recognition" title={<>Four ways to <em>stand out</em></>} />
        <div className="grid gap-4 md:grid-cols-2">
          {AWARDS.map((a) => (
            <div key={a.title} className="reveal rounded-3xl border border-line bg-white p-8 md:p-10">
              <span className="grid size-12 place-items-center rounded-2xl bg-signal text-ink"><a.icon className="size-5" aria-hidden="true" /></span>
              <h3 className="mt-8 text-2xl font-semibold tracking-tight text-ink">{a.title}</h3>
              <p className="mt-2 leading-relaxed text-body">{a.intro}</p>
              {a.points && <CheckList className="mt-5" items={a.points} />}
            </div>
          ))}
        </div>
      </Section>

      {/* PORTAL */}
      <Section tone="white" id="portal" containerClassName="reveal text-center">
        <h2 className="mx-auto max-w-3xl font-display text-[clamp(2.5rem,6vw,5rem)] leading-none text-ink">Ready to <em className="text-signal-deep">submit</em>?</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-body">Prepare your abstract in the SAINTS 2027 template, then send it through the online form.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg"><a href={ABSTRACT_FORM} target="_blank" rel="noopener">Submit abstract <ArrowRight data-arrow aria-hidden="true" /></a></Button>
          <Button asChild size="lg" variant="outline"><a href={TEMPLATE} download><Download aria-hidden="true" /> Download template</a></Button>
        </div>
      </Section>
    </>
  );
}
