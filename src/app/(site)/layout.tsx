import type { ReactNode } from 'react';
import { Suspense } from 'react';
import Footer from '@/components/site/footer';
import Header from '@/components/site/header';
import { dateText } from '@/lib/content';
import { CONTACT_EMAIL } from '@/lib/site';

const FALLBACK_DATES = '6–8 January 2027';

/** The conference dates come from the sheet; until they resolve the chrome renders with the default, so the shell never waits. */
async function SiteHeader() {
  return <Header dates={await dateText('Conference Dates', FALLBACK_DATES)} contactEmail={CONTACT_EMAIL} />;
}

async function SiteFooter() {
  return <Footer dates={await dateText('Conference Dates', FALLBACK_DATES)} />;
}

/** Everything except the 404 page: skip link, header and footer. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-100 rounded-full bg-signal px-5 py-3 text-sm font-semibold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Suspense fallback={<Header dates={FALLBACK_DATES} contactEmail={CONTACT_EMAIL} />}>
        <SiteHeader />
      </Suspense>
      <main id="main" tabIndex={-1} className="block outline-none">{children}</main>
      <Suspense fallback={<Footer dates={FALLBACK_DATES} />}>
        <SiteFooter />
      </Suspense>
    </>
  );
}
