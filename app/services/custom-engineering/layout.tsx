import type { Metadata } from 'next';
import { serviceMetadata, serviceJsonLd } from '@/lib/servicesSeo';
import { ServiceRelatedPosts } from '@/components/ServiceRelatedPosts';

export const metadata: Metadata = serviceMetadata('custom-engineering');

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd('custom-engineering')) }} />
      {children}
      <ServiceRelatedPosts category="custom-engineering" />
    </>
  );
}
