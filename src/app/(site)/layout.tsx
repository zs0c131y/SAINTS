import type { ReactNode } from 'react';
import Footer from '@/components/site/footer';
import Header from '@/components/site/header';
import { dateText } from '@/lib/content';
import { CONTACT_EMAIL } from '@/lib/site';

/** Everything except the 404 page: skip link, header and footer. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const dates = await dateText('Conference Dates', '6–8 January 2027');

  return (
    <>
      <a
        href="#main"
        className="sr-only z-100 rounded-full bg-signal px-5 py-3 text-sm font-semibold text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Header dates={dates} contactEmail={CONTACT_EMAIL} />
      <main id="main" tabIndex={-1} className="block outline-none">{children}</main>
      <Footer dates={dates} />
    </>
  );
}
