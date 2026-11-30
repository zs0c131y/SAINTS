import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import SheetImage from '@/components/sheet-image';
import D from '@/components/site/d';
import PageHero from '@/components/site/page-hero';
import { Section, SectionHead } from '@/components/site/section';
import { Button } from '@/components/ui/button';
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
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Registration' }]}
        eyebrow="Join us"
        title={<>Reserve your <em>seat</em></>}
        lead={<>Early bird rates apply until <D k="Early Bird Deadline" fb="20 November 2026" />. Registration closes on <D k="Final Registration" fb="31 December 2026" />.</>}
        actions={<>
          <Button asChild size="lg"><Link href="#fees">View fees <ArrowRight data-arrow aria-hidden="true" /></Link></Button>
          <Button asChild size="lg" variant="glass"><Link href="/abstract">Submit abstract</Link></Button>
        </>}
      />

      <Section id="fees">
        <SectionHead eyebrow="Fees" title={<>Registration <em>fees</em></>} lead="Choose the category that matches you. Fees are inclusive of taxes where applicable." />
        <div className="reveal overflow-hidden rounded-3xl border border-line bg-white">
          <div className="hidden grid-cols-[1.6fr_1fr_1fr] gap-4 border-b border-line bg-paper-2/60 px-8 py-4 font-mono text-[0.6875rem] tracking-[0.16em] text-mute uppercase sm:grid">
            <span>Category</span><span>Early bird</span><span>Regular</span>
          </div>
          <ul className="divide-y divide-line">
            {fees.map((f) => (
              <li key={f.category} className="group grid grid-cols-2 items-baseline gap-x-4 gap-y-2 px-6 py-6 transition-colors hover:bg-paper sm:grid-cols-[1.6fr_1fr_1fr] sm:px-8">
                <h3 className="col-span-2 text-lg font-semibold tracking-tight text-ink sm:col-span-1">{f.category}</h3>
                <p className="font-display text-3xl text-ink">
                  <span className="mb-0.5 block font-mono text-[0.625rem] tracking-[0.16em] text-mute uppercase sm:hidden">Early bird</span>
                  {money(f.early, 'TBA')}
                </p>
                <p className="font-display text-3xl text-mute">
                  <span className="mb-0.5 block font-mono text-[0.625rem] tracking-[0.16em] uppercase sm:hidden">Regular</span>
                  {money(f.regular, 'TBA')}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {steps.length > 0 && (
        <Section tone="white" id="register" containerClassName="grid items-start gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <div className="lg:sticky lg:top-32">
            <SectionHead className="mb-8 md:mb-8" eyebrow="How to register" title={<>Five <em>steps</em></>} lead="Pay the fee, download the receipt, then complete the registration form." />
            <Button asChild size="lg" variant="ink" id="registration-form">
              <a href={REGISTRATION_FORM} target="_blank" rel="noopener">Open registration form <ExternalLink aria-hidden="true" /></a>
            </Button>
            <p className="mt-3 text-sm text-mute">Keep your payment receipt ready to upload.</p>
          </div>
          <ol className="grid gap-4">
            {steps.map((r, i) => {
              const shot = imageSrc(r.reg_step_screenshot, 'registration');
              return (
                <li key={r.reg_step_id ?? i} className="reveal flex gap-5 rounded-3xl border border-line bg-paper p-6 md:p-8">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink font-mono text-sm text-signal">{String(i + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1">
                    <p className="pt-2 text-lg leading-snug font-medium text-ink" dangerouslySetInnerHTML={{ __html: sanitize(r.reg_step_title ?? '') }} />
                    {r.reg_step_description && <p className="mt-2 leading-relaxed text-body" dangerouslySetInnerHTML={{ __html: sanitize(r.reg_step_description) }} />}
                    {shot && (
                      <SheetImage
                        src={sized(shot, 900)} alt={`Step ${i + 1} screenshot`} width={900} height={560} sizes="(min-width: 1024px) 560px, 90vw"
                        className="mt-5 h-auto w-full max-w-xl rounded-2xl border border-line"
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      )}
    </>
  );
}
