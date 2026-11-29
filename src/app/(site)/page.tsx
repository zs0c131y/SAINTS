import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Calendar, Landmark, MapPin, SquareArrowOutUpRight } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import D from '@/components/D';
import SheetImage from '@/components/sheet-image';
import { HeroBackdrop } from '@/components/PageHero';
import Countdown from '@/components/Countdown';
import Splash from '@/components/Splash';
import PartnersSection from '@/components/PartnersSection';
import TrackCard from '@/components/TrackCard';
import WelcomeMessage from '@/components/WelcomeMessage';
import Collapsible from '@/components/Collapsible';
import { BodyCopy, Eyebrow, Heading, Lead, Section } from '@/components/site/typography';
import { CheckList } from '@/components/site/home-check-list';
import { INLINE_LINK, LinkArrow } from '@/components/site/home-link-arrow';
import {
  fillOptions, getConferenceRange, getFaqs, getGallery, getOptions, getPlaces, getSpeakers,
  getTimeline, getTracks, getWelcomeMessages, realValue,
} from '@/lib/content';
import { fmtDate, imageSrc, isHttp, numberWord, pad2, sized } from '@/lib/format';
import { richText, sanitize } from '@/lib/sanitize';
import { HERO_LOGO, OG_IMAGE, SCHOOL_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL, VENUE_MAP } from '@/lib/site';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
const DAY_PLANS = [
  ['Registration', 'Inaugural session', 'Keynote lectures'],
  ['Parallel technical sessions', 'Poster presentations', 'Workshops'],
  ['Invited talks', 'Best Paper Awards', 'Valedictory session'],
];

const AWARDS: [string, string | null][] = [
  ['Best Paper Award', 'Cash prize of ₹5,000'],
  ['Best Innovation Pitch Award', null],
  ['Best PhD Thesis Award', 'Cash prize of ₹5,000'],
];

/** One cell of the quick-facts strip. */
function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-b border-[#ece9e0] p-card-sm min-[1100px]:border-r min-[1100px]:border-b-0">
      <span className="grid w-6 shrink-0 place-items-center text-accent-600 [&>svg]:size-5" aria-hidden="true">{icon}</span>
      <div>
        <p className="text-[0.6875rem] leading-[1.3] font-semibold tracking-[0.12em] text-gray-500 uppercase">{label}</p>
        <div className="mt-0.5 text-[0.9375rem] leading-[1.35] font-semibold text-primary-950">{children}</div>
      </div>
    </div>
  );
}

/** A large figure with a caption, used in "Speakers and awards". */
function Stat({ figure, label, sub }: { figure: ReactNode; label: string; sub: string }) {
  return (
    <li className="border-t-2 border-primary-950 pt-[18px]">
      <p className="font-display text-[clamp(3rem,6.4vw,5rem)] leading-[0.95] font-medium tracking-[-0.03em] text-primary-950 tabular-nums">{figure}</p>
      <h3 className="mt-3.5 text-base font-semibold tracking-[-0.006em] text-primary-950">{label}</h3>
      <p className="mt-0.5 text-sm text-muted-ink">{sub}</p>
    </li>
  );
}

const sectionHead = 'reveal mb-12 max-w-2xl';

async function HomeContent() {
  const [options, conf, tracks, speakers, welcome, timeline, gallery, places, faqs] = await Promise.all([
    getOptions(), getConferenceRange(), getTracks(), getSpeakers(), getWelcomeMessages(),
    getTimeline(), getGallery(), getPlaces(), getFaqs(),
  ]);

  const countdownTarget = conf
    ? `${conf.start.getFullYear()}-${pad2(conf.start.getMonth() + 1)}-${pad2(conf.start.getDate())}T09:00:00+05:30`
    : '2027-01-06T09:00:00+05:30';
  const dayCount = conf ? Math.round((+conf.end - +conf.start) / 864e5) + 1 : 3;
  const dayDate = (k: number) => {
    if (!conf) return ['6 January 2027', '7 January 2027', '8 January 2027'][k - 1] ?? '';
    const d = new Date(conf.start);
    d.setDate(d.getDate() + k - 1);
    return fmtDate(d);
  };
  const trackWord = tracks.length ? numberWord(tracks.length) : 'four';
  const heroLogoSrc = imageSrc(options.light_logo, 'logos');
  const heroLogo = heroLogoSrc ? sized(heroLogoSrc, 840) : HERO_LOGO;
  const footerNote = options.site_fullname || 'SAINTS 2027';

  const eventJsonLd = {
    '@context': 'https://schema.org', '@type': 'Event',
    name: 'SAINTS 2027: International Conference on Scientific Advances in Natural & Technological Sciences',
    alternateName: SITE_NAME,
    description: `${SITE_DESCRIPTION} (theme: Discovery to Scalable Solutions)`,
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
      <Splash />

      {/* HERO */}
      <section id="hero" className="relative -mt-(--header-h) flex items-end overflow-hidden bg-primary-950 pt-(--header-h) text-white sm:min-h-[92vh]">
        <HeroBackdrop />
        <div className="relative z-10 container mx-auto flex items-center justify-between gap-12 pt-10 pb-28 sm:pb-32">
          <div className="max-w-3xl">
            <Eyebrow light>International Conference</Eyebrow>
            <h1 className="mt-5 mb-6 font-display text-[clamp(2.5rem,5.8vw,4.5rem)] leading-[1.02] font-medium tracking-[-0.024em] text-white text-balance">
              Scientific Advances in Natural &amp; Technological Sciences
            </h1>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="max-sm:w-full"><Link href="/abstract">Submit Abstract <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
              <Button asChild variant="outline" size="lg" className="max-sm:w-full"><Link href="/#about">About the conference</Link></Button>
            </div>
          </div>

          <Link href="/" className="hidden w-[clamp(260px,28vw,420px)] shrink-0 drop-shadow-[0_12px_32px_rgba(0,0,0,0.45)] lg:flex" aria-label="SAINTS 2027 home">
            <SheetImage src={heroLogo} alt={footerNote} width={840} height={333} sizes="420px" className="h-auto w-full object-contain" />
          </Link>
        </div>
      </section>

      {/* Quick facts (overlaps the hero) */}
      <div className="relative z-20 container mx-auto -mt-16 sm:-mt-20">
        <div className="reveal grid bg-white shadow-[0_24px_48px_-24px_rgba(8,19,48,0.35)] md:max-[1099px]:grid-cols-2 min-[1100px]:grid-cols-[1fr_1fr_1fr_1.25fr]">
          <Fact icon={<Calendar />} label="Date"><D k="Conference Dates" fb="6–8 January 2027" /></Fact>
          <Fact icon={<MapPin />} label="Venue">
            <a className="block leading-[1.35] transition-colors hover:text-primary-700 hover:underline hover:underline-offset-[3px]" href={VENUE_MAP} target="_blank" rel="noopener">
              CHRIST (Deemed to be University), Bangalore, India <SquareArrowOutUpRight className="ml-1 inline size-2.5 text-accent-600" aria-hidden="true" />
            </a>
          </Fact>
          <Fact icon={<Landmark />} label="Organised by">
            <a href={SCHOOL_URL} target="_blank" rel="noopener" className={INLINE_LINK}>School of Sciences</a>
          </Fact>
          <Countdown target={countdownTarget} />
        </div>
      </div>

      {/* ABOUT */}
      <Section id="about">
        <div className="reveal max-w-3xl">
          <Eyebrow>About the conference</Eyebrow>
          <Heading>Discovery to Scalable Solutions</Heading>
          <Lead>
            SAINTS is the International Conference on Scientific Advances in Natural &amp; Technological Sciences, hosted by the{' '}
            <a href={SCHOOL_URL} target="_blank" rel="noopener" className={INLINE_LINK}>School of Sciences</a> at CHRIST (Deemed to be University), Bangalore.
            The 2027 edition takes place on <D k="Conference Dates" fb="6–8 January 2027" />.
          </Lead>
          <BodyCopy>
            The programme has plenary lectures, parallel technical sessions, poster presentations and workshops, organised in {trackWord} tracks.
          </BodyCopy>
          <LinkArrow href="/#speakers" className="mt-2">See the tracks</LinkArrow>
        </div>

        <div className="reveal mt-[calc(var(--spacing-section)*0.7)]">
          <Eyebrow>Speakers and awards</Eyebrow>
          <div className="mt-[26px] grid items-start gap-[clamp(28px,5vw,72px)] min-[900px]:grid-cols-2">
            <ul className="grid grid-cols-2 gap-6">
              <Stat figure={speakers.length || 95} label="Speakers" sub={`Across ${trackWord} tracks`} />
              <Stat figure="33+" label="Countries" sub="Represented" />
            </ul>
            <ul>
              {AWARDS.map(([name, prize]) => (
                <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-hairline py-[18px] first:border-t-2 first:border-t-primary-950">
                  <span className="font-display text-[1.3rem] leading-[1.2] font-semibold tracking-[-0.008em] text-primary-950">{name}</span>
                  {prize && <b className="text-sm font-semibold text-accent-600">{prize}</b>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <PartnersSection />
      </Section>

      {/* WELCOME MESSAGES (sheet: welcome_messages) */}
      {welcome.length > 0 && (
        <Section id="welcome" tone="paper">
          <div className={sectionHead}><Heading>Welcome messages</Heading></div>
          <div className="grid gap-6 lg:grid-cols-2">
            {welcome.map((r, i) => (
              <WelcomeMessage
                key={r.welcome_message_id ?? i}
                html={sanitize(r.welcome_message_text ?? '')}
                by={r.welcome_message_by ?? ''}
                sub={[r.welcome_message_role, r.welcome_message_designation, r.welcome_message_institute].filter(Boolean).join(' · ')}
                image={imageSrc(r.welcome_message_image, 'welcome') ? sized(imageSrc(r.welcome_message_image, 'welcome')!, 160) : undefined}
              />
            ))}
          </div>
        </Section>
      )}

      {/* KEY DATES (sheet: important_dates) */}
      {timeline.length > 0 && (
        <Section id="dates" tone="navy">
          <div className="reveal mb-14 max-w-2xl"><Heading className="text-white">Key dates</Heading></div>
          <ol className="relative max-w-5xl before:absolute before:top-[18px] before:bottom-[18px] before:left-[26px] before:w-0.5 before:-translate-x-1/2 before:bg-white/30 sm:before:left-[calc(20px+15rem+14px)]">
            {timeline.map((t) => (
              <li
                key={t.title}
                className={cn(
                  'relative grid grid-cols-[28px_1fr] items-center gap-y-0.5 border-b border-white/12 px-3 py-3.5 transition-colors hover:bg-white/5 sm:grid-cols-[15rem_28px_1fr] sm:px-5 sm:py-4',
                  t.isPast && 'opacity-50',
                  t.isKey && 'border-accent-400 bg-accent-400 hover:bg-accent-400',
                )}
              >
                <span
                  className={cn(
                    'relative col-start-1 row-span-2 row-start-1 size-[11px] self-center justify-self-center rounded-full border-2 border-accent-400 bg-primary-950 sm:col-start-2 sm:row-span-1',
                    (t.isPast || t.isNext) && 'bg-accent-400',
                    t.isKey && 'border-primary-950 bg-primary-950',
                  )}
                  aria-hidden="true"
                >
                  {t.isNext && <span className="absolute -inset-0.5 animate-ping rounded-full bg-accent-400/60 motion-reduce:hidden" />}
                </span>
                <p className={cn('col-start-2 row-start-1 font-display text-[clamp(1.2rem,2vw,1.5rem)] leading-[1.2] font-medium tracking-[-0.008em] text-white sm:col-start-1', t.isKey && 'text-primary-950')}>
                  {t.text}
                </p>
                <h3 className={cn('col-start-2 row-start-2 flex flex-wrap items-center gap-3 text-xs leading-[1.3] font-semibold tracking-[0.12em] text-accent-400 uppercase sm:col-start-3 sm:row-start-1 sm:ml-3.5', t.isKey && 'text-primary-950')}>
                  {t.title}
                  {t.isNext && <span className="inline-block rounded-full bg-accent-400 px-[9px] py-0.5 text-[0.6875rem] font-bold tracking-[0.08em] text-primary-950">Next</span>}
                </h3>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* TRACKS & SPEAKERS (sheet: tracks, speakers) */}
      {tracks.length > 0 && (
        <Section id="speakers">
          <div className="reveal mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl"><Heading className="mb-0">Tracks and speakers</Heading></div>
            <p className="max-w-md text-gray-600">Select a track to see its speakers and schedule.</p>
          </div>
          <div className="grid gap-3.5 sm:max-[1099px]:grid-cols-2 min-[1100px]:grid-cols-4">
            {tracks.map((t, i) => <TrackCard key={t.id} track={t} index={i} />)}
          </div>
        </Section>
      )}

      {/* ABSTRACT SUBMISSION + PUBLICATIONS */}
      <Section id="abstract" tone="paper" containerClassName="grid gap-6 lg:grid-cols-2">
        <Card className="reveal p-card">
          <Eyebrow className="self-start">Call for abstracts</Eyebrow>
          <Heading level={3} className="mt-2.5 mb-3.5">Submit your research</Heading>
          <BodyCopy>Original, unpublished work across all four tracks is welcome. Submit an abstract for oral or poster presentation.</BodyCopy>
          <CheckList items={[
            <>Deadline: <D k="Abstract Deadline" fb="25 November 2026" /></>,
            'Oral and poster presentation formats',
            'Peer-reviewed by the scientific committee',
          ]} />
          <Button asChild variant="navy" className="mt-6 self-start px-6 py-3.5"><Link href="/abstract">Submit Abstract <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
        </Card>

        <Card id="publications" className="reveal p-card">
          <Eyebrow className="self-start">Publications</Eyebrow>
          <Heading level={3} className="mt-2.5 mb-3.5">Book of Abstracts &amp; journals</Heading>
          <BodyCopy>Every accepted abstract is published in the SAINTS 2027 Book of Abstracts. Selected papers may be invited to conference proceedings, edited books or special issues of partner journals, subject to peer review.</BodyCopy>
          <CheckList items={['Book of abstracts with an ISBN', 'Conference proceedings and edited books', 'Special issues of partner journals']} />
          <LinkArrow href="/abstract#publication" className="mt-6 self-start">Publication details</LinkArrow>
        </Card>
      </Section>

      {/* SCHEDULE */}
      <Section id="schedule">
        <div className={sectionHead}>
          <Eyebrow>Programme</Eyebrow>
          <Heading>Three days at a glance</Heading>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {DAY_PLANS.map((items, i) => (i + 1 > dayCount ? null : (
            <Card key={i} className="reveal p-card transition-colors duration-300 hover:border-primary-700">
              <p className="text-xs leading-[1.3] font-semibold tracking-[0.12em] text-accent-600 uppercase">Day {i + 1}</p>
              <p className="mt-1.5 mb-[18px] font-display text-[1.6rem] leading-[1.2] font-medium tracking-[-0.012em] text-primary-950 text-balance">{dayDate(i + 1)}</p>
              <ul className="grid gap-2.5 border-t border-[#ece9e0] pt-4 text-[0.9375rem] text-muted-ink">
                {items.map((it) => <li key={it}>{it}</li>)}
              </ul>
            </Card>
          )))}
        </div>
        <p className="mt-6 text-sm text-gray-500">The detailed programme will be published on <D k="Program Announcement" fb="20 December 2026" />.</p>
      </Section>

      {/* PLACES TO VISIT (sheet: places_to_visit) */}
      {places.length > 0 && (
        <Section id="visit" tone="paper">
          <div className={sectionHead}><Heading>Places to visit</Heading></div>
          <Collapsible className="grid grid-cols-2 gap-3.5 md:max-[1099px]:grid-cols-3 min-[1100px]:grid-cols-4" limit={4}>
            {places.map((r, i) => {
              const linked = isHttp(r.ptv_link);
              const inner = (
                <>
                  {imageSrc(r.ptv_image, 'places') && (
                    <SheetImage
                      src={sized(imageSrc(r.ptv_image, 'places')!, 640)} alt="" fill sizes="(min-width: 1100px) 25vw, (min-width: 768px) 33vw, 50vw"
                      className="object-cover transition-transform duration-[600ms] ease-out group-hover/place:scale-105"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-primary-950/85 to-transparent px-4 pt-9 pb-3.5 text-white">
                    <h3 className="text-[0.9375rem] leading-[1.3] font-semibold tracking-[-0.006em]">{r.ptv_title}</h3>
                    {r.ptv_desc && <p className="mt-0.5 text-[0.8125rem] opacity-85">{r.ptv_desc}</p>}
                  </div>
                </>
              );
              const cls = 'group/place reveal relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-primary-50';
              return linked
                ? <a key={r.ptv_id ?? i} href={r.ptv_link} target="_blank" rel="noopener" className={cls}>{inner}</a>
                : <div key={r.ptv_id ?? i} className={cls}>{inner}</div>;
            })}
          </Collapsible>
        </Section>
      )}

      {/* GALLERY (sheet: gallery_images) */}
      {gallery.length > 0 && (
        <Section id="gallery">
          <div className={sectionHead}><Heading>From previous editions</Heading></div>
          <div className="reveal grid grid-cols-2 gap-3 md:grid-cols-4">
            {gallery.map((r, i) => (
              <figure key={r.image_id ?? i} className="group relative aspect-[4/3] overflow-hidden rounded-[18px] bg-primary-50">
                <SheetImage
                  src={sized(imageSrc(r.image_url, 'gallery')!, 900)} alt={r.image_title ?? ''} fill sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-105"
                />
                {r.image_title && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-primary-950/80 to-transparent px-3.5 pt-7 pb-3 text-[0.8125rem] font-semibold text-white">
                    {r.image_title}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </Section>
      )}

      {/* FAQ (sheet: faqs) */}
      {faqs.length > 0 && (
        <Section id="faq" tone="paper">
          <div className="reveal mb-10"><Heading>Frequently asked questions</Heading></div>
          <Accordion type="single" collapsible className="grid gap-2.5">
            {faqs.map((r, i) => (
              <AccordionItem
                key={r.faq_id ?? i} value={r.faq_id ?? String(i)}
                className="reveal border border-hairline bg-white last:border-b data-[state=open]:border-primary-700"
              >
                <AccordionTrigger className="relative w-full cursor-pointer py-[18px] pr-14 pl-[22px] text-[1.0625rem] leading-[1.4] font-semibold text-primary-950 after:absolute after:top-1/2 after:right-[22px] after:-translate-y-1/2 after:text-[22px] after:font-normal after:text-accent-600 after:transition-transform after:duration-300 after:content-['+'] data-[state=open]:after:rotate-45">
                  {r.faq_question}
                </AccordionTrigger>
                <AccordionContent className="max-w-[70ch] px-[22px] pb-5 leading-[1.65] text-muted-ink">
                  <div dangerouslySetInnerHTML={{ __html: richText(r.faq_answer ?? '') }} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Section>
      )}

      {/* REGISTER CTA */}
      <Section id="join" tone="navy" containerClassName="reveal text-center">
        <Heading className="text-white">Take part in SAINTS 2027</Heading>
        <p className="mb-9 text-lg text-white/75">
          Abstracts are accepted until <D k="Abstract Deadline" fb="25 November 2026" />. Registration closes on <D k="Final Registration" fb="31 December 2026" />.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg"><Link href="/abstract">Submit Abstract <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/registration">Registration &amp; fees</Link></Button>
        </div>
      </Section>
    </>
  );
}

/**
 * The page content comes from the (cached) sheet. It sits behind Suspense so a cold cache streams in behind a
 * placeholder instead of blocking the navigation; with a warm cache it is part of the static shell.
 */
export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-[92vh] bg-primary-950" aria-busy="true" />}>
      <HomeContent />
    </Suspense>
  );
}
