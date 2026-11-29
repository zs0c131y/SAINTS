'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { ArrowRight, Calendar, ChevronDown, SquareArrowOutUpRight } from 'lucide-react';
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { LEGACY_EDITIONS } from '@/lib/site';
import { cn } from '@/lib/utils';

export interface NavTrack { id: string; title: string; theme: string }

/** Flat link with a gold underline that slides in on hover and stays on the current item. */
const navItem = [
  'relative inline-flex items-center gap-1.5 whitespace-nowrap px-(--nx) py-2.5 text-sm font-medium tracking-[0.01em] text-gray-700 outline-none transition-colors',
  '[--nx:9px] min-[1360px]:[--nx:14px]',
  'after:absolute after:inset-x-(--nx) after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-accent-500 after:transition-transform after:duration-300 after:ease-out',
  'hover:text-primary-950 hover:after:scale-x-100 focus-visible:text-primary-950 focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2',
  'data-[active]:font-semibold data-[active]:text-primary-950 data-[active]:after:scale-x-100 data-[state=open]:text-primary-950 data-[state=open]:after:scale-x-100',
].join(' ');

const panel = 'relative max-w-[90vw] rounded-xl border border-[#e6e3da] border-t-[3px] border-t-accent-500 bg-white p-2 shadow-[0_28px_48px_-20px_rgb(8_19_48/0.4),0_2px_6px_rgb(8_19_48/0.06)] before:absolute before:inset-x-0 before:-top-4 before:h-4';
const rowLink = 'group/row flex items-center gap-3 rounded-lg px-3 py-2.5 text-gray-700 outline-none transition-colors hover:bg-paper focus-visible:bg-paper focus-visible:ring-2 focus-visible:ring-primary-600';
const badge = 'inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-[13px] font-bold text-primary-700 transition-colors group-hover/row:bg-primary-700 group-hover/row:text-white group-focus-visible/row:bg-primary-700 group-focus-visible/row:text-white';
const rowArrow = 'size-[11px] shrink-0 -translate-x-1.5 text-accent-600 opacity-0 transition duration-300 group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100';

function Item({ href, label, active }: { href: Route; label: string; active: boolean }) {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink asChild active={active}>
        <Link href={href} className={navItem} aria-current={active ? 'page' : undefined}>{label}</Link>
      </NavigationMenuLink>
    </NavigationMenuItem>
  );
}

function Chevron() {
  return <ChevronDown aria-hidden="true" className="size-[9px] shrink-0 transition-transform duration-300 group-data-[state=open]/trigger:rotate-180" />;
}

export default function HeaderDesktopNav({ tracks, activeHref }: { tracks: NavTrack[]; activeHref: string }) {
  const is = (h: string) => activeHref === h;
  return (
    <NavigationMenu aria-label="Primary" className="hidden lg:flex">
      <NavigationMenuList className="gap-0 min-[1360px]:gap-1">
        <Item href="/" label="Home" active={is('/')} />
        <Item href="/#about" label="About" active={is('/#about')} />

        <NavigationMenuItem>
          <NavigationMenuTrigger className={cn(navItem, 'cursor-pointer')}>Speakers <Chevron /></NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className={cn(panel, 'w-96')}>
              {tracks.map((t) => (
                <li key={t.id}>
                  <NavigationMenuLink asChild>
                    <Link href={`/track/${t.id}`} className={rowLink}>
                      <span className={badge}>{t.id}</span>
                      <span className="flex flex-1 flex-col leading-tight">
                        <b className="text-sm font-semibold text-primary-950">{t.title}</b>
                        {t.theme && <small className="mt-0.5 whitespace-normal text-xs text-[#8a8576]">{t.theme}</small>}
                      </span>
                      <ArrowRight aria-hidden="true" className={rowArrow} />
                    </Link>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <Item href="/registration" label="Registration" active={is('/registration')} />
        <Item href="/#publications" label="Publications" active={is('/#publications')} />
        <Item href="/#schedule" label="Schedule" active={is('/#schedule')} />
        <Item href="/#gallery" label="Gallery" active={is('/#gallery')} />
        <Item href="/committee" label="Committee" active={is('/committee')} />

        <NavigationMenuItem>
          <NavigationMenuTrigger className={cn(navItem, 'cursor-pointer')}>Legacy <Chevron /></NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className={cn(panel, 'w-52')}>
              {LEGACY_EDITIONS.map((e) => (
                <li key={e.label}>
                  <NavigationMenuLink asChild>
                    <a href={e.href} target="_blank" rel="noopener" className={rowLink}>
                      <span className={badge}><Calendar aria-hidden="true" className="size-3.5" /></span>
                      <span className="flex-1 text-sm font-semibold text-primary-950">{e.label}<span className="sr-only"> (opens in a new tab)</span></span>
                      <SquareArrowOutUpRight aria-hidden="true" className={rowArrow} />
                    </a>
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}
