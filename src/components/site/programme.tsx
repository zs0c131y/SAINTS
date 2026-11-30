'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export interface Day { label: string; date: string; theme: string; items: { title: string; note: string }[] }

/** The three conference days as a tabbed, numbered agenda. */
export default function Programme({ days }: { days: Day[] }) {
  return (
    <Tabs defaultValue="0">
      <TabsList>
        {days.map((d, i) => (
          <TabsTrigger key={d.label} value={String(i)}>
            <span className="font-mono text-xs opacity-60">{d.label}</span> {d.date}
          </TabsTrigger>
        ))}
      </TabsList>
      {days.map((d, i) => (
        <TabsContent key={d.label} value={String(i)}>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <p className="font-mono text-xs tracking-[0.16em] text-signal-deep uppercase">{d.label}</p>
              <h3 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] text-ink">{d.theme}</h3>
              <p className="mt-4 text-mute">{d.date}</p>
            </div>
            <ol className="divide-y divide-line border-y border-line">
              {d.items.map((it, n) => (
                <li key={it.title} className="group flex items-baseline gap-5 py-5 sm:gap-8 sm:py-6">
                  <span className="w-8 shrink-0 font-mono text-sm text-mute">{String(n + 1).padStart(2, '0')}</span>
                  <div className="flex-1">
                    <p className="text-xl font-semibold tracking-tight text-ink transition-transform duration-300 group-hover:translate-x-1">{it.title}</p>
                    <p className="mt-1 text-[0.95rem] text-mute">{it.note}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
