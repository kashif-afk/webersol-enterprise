import type { Metadata } from 'next';
import { serviceMetadata, serviceJsonLd } from '@/lib/servicesSeo';
import { ServiceRelatedPosts } from '@/components/ServiceRelatedPosts';

export const metadata: Metadata = serviceMetadata('ai-automation');

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd('ai-automation')) }} />
      {children}
      <ServiceRelatedPosts category="ai-automation" />
    </>
  );
}
