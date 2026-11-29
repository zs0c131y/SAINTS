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
    [pad(Math.floor(d / 864e5)), 'Days'],
    [pad(Math.floor(d / 36e5) % 24), 'Hrs'],
    [pad(Math.floor(d / 6e4) % 60), 'Min'],
    [pad(Math.floor(d / 1e3) % 60), 'Sec'],
  ];

  return (
    <div
      id="countdown"
      role="timer"
      aria-label="Time until the conference begins"
      className="flex items-center justify-between gap-2 bg-primary-950 p-card-sm text-white"
    >
      {parts.map(([value, label]) => (
        <div key={label} className="flex-1 text-center">
          <b suppressHydrationWarning className="block font-display text-[1.9rem] leading-none font-medium tabular-nums">{value}</b>
          <span className="text-[0.6875rem] font-semibold tracking-[0.1em] text-white/60 uppercase">{label}</span>
        </div>
      ))}
    </div>
  );
}
