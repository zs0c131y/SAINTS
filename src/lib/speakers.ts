import { imageSrc, sized } from './format';
import { LOCAL_SPEAKER_PHOTOS } from './site';

/**
 * Photo candidates for a speaker, best first: the sheet's photo (a link, or a file name in
 * `public/assets/images/speakers/`), then the copy served from this site. The card falls through the list
 * if an image fails to load (e.g. an expired link), then to a placeholder.
 */
export function speakerPhotoUrls(speaker: { speaker_fullname?: string; speaker_image?: string }, width = 160): string[] {
  const urls: string[] = [];
  const own = imageSrc(speaker.speaker_image, 'speakers');
  if (own) urls.push(sized(own, width));
  const local = LOCAL_SPEAKER_PHOTOS.find(([re]) => re.test(speaker.speaker_fullname ?? ''));
  if (local && !urls.includes(local[1])) urls.push(local[1]);
  return urls;
}
