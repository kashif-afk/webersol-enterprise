import { renderOgImage, ogImageSize } from '@/lib/ogImage';

export const dynamic = 'force-static';
export const alt = 'Packages & Pricing | Webersol';
export const size = ogImageSize;
export const contentType = 'image/png';

export default function Image() {
  return renderOgImage('Marketing Packages: Pick a Lane, Stack What You Need');
}
