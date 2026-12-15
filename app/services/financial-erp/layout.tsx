import type { Metadata } from 'next';
import { serviceMetadata, serviceJsonLd } from '@/lib/servicesSeo';
import { ServiceRelatedPosts } from '@/components/ServiceRelatedPosts';

export const metadata: Metadata = serviceMetadata('financial-erp');

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd('financial-erp')) }} />
      {children}
      <ServiceRelatedPosts category="financial-erp" />
    </>
  );
}
