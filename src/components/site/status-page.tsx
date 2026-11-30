import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Lattice from '@/components/site/lattice';

/** Standalone status page (404 / error). Lives outside the site layout, so it brings its own frame. */
export default function StatusPage({
  code, title, lead, action, shortcuts,
}: { code: string; title: string; lead: string; action: ReactNode; shortcuts: { href: Route; label: string }[] }) {
  return (
    <div className="on-dark grain relative isolate flex min-h-svh flex-col overflow-hidden bg-ink text-white">
      <Lattice className="absolute inset-0 -z-10 size-full opacity-60" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(50%_50%_at_50%_110%,rgba(245,184,46,0.25),transparent)]" />

      <header className="wrap flex h-24 items-center">
        <Link href="/" aria-label="SAINTS 2027 home" className="rounded-full bg-white px-5 py-2.5">
          <Image src="/assets/images/logos/saints_main.webp" alt="" width={330} height={128} className="h-8 w-auto" />
        </Link>
      </header>

      <main aria-labelledby="page-title" className="wrap flex flex-1 flex-col justify-center pb-24">
        <p className="font-mono text-sm tracking-[0.2em] text-signal uppercase">Error {code}</p>
        <h1 id="page-title" className="mt-4 max-w-4xl font-display text-[clamp(3.5rem,10vw,9rem)] leading-[0.92] tracking-[-0.02em] text-white">{title}</h1>
        <p className="mt-6 max-w-md text-lg text-white/70">{lead}</p>
        <div className="mt-9">{action}</div>
        <nav aria-label="Conference links" className="mt-14">
          <ul className="flex flex-wrap gap-2">
            {shortcuts.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white/80 transition-colors hover:border-white/50 hover:text-white">
                  {s.label} <span aria-hidden="true">&rarr;</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
}

/** The primary action ("Back to home", "Try again"). Style a <Link> or <button> with it. */
export const statusAction = 'inline-flex h-13 items-center gap-2.5 rounded-full bg-signal px-8 font-medium text-ink outline-none transition-[background-color,box-shadow] hover:bg-[#ffc94d] hover:shadow-[0_8px_32px_-6px_rgba(245,184,46,0.55)] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink';
