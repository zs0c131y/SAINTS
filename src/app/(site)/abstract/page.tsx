import Link from 'next/link';
import { ArrowRight, Award, Download, FileText, GraduationCap, Lightbulb, Mic, Presentation, Trophy, type LucideIcon } from 'lucide-react';
import D from '@/components/D';
import PageHero from '@/components/PageHero';
import { CheckList, IconBadge, Panel } from '@/components/site/page-parts';
import { BodyCopy, Eyebrow, Heading, Lead, Section } from '@/components/site/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { pageMetadata } from '@/lib/seo';
import { ABSTRACT_FORM } from '@/lib/site';


export const metadata = pageMetadata({
  title: 'Abstract Submission',
  description: 'Abstract submission for SAINTS 2027: guidelines, important dates, presentation categories, and awards.',
  path: '/abstract',
});

const AWARDS: { icon: LucideIcon; title: string; intro: string; points?: string[] }[] = [
  { icon: Trophy, title: 'Best Oral Presentation Award', intro: 'Presented to the author delivering the most outstanding oral presentation based on:', points: ['Scientific quality', 'Originality and innovation', 'Technical merit', 'Clarity of presentation', 'Relevance to conference themes'] },
  { icon: Award, title: 'Best Poster Presentation Award', intro: 'Presented to the author of the most impactful poster based on:', points: ['Scientific excellence', 'Innovation', 'Visual presentation', 'Effective communication of research findings'] },
  { icon: GraduationCap, title: 'Best Thesis Pitch Award', intro: 'Recognising exceptional thesis work presented by postgraduate and doctoral researchers.' },
  { icon: Lightbulb, title: 'Innovation Award', intro: 'Recognising innovative technologies, prototypes, start-ups, or translational research with significant societal or industrial impact.' },
];

const DATES = [
  { label: 'Abstract Submission Deadline', key: 'Abstract Deadline', fb: '25 November 2026' },
  { label: 'Notification of Acceptance', key: 'Acceptance Notification', fb: '30 November 2026' },
];

const TEMPLATE = '/assets/SAINTS_Abstract_template.docx';

export default function AbstractPage() {
  return (
    <>
      <PageHero
        reveal
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Abstract Submission' }]}
        eyebrow="Call for abstracts"
        title="Abstract Submission"
        lead={<>Abstracts are accepted until <D k="Abstract Deadline" fb="25 November 2026" /> through the online submission form.</>}
        actions={<>
          <Button asChild size="lg"><a href={ABSTRACT_FORM} target="_blank" rel="noopener">Submit Abstract <ArrowRight data-arrow /></a></Button>
          <Button asChild variant="outline" size="lg"><Link href="#guidelines">Read Guidelines</Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/registration">Registration &amp; fees</Link></Button>
        </>}
      />

      {/* INTRO + DATES */}
      <Section containerClassName="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="reveal lg:col-span-7">
          <Eyebrow>Invitation</Eyebrow>
          <Heading>Who can submit</Heading>
          <Lead>Researchers, academicians, industry professionals, innovators, and students are invited to submit abstracts presenting original and unpublished work aligned with the thematic tracks of the International Conference on Scientific Advances in Natural and Technological Sciences (SAINTS 2027).</Lead>
          <BodyCopy>SAINTS 2027 aims to foster interdisciplinary research collaborations and provide a global platform for exchanging knowledge and innovative solutions to challenges in Energy, Water, Health, Environment, Advanced Materials, Artificial Intelligence, Data Science, and Sustainable Development.</BodyCopy>
          <BodyCopy>All abstracts must be prepared using the official SAINTS 2027 Abstract Template and submitted through the online submission portal.</BodyCopy>
        </div>

        <aside className="reveal border-t-[3px] border-t-accent-500 bg-primary-950 p-card text-white lg:col-span-5">
          <Eyebrow light>Important dates</Eyebrow>
          <dl className="mt-[18px] grid">
            {DATES.map((d) => (
              <div key={d.key} className="border-b border-white/15 py-[18px] last:border-b-0 last:pb-0">
                <dt className="text-xs font-semibold uppercase leading-[1.3] tracking-[0.12em] text-white/60">{d.label}</dt>
                <dd className="mt-1.5 font-display text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-[1.15] tracking-[-0.012em] tabular-nums"><D k={d.key} fb={d.fb} /></dd>
              </div>
            ))}
          </dl>
        </aside>
      </Section>

      {/* PRESENTATION CATEGORIES */}
      <Section tone="paper" id="categories">
        <div className="reveal mb-12 max-w-2xl">
          <Eyebrow>Presentation categories</Eyebrow>
          <Heading>Oral and poster formats</Heading>
          <BodyCopy>SAINTS 2027 will feature the following presentation formats.</BodyCopy>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Panel className="reveal">
            <IconBadge icon={Mic} className="mb-4" />
            <Heading level={3}>Oral Presentations</Heading>
            <CheckList className="mt-3.5" items={[
              'Presentation duration: 10 minutes',
              'Discussion and Q&A: 5 minutes',
              'Presentations must be delivered in English',
              'Selected presentations may be considered for special awards',
            ]} />
          </Panel>
          <Panel className="reveal">
            <IconBadge icon={Presentation} className="mb-4" />
            <Heading level={3}>Poster Presentations</Heading>
            <CheckList className="mt-3.5" items={[
              'Posters will be displayed during dedicated poster sessions',
              'Authors will have opportunities to interact with participants, experts, and industry representatives',
              'Poster dimensions and guidelines will be provided after acceptance',
            ]} />
          </Panel>
        </div>

        <div className="reveal mt-6 border-l-4 border-l-accent-500 bg-white p-card">
          <h3 className="mb-2 font-display text-[1.4rem] font-semibold leading-[1.2] tracking-[-0.008em] text-primary-950">Presentation preference</h3>
          <p className="leading-[1.6] text-muted-ink">During abstract submission, authors may indicate one of the following preferences:</p>
          <ul className="my-4 flex flex-wrap gap-2.5">
            {['Oral Presentation', 'Poster Presentation', 'Either Oral or Poster Presentation'].map((t) => (
              <li key={t} className="rounded-sm border border-[#d9d5c8] bg-[#fbfaf6] px-3.5 py-2 text-sm font-semibold text-primary-950">{t}</li>
            ))}
          </ul>
          <p className="text-sm leading-[1.6] text-muted-ink">The final decision regarding the presentation format will be made by the Scientific Committee based on the peer-review process and conference scheduling requirements.</p>
        </div>
      </Section>

      {/* GUIDELINES */}
      <Section id="guidelines" containerClassName="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="reveal lg:col-span-5">
          <Eyebrow>Guidelines</Eyebrow>
          <Heading>Abstract preparation</Heading>
          <BodyCopy>These requirements apply to every submission.</BodyCopy>
          <Button asChild variant="navy"><a href={TEMPLATE} download><FileText className="size-4" /> Download Abstract Template</a></Button>
          <p className="mt-3 text-sm text-gray-500">SAINTS_Abstract_template.docx</p>
        </div>
        <Panel className="reveal lg:col-span-7">
          <CheckList items={[
            'Abstracts must be submitted in Microsoft Word format (.doc or .docx)',
            'Authors must use the official SAINTS 2027 Abstract Template',
            'Maximum length: one page',
            'Abstracts should clearly describe: background and objectives, methodology, key results, and major conclusions and significance',
            'Abstracts must be written in clear and concise English',
            'All submissions should represent original work that has not been previously published',
          ]} />
        </Panel>
      </Section>

      {/* PUBLICATION */}
      <Section tone="navy" id="publication" containerClassName="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="reveal lg:col-span-5">
          <Eyebrow light>Publication</Eyebrow>
          <Heading className="text-white">Publication of accepted abstracts</Heading>
          <p className="leading-relaxed text-white/75">All accepted abstracts will be published in the SAINTS 2027 Book of Abstracts.</p>
        </div>
        <div className="reveal lg:col-span-7">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-white/60">The Book of Abstracts will</p>
          <CheckList light items={[
            'Be assigned an ISBN',
            'Be made available to all conference participants',
            'Serve as a permanent record of the scientific contributions presented during the conference',
          ]} />
          <p className="mt-6 leading-relaxed text-white/75">Selected high-quality papers may also be invited for submission to conference proceedings, edited books, or special issues of partner journals, subject to peer review.</p>
        </div>
      </Section>

      {/* AWARDS */}
      <Section id="awards">
        <div className="reveal mb-12 max-w-2xl">
          <Eyebrow>Awards and recognition</Eyebrow>
          <Heading>Conference awards</Heading>
          <BodyCopy>SAINTS 2027 will present the following awards.</BodyCopy>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {AWARDS.map((a) => (
            <Card key={a.title} className="reveal group/card gap-3 p-card">
              <IconBadge icon={a.icon} />
              <h3 className="font-display text-[1.4rem] font-semibold leading-[1.2] tracking-[-0.008em] text-primary-950">{a.title}</h3>
              <p className="leading-[1.6] text-muted-ink">{a.intro}</p>
              {a.points && <CheckList items={a.points} />}
            </Card>
          ))}
        </div>
      </Section>

      {/* SUBMISSION PORTAL */}
      <Section tone="paper" id="portal" containerClassName="reveal max-w-3xl text-center">
        <Eyebrow className="justify-center">Submission portal</Eyebrow>
        <Heading>Submit your abstract</Heading>
        <BodyCopy className="mx-auto mb-9 text-lg">Prepare your abstract in the SAINTS 2027 template, then submit it through the online form.</BodyCopy>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg"><a href={ABSTRACT_FORM} target="_blank" rel="noopener">Submit Abstract <ArrowRight data-arrow /></a></Button>
          <Button asChild variant="navy" size="lg"><a href={TEMPLATE} download><Download className="size-4" /> Download Template</a></Button>
        </div>
      </Section>
    </>
  );
}
