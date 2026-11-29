'use client';

import { useEffect } from 'react';
import StatusPage, { statusAction } from '@/components/site/shell-status-page';

/** Shown if a page throws while rendering. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <StatusPage
      code="Oops"
      title="Something went wrong"
      lead="The page could not be loaded. Please try again in a moment."
      action={<button type="button" className={statusAction} onClick={reset}>Try again</button>}
      shortcuts={[{ href: '/', label: 'Back to home' }]}
    />
  );
}
