import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import D from '@/components/D';
import PageHero from '@/components/PageHero';
import SheetImage from '@/components/sheet-image';
import { Eyebrow, Heading, Section } from '@/components/site/typography';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getFees, getSteps } from '@/lib/content';
import { imageSrc, money, sized } from '@/lib/format';
import { sanitize } from '@/lib/sanitize';
import { pageMetadata } from '@/lib/seo';
import { REGISTRATION_FORM } from '@/lib/site';


export const metadata = pageMetadata({
  title: 'Registration',
  description: 'Registration for SAINTS 2027: fee categories, early-bird rates and how to register.',
  path: '/registration',
});

/** Shown only if the registration_fee tab is empty or unreachable. */
const FALLBACK_FEES: [string, string, string][] = [
  ['UG/PG Students', '1500', '2000'], ['Research Scholars', '2000', '2500'], ['Faculty / Scientist (India)', '5000', '6000'],
  ['Industry Professionals', '10000', '12000'], ['International Students', 'USD 50', 'USD 75'], ['International Delegates', 'USD 200', 'USD 250'],
  ['Accompanying Person', '2000', '2500'],
];

export default async function RegistrationPage() {
  const [feeRows, steps] = await Promise.all([getFees(), getSteps()]);
  const fees = feeRows.length
    ? feeRows.map((r) => ({ category: r.reg_category ?? '', early: r.reg_fee_early_bird, regular: r.reg_fee_regular }))
    : FALLBACK_FEES.map(([category, early, regular]) => ({ category, early, regular }));

  return (
    <>
      <PageHero
        reveal
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Registration' }]}
        eyebrow="Join us"
        title="Registration"
        lead={<>Early bird rates apply until <D k="Early Bird Deadline" fb="20 November 2026" />.</>}
        actions={<>
          <Button asChild size="lg"><Link href="#fees">View fees <ArrowRight data-arrow /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/abstract">Submit Abstract</Link></Button>
        </>}
      />

      <Section id="fees">
        <div className="reveal mb-12 max-w-2xl">
          <Eyebrow>Registration</Eyebrow>
          <Heading>Registration fees</Heading>
        </div>
        <div className="grid gap-4 min-[560px]:grid-cols-2 min-[900px]:grid-cols-3 min-[1200px]:grid-cols-4">
          {fees.map((f) => (
            <Card key={f.category} className="reveal p-card-sm transition-colors duration-200 hover:border-primary-700">
              <h3 className="min-h-[2.6em] text-base font-semibold leading-[1.3] tracking-[-0.006em] text-primary-950">{f.category}</h3>
              <dl className="mt-4 grid">
                <div className="flex items-baseline justify-between border-t border-[#efece4] py-2.5">
                  <dt className="text-[0.6875rem] font-semibold uppercase leading-[1.3] tracking-[0.12em] text-[#8a8576]">Early bird</dt>
                  <dd className="font-display text-[1.45rem] font-medium tabular-nums text-accent-600">{money(f.early, 'TBA')}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-[#efece4] py-2.5">
                  <dt className="text-[0.6875rem] font-semibold uppercase leading-[1.3] tracking-[0.12em] text-[#8a8576]">Regular</dt>
                  <dd className="font-display text-[1.45rem] font-medium tabular-nums text-primary-700">{money(f.regular, 'TBA')}</dd>
                </div>
              </dl>
            </Card>
          ))}
        </div>
        <ul className="mt-8 space-y-1 text-sm text-gray-500">
          <li>* All fees are inclusive of taxes where applicable.</li>
          <li>* Early bird rates apply until <D k="Early Bird Deadline" fb="20 November 2026" />.</li>
        </ul>
      </Section>

      {steps.length > 0 && (
        <Section tone="paper" id="register" containerClassName="max-w-4xl">
          <div className="reveal mb-10">
            <Eyebrow>How to register</Eyebrow>
            <Heading>Registration steps</Heading>
          </div>
          <ol className="grid gap-3.5">
            {steps.map((r, i) => (
              <li key={r.reg_step_id ?? i} className="reveal flex gap-[18px] border border-hairline bg-white p-card-sm">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-950 text-base font-bold leading-none text-white tabular-nums">{i + 1}</span>
                <div className="min-w-0">
                  <p className="pt-1.5 font-semibold leading-normal text-primary-950" dangerouslySetInnerHTML={{ __html: sanitize(r.reg_step_title ?? '') }} />
                  {r.reg_step_description && <p className="mt-1.5 leading-[1.6] text-muted-ink" dangerouslySetInnerHTML={{ __html: sanitize(r.reg_step_description) }} />}
                  {imageSrc(r.reg_step_screenshot, 'registration') && (
                    <SheetImage
                      src={sized(imageSrc(r.reg_step_screenshot, 'registration')!, 900)} alt={`Step ${i + 1} screenshot`} width={900} height={560} sizes="(min-width: 768px) 640px, 90vw"
                      className="mt-3.5 h-auto w-full max-w-[640px] border border-hairline"
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div id="registration-form" className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3.5">
            <Button asChild variant="navy" size="lg">
              <a href={REGISTRATION_FORM} target="_blank" rel="noopener">Open the registration form <ExternalLink data-arrow /></a>
            </Button>
            <p className="text-sm text-muted-ink">Keep your payment receipt ready to upload.</p>
          </div>
        </Section>
      )}
    </>
  );
}
