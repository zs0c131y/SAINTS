import type { Metadata } from 'next';
import Link from 'next/link';
import StatusPage, { statusAction } from '@/components/site/shell-status-page';
import { CONTACT_EMAIL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'Find registration, abstract submission and the conference schedule for SAINTS 2027.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <StatusPage
      full={{ supportEmail: CONTACT_EMAIL }}
      code="404"
      title="Page not found"
      lead="This link may be out of date, or the address may have been mistyped."
      action={<Link href="/" className={statusAction}><span aria-hidden="true">&larr;</span> Back to home</Link>}
      shortcuts={[
        { href: '/registration', label: 'Registration' },
        { href: '/abstract', label: 'Submit an abstract' },
        { href: '/#schedule', label: 'Schedule' },
      ]}
    />
  );
}
