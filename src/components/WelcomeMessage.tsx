'use client';

import { useState } from 'react';
import SheetImage from './sheet-image';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Props {
  html: string;
  by: string;
  sub: string;
  image?: string;
}

/** A welcome message; long text is clamped and a button opens it. `html` is sanitised on the server. */
export default function WelcomeMessage({ html, by, sub, image }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="reveal gap-6 p-card">
      <div
        className={cn('leading-[1.7] text-ink-soft', !open && 'max-h-[9.5em] overflow-hidden [mask-image:linear-gradient(#000_65%,transparent)]')}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="cursor-pointer self-start border-b-2 border-accent-500 pb-0.5 text-[0.9375rem] font-semibold text-primary-700 transition-colors hover:text-primary-950"
      >
        {open ? 'Show less' : 'Read full message'}
      </button>
      <footer className="mt-auto flex items-center gap-4 border-t border-[#ece9e0] pt-5">
        {image && <SheetImage src={image} alt={by} width={96} height={96} sizes="96px" className="size-24 shrink-0 rounded-[18px] object-cover object-top" />}
        <div>
          <p className="font-display text-[1.25rem] leading-[1.2] font-semibold tracking-[-0.008em] text-primary-950">{by}</p>
          <p className="text-[0.8125rem] leading-[1.45] text-muted-ink">{sub}</p>
        </div>
      </footer>
    </Card>
  );
}
