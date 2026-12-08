import { packages, priceFor } from './packages';

const BASE_URL = 'https://webersol.com';

/** Site-wide Organization + WebSite structured data (rendered once in the root layout). */
export const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: 'Webersol',
      url: BASE_URL,
      logo: `${BASE_URL}/logo.png`,
      email: 'info@webersol.com',
      sameAs: [
        'https://www.linkedin.com/company/webersol/',
        'https://www.facebook.com/WeberItSolutions',
        'https://www.instagram.com/webitsol/',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: 'Webersol',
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
