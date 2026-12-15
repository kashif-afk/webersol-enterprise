import type { Metadata } from 'next';

const BASE_URL = 'https://webersol.com';

export type ServiceSlug = 'ai-automation' | 'custom-engineering' | 'financial-erp' | 'performance-growth';

interface ServiceSeo {
  name: string;
  /** Page title (the site template appends " | Webersol"). Keep it under about 50 characters. */
  title: string;
  description: string;
  /** Headline printed on the social-share image. */
  ogHeadline: string;
}

export const servicesSeo: Record<ServiceSlug, ServiceSeo> = {
  'ai-automation': {
    name: 'AI Automation, LLM and RAG Systems',
    title: 'AI Automation, LLM & RAG Systems',
    description:
      'Custom AI agents, LLM and RAG systems and workflow automation that run in production. Webersol builds AI that executes real business work, not demos.',
    ogHeadline: 'Build AI Systems That Actually Execute',
  },
  'custom-engineering': {
    name: 'Custom Software and Platform Engineering',
    title: 'Custom Software & Platform Engineering',
    description:
      'Scalable, reliable custom software: web platforms, APIs, cloud architecture and mobile apps, engineered by Webersol for performance and the long run.',
    ogHeadline: 'Build for Scale. Engineer for Reliability.',
  },
  'financial-erp': {
    name: 'Financial ERP and Ledger Systems',
    title: 'Financial ERP & Ledger Systems',
    description:
      'Mission-critical financial core, double-entry ledger and ERP systems with audit trails and reconciliation, engineered by Webersol for accuracy at scale.',
    ogHeadline: 'Mission-Critical Financial Core & Ledger Systems',
  },
  'performance-growth': {
    name: 'SEO, Performance Marketing and Growth',
    title: 'SEO, Performance Marketing & Growth',
    description:
      'Be found, be chosen: SEO, generative engine optimisation, paid search and social media from Webersol to bring in more qualified leads.',
    ogHeadline: 'Be Found. Be Chosen.',
  },
};

const url = (slug: ServiceSlug) => `${BASE_URL}/services/${slug}`;

export function serviceMetadata(slug: ServiceSlug): Metadata {
  const s = servicesSeo[slug];
  return {
    title: s.title,
    description: s.description,
    alternates: { canonical: `${url(slug)}/` },
    openGraph: { type: 'website', title: `${s.title} | Webersol`, description: s.description, url: `${url(slug)}/` },
    twitter: { card: 'summary_large_image', title: `${s.title} | Webersol`, description: s.description },
  };
}

/** Service + breadcrumb structured data for a service page. */
export function serviceJsonLd(slug: ServiceSlug) {
  const s = servicesSeo[slug];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url(slug)}/#service`,
        name: s.name,
        description: s.description,
        url: `${url(slug)}/`,
        provider: { '@id': `${BASE_URL}/#organization` },
        areaServed: 'Worldwide',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: s.name, item: `${url(slug)}/` },
        ],
      },
    ],
  };
}
