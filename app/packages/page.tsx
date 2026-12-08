import type { Metadata } from 'next';
import { PackagesPageClient } from '@/components/PackagesPageClient';
import { packagesJsonLd } from '@/lib/structuredData';

const description =
  'Webersol marketing packages: social media growth on Meta (Starter, Growth, Pro) and Google Ads, website and SEO. Pick a plan, choose your billing, and build a bundle.';

export const metadata: Metadata = {
  title: 'Packages & Pricing',
  description,
  openGraph: {
    type: 'website',
    title: 'Packages & Pricing | Webersol',
    description,
    url: 'https://webersol.com/packages',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Packages & Pricing | Webersol',
    description,
  },
  alternates: {
    canonical: 'https://webersol.com/packages',
  },
};

export default function PackagesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(packagesJsonLd) }} />
      <PackagesPageClient />
    </>
  );
}
