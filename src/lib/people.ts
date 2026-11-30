import type { Row } from './sheet';
import { speakerPhotoUrls } from './speakers';

export interface Person {
  name: string;
  affiliation: string;
  category: string;
  tracks: string[];
  /** Candidate photo URLs, best first. */
  photos: string[];
}

const key = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/** Sheet speaker rows to people. The sheet lists someone once per track, so rows with the same name are merged. */
export function toPeople(rows: Row[], width = 360): Person[] {
  const out = new Map<string, Person>();
  for (const r of rows) {
    const name = (r.speaker_fullname ?? '').replace(/\s+/g, ' ').replace(/[,\s]+$/, '').trim();
    if (!name) continue;
    const k = key(name);
    const track = r.speaker_track ?? '';
    const existing = out.get(k);
    if (existing) {
      if (track && !existing.tracks.includes(track)) existing.tracks.push(track);
      if (!existing.photos.length) existing.photos = speakerPhotoUrls({ ...r, speaker_fullname: name }, width);
      continue;
    }
    out.set(k, {
      name,
      affiliation: (r.speaker_affiliation ?? '').trim(),
      category: (r.speaker_category ?? '').trim(),
      tracks: track ? [track] : [],
      photos: speakerPhotoUrls({ ...r, speaker_fullname: name }, width),
    });
  }
  return [...out.values()];
}

/** "Prof. Ange Nzihou" gives "AN": two initials, skipping titles. */
export function initials(name: string): string {
  const words = name.replace(/\b(prof|dr|mr|mrs|ms)\b\.?/gi, '').replace(/[().,]/g, '').split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words[words.length - 1]![0] : '')).toUpperCase();
}

