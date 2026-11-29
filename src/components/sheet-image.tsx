import Image, { type ImageProps } from 'next/image';
import { OPTIMISED_CLOUDS } from '@/lib/site';

type Props = Omit<ImageProps, 'src' | 'alt' | 'unoptimized'> & { src: string; alt?: string };

/**
 * next/image for a URL that comes from the Google Sheet. Local paths and our Cloudinary accounts go
 * through the Next.js optimiser; any other host (an organiser can paste anything) is served as-is, so
 * a new host in the sheet never breaks the page.
 */
export default function SheetImage({ src, alt = '', ...rest }: Props) {
  let optimise = src.startsWith('/');
  if (!optimise) {
    try {
      const u = new URL(src);
      optimise = u.hostname === 'res.cloudinary.com' && OPTIMISED_CLOUDS.some((c) => u.pathname.startsWith(`/${c}/`));
    } catch { /* malformed: serve as-is */ }
  }
  return <Image src={src} alt={alt} unoptimized={!optimise} {...rest} />;
}
