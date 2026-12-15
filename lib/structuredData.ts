import { packages, priceFor } from './packages';

const BASE_URL = 'https://webersol.com';

/** Site-wide Organization + WebSite structured data (rendered once in the root layout). */
export const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      // ProfessionalService is a LocalBusiness subtype: lets Google and AI assistants
      // tie the brand to real offices, a phone number and the services it sells.
      '@type': ['Organization', 'ProfessionalService'],
      '@id': `${BASE_URL}/#organization`,
      name: 'Webersol',
      alternateName: 'Weber IT Solutions',
      url: `${BASE_URL}/`,
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.png`, width: 512, height: 512 },
      image: `${BASE_URL}/logo.png`,
      description:
        'Webersol is an AI automation and software engineering company: custom AI agents, LLM and RAG systems, custom software and cloud platforms, financial ERP systems, SEO and performance marketing.',
      email: 'info@webersol.com',
      telephone: '+1-872-284-3026',
      priceRange: '$$',
      address: [
        {
          '@type': 'PostalAddress',
          streetAddress: '105 West 28th Street',
          addressLocality: 'New York',
          addressRegion: 'NY',
          postalCode: '10001',
          addressCountry: 'US',
        },
        {
          '@type': 'PostalAddress',
          addressLocality: 'Johar Town, Lahore',
          addressRegion: 'Punjab',
          addressCountry: 'PK',
        },
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: 'info@webersol.com',
        telephone: '+1-872-284-3026',
        availableLanguage: ['English'],
        areaServed: 'Worldwide',
      },
      areaServed: 'Worldwide',
      knowsAbout: [
        'AI automation',
        'AI agents',
        'LLM and RAG systems',
        'Workflow automation',
        'Custom software development',
        'Cloud architecture',
        'Financial ERP systems',
        'Search engine optimization',
        'Generative engine optimization',
        'Performance marketing',
        'Social media marketing',
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Webersol services',
        itemListElement: [
          ['AI Automation, LLM and RAG Systems', '/services/ai-automation/'],
          ['Custom Software and Platform Engineering', '/services/custom-engineering/'],
          ['Financial ERP and Ledger Systems', '/services/financial-erp/'],
          ['SEO, Performance Marketing and Growth', '/services/performance-growth/'],
          ['Marketing packages', '/packages/'],
        ].map(([name, path]) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name, url: `${BASE_URL}${path}` },
        })),
      },
      sameAs: [
        'https://www.linkedin.com/company/webersol/',
        'https://www.facebook.com/WeberItSolutions',
        'https://www.instagram.com/webitsol/',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: `${BASE_URL}/`,
      name: 'Webersol',
      inLanguage: 'en',
      publisher: { '@id': `${BASE_URL}/#organization` },
    },
  ],
};

/** Packages page: one Service with an Offer per plan (monthly price in USD). */
export const packagesJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Webersol marketing packages',
  itemListElement: packages.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'Service',
      name: `${p.name} (${p.family === 'social' ? 'Social media growth' : 'Search & website'})`,
      description: p.features
        .filter((f) => f.kind !== 'none' && f.kind !== 'inherit')
        .map((f) => f.text)
        .join('; '),
      provider: { '@id': `${BASE_URL}/#organization` },
      offers: {
        '@type': 'Offer',
        url: `${BASE_URL}/packages`,
        priceCurrency: 'USD',
        price: priceFor(p, 1).total,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: p.monthly,
          priceCurrency: 'USD',
          unitText: 'MONTH',
        },
      },
    },
  })),
};
