import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Award, BookOpen, Calendar, Check, GraduationCap, Lightbulb, MapPin, Presentation, Trophy } from 'lucide-react';
import { Suspense } from 'react';
import SheetImage from '@/components/sheet-image';
import CountUp from '@/components/site/count-up';
import Countdown from '@/components/site/countdown';
import D from '@/components/site/d';
import Lattice from '@/components/site/lattice';
import { LogoGrid, LogoTile } from '@/components/site/logo-wall';
import Marquee from '@/components/site/marquee';
import Programme, { type Day } from '@/components/site/programme';
import { Eyebrow, Section, SectionHead } from '@/components/site/section';
import SpeakerCard from '@/components/site/speaker-card';
import TrackCard from '@/components/site/track-card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { academic, books, industry, journals } from '@/data/partners';
import {
  fillOptions, getConferenceRange, getFaqs, getGallery, getOptions, getPlaces, getSpeakers,
  getTimeline, getTracks, getWelcomeMessages, realValue,
} from '@/lib/content';
import { fmtDate, imageSrc, isHttp, pad2, sized } from '@/lib/format';
import { toPeople } from '@/lib/people';
import { richText, sanitize } from '@/lib/sanitize';
import { OG_IMAGE, SCHOOL_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, VENUE_MAP } from '@/lib/site';
import { trackTheme } from '@/lib/track-theme';
import { cn } from '@/lib/utils';

/** The sheet's site-wide SEO values apply to the home page; inner pages carry their own. */
export async function generateMetadata(): Promise<Metadata> {
  const o = await getOptions();
  const pick = (v: string | undefined, fallback: string) => (realValue(v) ? fillOptions(v, o) : fallback);
  const title = pick(o.seo_title, SITE_TITLE);
  const description = pick(o.seo_description, SITE_DESCRIPTION);
  const image = isHttp(o.og_image) ? o.og_image : OG_IMAGE;
  return {
    title: { absolute: title },
    description,
    keywords: realValue(o.seo_keywords) ? o.seo_keywords : undefined,
    authors: [{ name: pick(o.seo_author, 'SAINTS 2027 Organizing Committee') }],
    alternates: { canonical: isHttp(o.canonical_url) ? o.canonical_url : `${SITE_URL}/` },
    openGraph: {
      title: pick(o.og_title, title), description: pick(o.og_description, description), url: `${SITE_URL}/`,
      type: 'website', siteName: pick(o.og_site_name, SITE_NAME), locale: pick(o.og_locale, 'en_IN'),
      images: [{ url: image, width: 1200, height: 630, alt: SITE_TITLE }],
    },
    twitter: {
      card: 'summary_large_image', title: pick(o.twitter_title, title), description: pick(o.twitter_description, description),
      images: [isHttp(o.twitter_image) ? o.twitter_image : image],
    },
  };
}

const TOPICS = ['Energy', 'Water', 'Health', 'Environment', 'Advanced Materials', 'Artificial Intelligence', 'Data Science', 'Sustainable Development'];

const DAYS: Omit<Day, 'date'>[] = [
  {
    label: 'Day 1', theme: 'Opening and keynotes',
    items: [
      { title: 'Registration', note: 'On-site registration and welcome.' },
      { title: 'Inaugural session', note: 'Lamp lighting, welcome addresses and the release of the Book of Abstracts.' },
      { title: 'Keynote lectures', note: 'Plenary talks from leading scientists across the four tracks.' },
    ],
  },
  {
    label: 'Day 2', theme: 'Sessions, posters and workshops',
    items: [
      { title: 'Parallel technical sessions', note: 'Oral presentations, 10 minutes plus 5 for questions, run in parallel by track.' },
      { title: 'Poster presentations', note: 'Dedicated poster sessions with time to meet experts and industry representatives.' },
      { title: 'Workshops', note: 'Hands-on sessions and discussions.' },
    ],
  },
  {
    label: 'Day 3', theme: 'Invited talks and awards',
    items: [
      { title: 'Invited talks', note: 'Further invited lectures and track highlights.' },
      { title: 'Awards', note: 'Best Oral, Best Poster, Best Thesis Pitch and Innovation awards.' },
      { title: 'Valedictory session', note: 'Closing remarks and the way forward.' },
    ],
  },
];

const AWARDS = [
  { icon: Trophy, title: 'Best Oral Presentation', text: 'The most outstanding talk, judged on scientific quality, originality and clarity.' },
  { icon: Award, title: 'Best Poster Presentation', text: 'The most impactful poster, for excellence, innovation and communication.' },
  { icon: GraduationCap, title: 'Best Thesis Pitch', text: 'Exceptional thesis work from postgraduate and doctoral researchers.' },
  { icon: Lightbulb, title: 'Innovation Award', text: 'Technologies, prototypes and start-ups with societal or industrial impact.' },
];

async function HomeContent() {
  const [options, conf, tracks, speakerRows, welcome, timeline, gallery, places, faqs] = await Promise.all([
    getOptions(), getConferenceRange(), getTracks(), getSpeakers(), getWelcomeMessages(),
    getTimeline(), getGallery(), getPlaces(), getFaqs(),
  ]);

  const people = toPeople(speakerRows);
  const featured = [...people].sort((a, b) => Number(b.photos.length > 0) - Number(a.photos.length > 0)).slice(0, 12);

  const countdownTarget = conf
    ? `${conf.start.getFullYear()}-${pad2(conf.start.getMonth() + 1)}-${pad2(conf.start.getDate())}T09:00:00+05:30`
    : '2027-01-06T09:00:00+05:30';
  const dayCount = conf ? Math.round((+conf.end - +conf.start) / 864e5) + 1 : 3;
  const days: Day[] = DAYS.slice(0, dayCount).map((d, i) => {
    const date = conf ? new Date(conf.start) : new Date(2027, 0, 6);
    date.setDate(date.getDate() + i);
    return { ...d, date: fmtDate(date) };
  });
  const tagline = options.site_tagline || 'Discovery to Scalable Solutions';

  const eventJsonLd = {
    '@context': 'https://schema.org', '@type': 'Event',
    name: 'SAINTS 2027: International Conference on Scientific Advances in Natural & Technological Sciences',
    alternateName: SITE_NAME,
    description: `${SITE_DESCRIPTION} (theme: ${tagline})`,
    startDate: conf ? conf.start.toISOString().slice(0, 10) : '2027-01-06',
    endDate: conf ? conf.end.toISOString().slice(0, 10) : '2027-01-08',
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: `${SITE_URL}/`, image: [OG_IMAGE], inLanguage: 'en',
    location: {
      '@type': 'Place', name: 'CHRIST (Deemed to be University)',
      address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
    },
    organizer: { '@type': 'CollegeOrUniversity', name: 'CHRIST (Deemed to be University)', url: 'https://christuniversity.in/' },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd).replace(/</g, '\\u003c') }} />

      {/* ── HERO ─────────────────────────────────────────── */}
      <section id="hero" className="on-dark grain relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-ink text-white">
        <Lattice className="absolute inset-0 -z-10 size-full" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_15%_105%,rgba(245,184,46,0.22),transparent),radial-gradient(45%_45%_at_90%_0%,rgba(56,189,248,0.14),transparent),linear-gradient(180deg,transparent_55%,rgba(7,11,27,0.9))]" />

        <div className="wrap pt-40 pb-10 sm:pb-14">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="dark"><Calendar aria-hidden="true" /> <D k="Conference Dates" fb="6–8 January 2027" /></Badge>
            <Badge variant="dark"><MapPin aria-hidden="true" /> Bangalore, India</Badge>
          </div>

          <h1 className="mt-8 max-w-6xl font-display text-[clamp(3.6rem,11.5vw,10.5rem)] leading-[0.9] tracking-[-0.025em] text-white">
            Discovery to <em className="text-signal">scalable</em> solutions
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-white/70 md:text-xl">
            The International Conference on Scientific Advances in Natural &amp; Technological Sciences, hosted by the School of Sciences at CHRIST (Deemed to be University).
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/abstract">Submit abstract <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
            <Button asChild size="lg" variant="glass"><Link href="/registration">Register</Link></Button>
          </div>

          <div className="mt-14 flex flex-col gap-10 border-t border-white/12 pt-8 lg:mt-20 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-4 font-mono text-[0.6875rem] tracking-[0.16em] text-white/45 uppercase">Doors open in</p>
              <Countdown target={countdownTarget} />
            </div>
            <dl className="grid grid-cols-2 gap-x-10 gap-y-6 sm:grid-cols-4 lg:gap-x-14">
              {[
                { n: people.length, s: '', l: 'Speakers' },
                { n: 33, s: '+', l: 'Countries' },
                { n: tracks.length || 4, s: '', l: 'Tracks' },
                { n: dayCount, s: '', l: 'Days' },
              ].map((x) => (
                <div key={x.l}>
                  <dd className="font-display text-5xl leading-none text-white"><CountUp to={x.n} suffix={x.s} /></dd>
                  <dt className="mt-2 font-mono text-[0.6875rem] tracking-[0.16em] text-white/45 uppercase">{x.l}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── TOPICS TICKER ────────────────────────────────── */}
      <div className="overflow-hidden bg-signal py-5 text-ink" aria-label={`Topics: ${TOPICS.join(', ')}`}>
        <Marquee gap="gap-10">
          {TOPICS.map((t) => (
            <span key={t} className="flex items-center gap-10 font-display text-3xl whitespace-nowrap sm:text-4xl">
              {t} <span aria-hidden="true" className="text-xl">✦</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* ── ABOUT ────────────────────────────────────────── */}
      <Section id="about" containerClassName="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-24">
        <div className="reveal">
          <Eyebrow className="mb-6">About SAINTS</Eyebrow>
          <p className="font-display text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.12] text-ink">
            One platform for the people turning <em className="text-signal-deep">discoveries</em> in the natural and technological sciences into solutions that scale.
          </p>
        </div>
        <div className="reveal grid content-start gap-6 text-lg leading-relaxed text-body lg:pt-14">
          <p>
            SAINTS brings together researchers, academicians, industry professionals, innovators and students for three days at{' '}
            <a href={SCHOOL_URL} target="_blank" rel="noopener" className="inline-link">the School of Sciences</a>, CHRIST (Deemed to be University), Bangalore.
          </p>
          <p>
            Plenary lectures, parallel technical sessions, poster presentations and workshops are organised in {tracks.length || 4} tracks, with a shared aim: interdisciplinary collaboration and a global exchange of ideas on energy, water, health, environment, advanced materials and AI.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild variant="ink"><Link href="/#tracks">Explore the tracks <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
            <Button asChild variant="outline"><Link href="/committee">Meet the committee</Link></Button>
          </div>
        </div>
      </Section>

      {/* ── TRACKS ───────────────────────────────────────── */}
      {tracks.length > 0 && (
        <Section id="tracks" tone="ink">
          <SectionHead
            tone="dark" eyebrow="Four tracks" title={<>Four ways into <em>one</em> conference</>}
            lead="Each track has its own plenary speakers and sessions. Pick one to see who is speaking and how the days are organised."
          />
          <div className="reveal grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {tracks.map((t, i) => <TrackCard key={t.id} id={t.id} index={i} title={t.title} theme={t.theme} count={t.count} />)}
          </div>
        </Section>
      )}

      {/* ── SPEAKERS ─────────────────────────────────────── */}
      {featured.length > 0 && (
        <Section id="speakers" className="overflow-hidden">
          <SectionHead
            eyebrow="Plenary speakers" title={<><em>{people.length}</em> voices from around the world</>}
            action={<Button asChild variant="outline"><Link href="/speakers">All {people.length} speakers <ArrowRight data-arrow aria-hidden="true" /></Link></Button>}
          />
          <div className="rail -mx-(--spacing-gutter) flex snap-x snap-mandatory gap-5 overflow-x-auto px-(--spacing-gutter) pb-4">
            {featured.map((p) => (
              <div key={p.name} className="w-56 shrink-0 snap-start sm:w-64">
                <SpeakerCard person={p} sizes="256px" />
              </div>
            ))}
            <Link href="/speakers" className="group flex w-56 shrink-0 snap-start flex-col justify-between rounded-2xl bg-ink p-6 text-white sm:w-64">
              <span className="font-mono text-xs tracking-[0.16em] text-signal uppercase">And more</span>
              <span className="font-display text-4xl leading-tight">Meet every speaker <ArrowUpRight className="inline size-7 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" /></span>
            </Link>
          </div>
        </Section>
      )}

      {/* ── KEY DATES ────────────────────────────────────── */}
      {timeline.length > 0 && (
        <Section id="dates" tone="white" containerClassName="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-24">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead className="mb-8 md:mb-8" eyebrow="Key dates" title={<>Mark your <em>calendar</em></>} lead="Everything from the opening of abstract submission to the final day of the conference." />
            <Button asChild><Link href="/abstract">Submit abstract <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
          </div>
          <ol className="relative">
            {timeline.map((t) => (
              <li
                key={t.title}
                className={cn(
                  'reveal relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-line py-6 pl-0 sm:py-7',
                  t.isPast && 'opacity-45',
                  t.isKey && 'my-3 rounded-3xl border-0 bg-ink px-6 text-white sm:px-8',
                )}
              >
                <div>
                  <p className={cn('font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-tight', t.isKey ? 'text-signal' : 'text-ink')}>{t.text}</p>
                  <h3 className={cn('mt-1 text-[0.95rem] font-medium', t.isKey ? 'text-white/80' : 'text-mute')}>{t.title}</h3>
                </div>
                {t.isNext ? (
                  <Badge variant="signal"><span className="relative flex size-2"><span className="absolute inset-0 animate-pulse-ring rounded-full bg-ink/50 motion-reduce:hidden" /><span className="relative size-2 rounded-full bg-ink" /></span> Next</Badge>
                ) : t.isPast ? (
                  <Check className="size-5 text-mute" aria-label="Passed" />
                ) : null}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* ── PROGRAMME ────────────────────────────────────── */}
      <Section id="programme">
        <SectionHead
          eyebrow="Programme" title={<>Three days, <em>one</em> programme</>}
          lead={<>The detailed programme is announced on <D k="Program Announcement" fb="20 December 2026" />.</>}
        />
        <div className="reveal"><Programme days={days} /></div>
      </Section>

      {/* ── AWARDS + PUBLICATIONS ────────────────────────── */}
      <Section id="publications" tone="ink">
        <SectionHead
          tone="dark" eyebrow="Recognition and publication" title={<>Your work, <em>on the record</em></>}
          lead="Every accepted abstract is published in the SAINTS 2027 Book of Abstracts, and the best work is recognised on stage."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {AWARDS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="reveal rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur transition-colors duration-300 hover:border-signal/50 hover:bg-white/[0.07]">
              <span className="grid size-12 place-items-center rounded-2xl bg-signal text-ink"><Icon className="size-5" aria-hidden="true" /></span>
              <h3 className="mt-8 text-xl font-semibold tracking-tight text-white">{title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-white/60">{text}</p>
            </div>
          ))}
        </div>

        <div className="reveal mt-16 grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-signal uppercase"><BookOpen className="size-4" aria-hidden="true" /> Publications</p>
            <ul className="mt-6 grid gap-4 text-lg text-white/80">
              {['Book of Abstracts with an ISBN', 'Conference proceedings and edited books', 'Special issues of partner journals'].map((t) => (
                <li key={t} className="flex gap-3"><Check className="mt-1.5 size-4 shrink-0 text-signal" aria-hidden="true" /> {t}</li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-white/50">Selected papers may be invited, subject to peer review.</p>
            <Button asChild variant="glass" className="mt-8"><Link href="/abstract#publication">Publication details <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
          </div>
          <div className="grid gap-3">
            <LogoGrid logos={journals} className="lg:grid-cols-3" />
            <LogoGrid logos={books} className="grid-cols-3 lg:grid-cols-3" />
          </div>
        </div>
      </Section>

      {/* ── PARTNERS ─────────────────────────────────────── */}
      <Section id="partners" tone="white" className="overflow-hidden">
        <SectionHead eyebrow="Partners" title={<>{academic.length} institutions, <em>one</em> community</>} lead="Academic and industry partners from around the world." />
        <div className="grid gap-4">
          <Marquee gap="gap-4">
            {academic.slice(0, Math.ceil(academic.length / 2)).map((l) => <LogoTile key={l.src} logo={l} className="border border-line" />)}
          </Marquee>
          <Marquee reverse gap="gap-4">
            {academic.slice(Math.ceil(academic.length / 2)).map((l) => <LogoTile key={l.src} logo={l} className="border border-line" />)}
          </Marquee>
        </div>
        {industry.length > 0 && (
          <div className="reveal mt-16 flex flex-col gap-6 md:flex-row md:items-center md:gap-12">
            <p className="font-mono text-xs tracking-[0.16em] whitespace-nowrap text-mute uppercase">Industry partners</p>
            <ul className="flex flex-wrap gap-3">
              {industry.map((l) => <li key={l.src}><LogoTile logo={l} className="border border-line" /></li>)}
            </ul>
          </div>
        )}
      </Section>

      {/* ── WELCOME ──────────────────────────────────────── */}
      {welcome.length > 0 && (
        <Section id="welcome">
          <SectionHead eyebrow="Welcome" title={<>A note from <em>our hosts</em></>} />
          <div className="grid gap-5 lg:grid-cols-2">
            {welcome.map((r, i) => {
              const img = imageSrc(r.welcome_message_image, 'welcome');
              return (
                <figure key={r.welcome_message_id ?? i} className="reveal flex flex-col rounded-3xl border border-line bg-white p-7 md:p-10">
                  <blockquote className="text-[1.05rem] leading-relaxed text-body" dangerouslySetInnerHTML={{ __html: sanitize(r.welcome_message_text ?? '') }} />
                  <figcaption className="mt-auto flex items-center gap-4 border-t border-line pt-6">
                    {img && <SheetImage src={sized(img, 160)} alt="" width={64} height={64} className="size-16 rounded-full object-cover object-top" />}
                    <div>
                      <p className="font-semibold text-ink">{r.welcome_message_by}</p>
                      <p className="text-sm text-mute">{[r.welcome_message_role, r.welcome_message_designation, r.welcome_message_institute].filter(Boolean).join(' · ')}</p>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </Section>
      )}

      {/* ── VISIT ────────────────────────────────────────── */}
      {places.length > 0 && (
        <Section id="visit" tone="ink">
          <SectionHead
            tone="dark" eyebrow="Venue and city" title={<>Come for the science, <em>stay for Bengaluru</em></>}
            lead="The conference is held at CHRIST (Deemed to be University) in the heart of Bangalore. Here is what is worth a detour."
            action={<Button asChild><a href={VENUE_MAP} target="_blank" rel="noopener">Open venue map <ArrowUpRight data-arrow aria-hidden="true" /></a></Button>}
          />
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {places.map((r, i) => {
              const src = imageSrc(r.ptv_image, 'places');
              const inner = (
                <>
                  {src && <SheetImage src={sized(src, 640)} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover transition-transform duration-700 ease-out-expo group-hover/place:scale-105" />}
                  <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 to-transparent" />
                  <h3 className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-2 text-base leading-snug font-semibold text-white">
                    {r.ptv_title}
                    {isHttp(r.ptv_link) && <ArrowUpRight className="size-4 shrink-0 opacity-0 transition-opacity group-hover/place:opacity-100" aria-hidden="true" />}
                  </h3>
                </>
              );
              const cls = 'group/place reveal relative block aspect-4/5 overflow-hidden rounded-3xl bg-ink-3';
              return (
                <li key={r.ptv_id ?? i}>
                  {isHttp(r.ptv_link)
                    ? <a href={r.ptv_link} target="_blank" rel="noopener" className={cls}>{inner}</a>
                    : <div className={cls}>{inner}</div>}
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {/* ── GALLERY ──────────────────────────────────────── */}
      {gallery.length > 0 && (
        <Section id="gallery">
          <SectionHead eyebrow="Previous editions" title={<>Moments from <em>SAINTS</em></>} />
          <ul className="grid auto-rows-[14rem] grid-cols-2 gap-3 md:auto-rows-[17rem] md:grid-cols-4">
            {gallery.map((r, i) => (
              <li key={r.image_id ?? i} className={cn('group reveal relative overflow-hidden rounded-3xl bg-ink-3', i % 6 === 0 && 'md:col-span-2 md:row-span-2', i % 6 === 3 && 'md:col-span-2')}>
                <SheetImage
                  src={sized(imageSrc(r.image_url, 'gallery')!, 1100)} alt={r.image_title ?? ''} fill sizes="(min-width: 768px) 50vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
                />
                {r.image_title && (
                  <>
                    <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-ink/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <p className="absolute bottom-4 left-5 text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">{r.image_title}</p>
                  </>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* ── FAQ ──────────────────────────────────────────── */}
      {faqs.length > 0 && (
        <Section id="faq" tone="white" containerClassName="grid gap-12 lg:grid-cols-[1fr_1.7fr] lg:gap-24">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead className="mb-0 md:mb-0" eyebrow="FAQ" title={<>Good <em>questions</em></>} lead="Can't find what you need? Write to us and we will get back to you." />
            <Button asChild variant="outline" className="mt-8"><a href="mailto:saints@christuniversity.in">saints@christuniversity.in</a></Button>
          </div>
          <Accordion type="single" collapsible className="border-t border-line">
            {faqs.map((r, i) => (
              <AccordionItem key={r.faq_id ?? i} value={r.faq_id ?? String(i)} className="border-line">
                <AccordionTrigger className="group cursor-pointer items-center py-6 text-left text-lg font-semibold tracking-tight text-ink transition-colors hover:text-signal-deep">
                  {r.faq_question}
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-xl leading-none font-normal transition-transform duration-300 group-data-[state=open]:rotate-45 group-data-[state=open]:border-ink group-data-[state=open]:bg-ink group-data-[state=open]:text-white">+</span>
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-6 leading-relaxed text-body">
                  <div dangerouslySetInnerHTML={{ __html: richText(r.faq_answer ?? '') }} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      )}

      {/* ── CTA ──────────────────────────────────────────── */}
      <section id="join" className="on-dark grain relative isolate overflow-hidden bg-ink py-[clamp(6rem,14vw,12rem)] text-center text-white/75">
        <Lattice className="absolute inset-0 -z-10 size-full opacity-70" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(245,184,46,0.28),transparent)]" />
        <div className="wrap">
          <Presentation className="mx-auto size-8 text-signal" aria-hidden="true" />
          <h2 className="mx-auto mt-6 max-w-4xl font-display text-[clamp(3rem,8vw,7rem)] leading-[0.95] text-white">
            Take part in <em className="text-signal">SAINTS</em> 2027
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-lg text-white/70">
            Abstracts are accepted until <D k="Abstract Deadline" fb="25 November 2026" />. Registration closes on <D k="Final Registration" fb="31 December 2026" />.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link href="/abstract">Submit abstract <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
            <Button asChild size="lg" variant="glass"><Link href="/registration">Registration &amp; fees</Link></Button>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-2">
            {tracks.map((t) => (
              <li key={t.id}>
                <Link href={`/track/${t.id}`} className="inline-flex items-center gap-2 rounded-full border border-white/12 px-4 py-2 text-sm text-white/70 transition-colors hover:border-white/40 hover:text-white">
                  <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: trackTheme(t.id).color }} /> {trackTheme(t.id).label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

/**
 * The page content comes from the (cached) sheet. It sits behind Suspense so a cold cache streams in behind a
 * placeholder instead of blocking the navigation; with a warm cache it is part of the static shell.
 */
export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-ink" aria-busy="true" />}>
      <HomeContent />
    </Suspense>
  );
}
