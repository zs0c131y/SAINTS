'use client';

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the root layout, so it renders
 * its own <html> and <body>, and the app's CSS and fonts may not be there: only inline styles are safe.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0, textAlign: 'center', color: '#081330' }}>
        <div>
          <h1>Something went wrong</h1>
          <p>The site could not be loaded. Please try again in a moment.</p>
          <button type="button" onClick={reset} style={{ padding: '10px 20px', border: 0, borderRadius: 4, background: '#081330', color: '#fff', font: 'inherit', cursor: 'pointer' }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
