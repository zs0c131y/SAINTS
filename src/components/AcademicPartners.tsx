'use client';

import { ChevronDown } from 'lucide-react';
import { LogoGrid } from './site/home-logo-grid';
import { expandableStyle, FRAME_HEIGHT, useExpandable } from './site/use-expandable';
import type { Logo } from '@/data/partners';
import { cn } from '@/lib/utils';

const COLLAPSED = 364; // px: about three rows of logos
const BUTTON_SHIFT = 38; // px the button's top margin changes between collapsed (-18) and open (20)
const measureCollapsed = () => COLLAPSED;

/** Academic partner logos: about three rows; opens and folds with one synchronised height/scroll animation. */
export default function AcademicPartners({ logos }: { logos: Logo[] }) {
  const { rootRef, contentRef, open, toggle } = useExpandable({ measureCollapsed, shiftExtra: BUTTON_SHIFT });

  return (
    <div ref={rootRef} style={expandableStyle(COLLAPSED)}>
      <div
        className={cn(
          'overflow-hidden [overflow-anchor:none] [mask-image:linear-gradient(#000_calc(78%+22%*var(--p)),transparent)] [@media(scripting:none)]:!max-h-none [@media(scripting:none)]:![mask-image:none]',
          FRAME_HEIGHT,
        )}
      >
        <div ref={contentRef}>
          <LogoGrid logos={logos} variant="academic" id="pub-academic-grid" />
        </div>
      </div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="pub-academic-grid"
        onClick={toggle}
        className="group/more relative z-10 mx-auto mt-[calc(-18px+38px*var(--p))] flex cursor-pointer items-center gap-2 rounded-full border border-[#d9d5c7] bg-white py-[7px] pr-4 pl-[18px] text-[0.6875rem] font-semibold tracking-[0.1em] text-primary-950 uppercase shadow-[0_4px_12px_-6px_#08133040] outline-none transition-[border-color,box-shadow,transform] duration-300 ease-out hover:border-accent-500 hover:shadow-[0_6px_16px_-8px_#08133059] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2 [@media(scripting:none)]:hidden"
      >
        {open ? 'Show fewer' : 'Show all partners'}
        <ChevronDown className={cn('size-3 text-accent-600 transition-transform duration-500 ease-out', open && 'rotate-180')} aria-hidden="true" />
      </button>
    </div>
  );
}
