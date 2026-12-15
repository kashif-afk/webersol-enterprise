import { renderOgImage, ogImageSize } from '@/lib/ogImage';
import { servicesSeo } from '@/lib/servicesSeo';

export const dynamic = 'force-static';
export const alt = servicesSeo['performance-growth'].name;
export const size = ogImageSize;
export const contentType = 'image/png';

export default function Image() {
  return renderOgImage(servicesSeo['performance-growth'].ogHeadline);
}
