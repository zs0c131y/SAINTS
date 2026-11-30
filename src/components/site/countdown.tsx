'use client';

import { useEffect, useState } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');

/** Time until `target` (an ISO date-time). Renders zeros until mounted so server and client markup match. */
export default function Countdown({ target }: { target: string }) {
  const [diff, setDiff] = useState<number | null>(null);

  useEffect(() => {
    const t = new Date(target).getTime();
    const tick = () => setDiff(Math.max(0, t - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  const d = diff ?? 0;
  const parts: [string, string][] = [
    [pad(Math.floor(d / 864e5)), 'days'],
    [pad(Math.floor(d / 36e5) % 24), 'hrs'],
    [pad(Math.floor(d / 6e4) % 60), 'min'],
    [pad(Math.floor(d / 1e3) % 60), 'sec'],
  ];

  return (
    <div role="timer" aria-label="Time until the conference begins" className="flex items-end gap-3 sm:gap-5">
      {parts.map(([value, label], i) => (
        <div key={label} className="flex items-end gap-3 sm:gap-5">
          <div>
            <b suppressHydrationWarning className="block font-mono text-3xl leading-none font-medium text-white tabular-nums sm:text-5xl">{value}</b>
            <span className="mt-2 block font-mono text-[0.625rem] tracking-[0.16em] text-white/45 uppercase">{label}</span>
          </div>
          {i < parts.length - 1 && <span aria-hidden="true" className="pb-5 font-mono text-xl text-white/25 sm:pb-6 sm:text-2xl">:</span>}
        </div>
      ))}
    </div>
  );
}
