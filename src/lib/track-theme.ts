/** Each track gets a colour that follows it across the site. Ids beyond four wrap round. */
export interface TrackTheme { color: string; label: string; blurb: string }

const THEMES: TrackTheme[] = [
  { color: '#f5b82e', label: 'Materials', blurb: 'Advanced materials, polymers, nanostructures, energy storage and devices.' },
  { color: '#34d399', label: 'Life & Climate', blurb: 'Life sciences, environment, climate change and sustainable technologies.' },
  { color: '#a78bfa', label: 'Models & Data', blurb: 'Mathematical and statistical modelling, analysis and computation at scale.' },
  { color: '#38bdf8', label: 'Innovation', blurb: 'Next-generation technologies, from prototype to real-world implementation.' },
];

export function trackTheme(id: string | number): TrackTheme {
  const n = Number(id);
  const i = Number.isFinite(n) && n > 0 ? (n - 1) % THEMES.length : 0;
  return THEMES[i]!;
}
