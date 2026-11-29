'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { ChevronDown, Mail, Menu } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { LEGACY_EDITIONS } from '@/lib/site';
import type { NavTrack } from './header-desktop-nav';

const row = 'flex min-h-12 w-full items-center justify-between px-1 py-3.5 text-left text-base font-semibold text-primary-950 outline-none transition-colors hover:text-primary-700 focus-visible:ring-2 focus-visible:ring-primary-600';
const subRow = 'block rounded-r-[10px] border-l-2 border-primary-600/20 px-3.5 py-3 text-[15px] leading-snug text-gray-500 transition-colors hover:border-primary-600 hover:bg-primary-50 hover:text-primary-700';
const accordionRow = `${row} data-[state=open]:text-primary-700 [&[data-state=open]>svg]:rotate-180`;

const LINKS: { href: Route; label: string }[] = [
  { href: '/', label: 'Home' },
  { href: '/#about', label: 'About' },
];
const LINKS_AFTER: { href: Route; label: string }[] = [
  { href: '/registration', label: 'Registration' },
  { href: '/#publications', label: 'Publications' },
  { href: '/#schedule', label: 'Schedule' },
  { href: '/#gallery', label: 'Gallery' },
  { href: '/committee', label: 'Committee' },
];

interface Props { tracks: NavTrack[]; contactEmail: string }

/** Phone and tablet navigation: a shadcn Sheet sliding in from the right. */
export default function HeaderMobileMenu({ tracks, contactEmail }: Props) {
  const link = (l: { href: Route; label: string }) => (
    <li key={l.href} className="border-b border-[#eee9de]">
      <SheetClose asChild><Link href={l.href} className={row}>{l.label}</Link></SheetClose>
    </li>
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          type="button" aria-label="Open navigation menu"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary-600/20 bg-primary-50/90 text-primary-700 outline-none transition-colors hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </SheetTrigger>

      <SheetContent side="right" className="w-[88%] gap-0 overflow-y-auto bg-white p-0 sm:max-w-sm">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Mobile" className="px-5 pb-6 pt-14">
          <ul>
            {LINKS.map(link)}

            <li className="border-b border-[#eee9de]">
              <Accordion type="single" collapsible>
                <AccordionItem value="speakers" className="border-0">
                  <AccordionTrigger className={accordionRow}>
                    Speakers <ChevronDown aria-hidden="true" className="size-3.5 transition-transform duration-300" />
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-0.5 pb-3 pl-3.5">
                      {tracks.map((t) => (
                        <li key={t.id}>
                          <SheetClose asChild><Link href={`/track/${t.id}`} className={subRow}>{t.title}{t.theme ? `: ${t.theme}` : ''}</Link></SheetClose>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </li>

            {LINKS_AFTER.map(link)}

            <li className="border-b border-[#eee9de]">
              <Accordion type="single" collapsible>
                <AccordionItem value="legacy" className="border-0">
                  <AccordionTrigger className={accordionRow}>
                    Legacy <ChevronDown aria-hidden="true" className="size-3.5 transition-transform duration-300" />
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-0.5 pb-3 pl-3.5">
                      {LEGACY_EDITIONS.map((e) => (
                        <li key={e.label}><a href={e.href} target="_blank" rel="noopener" className={subRow}>{e.label}<span className="sr-only"> (opens in a new tab)</span></a></li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </li>
          </ul>

          <div className="mt-5 grid grid-cols-[1.4fr_1fr] gap-2.5">
            <SheetClose asChild><Button asChild size="lg" className="px-3 py-4 text-sm"><Link href="/abstract">Submit Abstract</Link></Button></SheetClose>
            <SheetClose asChild><Button asChild variant="ghost" size="lg" className="px-3 py-4 text-sm"><Link href="/registration">Register</Link></Button></SheetClose>
          </div>
          <p className="mt-4 text-center text-[13px] text-gray-500">
            <a href={`mailto:${contactEmail}`} className="inline-flex items-center gap-1.5 hover:text-primary-700">
              <Mail aria-hidden="true" className="size-3.5 text-accent-600" /> {contactEmail}
            </a>
          </p>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
