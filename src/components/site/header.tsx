'use client';

import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const NAV: { href: Route; label: string; match: string }[] = [
  { href: '/#tracks', label: 'Tracks', match: '/track' },
  { href: '/speakers', label: 'Speakers', match: '/speakers' },
  { href: '/#programme', label: 'Programme', match: '#' },
  { href: '/committee', label: 'Committee', match: '/committee' },
  { href: '/registration', label: 'Registration', match: '/registration' },
];

export default function Header({ dates, contactEmail }: { dates: string; contactEmail: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (m: string) => m !== '#' && (pathname === m || pathname.startsWith(`${m}/`));

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 rounded-full border border-white/60 bg-white/80 pr-2 pl-5 shadow-[0_10px_40px_-12px_rgba(7,11,27,0.35)] backdrop-blur-xl sm:h-16">
        <Link href="/" aria-label="SAINTS 2027 home" className="flex shrink-0 items-center gap-3 outline-none">
          <Image src="/assets/images/logos/saints_main.webp" alt="" width={330} height={128} priority className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.match) ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-2 text-sm font-medium text-body transition-colors hover:bg-ink/6 hover:text-ink',
                isActive(n.match) && 'bg-ink/6 text-ink',
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="ink" className="hidden h-10 sm:inline-flex">
            <Link href="/abstract">Submit abstract <ArrowUpRight data-arrow aria-hidden="true" /></Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" className="size-10 p-0 lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full gap-0 border-0 bg-ink p-0 text-white sm:max-w-md [&>button]:top-6 [&>button]:right-6 [&>button]:text-white [&>button]:opacity-100">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
              <div className="flex h-full flex-col px-8 pt-24 pb-8">
                <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-white/45 uppercase">SAINTS 2027 · {dates}</p>
                <nav aria-label="Mobile" className="mt-6 flex flex-col">
                  {[{ href: '/' as Route, label: 'Home' }, ...NAV].map((n, i) => (
                    <Link
                      key={n.href}
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-4 border-b border-white/10 py-4 font-display text-4xl text-white transition-colors hover:text-signal"
                    >
                      <span className="font-mono text-xs text-white/30">{String(i + 1).padStart(2, '0')}</span>
                      {n.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto grid gap-3 pt-10">
                  <Button asChild size="lg" onClick={() => setOpen(false)}>
                    <Link href="/abstract">Submit abstract <ArrowUpRight data-arrow aria-hidden="true" /></Link>
                  </Button>
                  <a href={`mailto:${contactEmail}`} className="text-center text-sm text-white/55 hover:text-white">{contactEmail}</a>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
