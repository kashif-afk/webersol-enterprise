export type PackageFamily = 'social' | 'search';
export type BillingPeriod = 1 | 3 | 6;

export interface PackageFeature {
  text: string;
  /** Small clarifying note shown after the feature. */
  note?: string;
  /** 'none' = not included (dash); 'inherit' = "Everything in X, plus" header line. */
  kind?: 'none' | 'inherit';
}

export interface PricingPackage {
  id: string;
  family: PackageFamily;
  name: string;
  tagline: string;
  /** Monthly price in USD. */
  monthly: number;
  /** Discount applied when billed 3 months in advance (only some plans). */
  discount3?: number;
  badge?: string;
  popular?: boolean;
  features: PackageFeature[];
}

/** Discount for paying 6 months in advance (Christmas & New Year offer). */
export const SIX_MONTH_DISCOUNT = 0.3;

/** The offer runs through the end of this day (local time). */
export const OFFER_END_DATE = '2027-01-20';
export const OFFER_END_LABEL = '20 January 2027';

export const isOfferActive = (now: Date = new Date()): boolean => {
  const end = new Date(`${OFFER_END_DATE}T23:59:59`);
  return now.getTime() <= end.getTime();
};

export const packageFamilies: { id: PackageFamily; label: string }[] = [
  { id: 'social', label: 'Social media growth' },
  { id: 'search', label: 'Search & website' },
];

export const packages: PricingPackage[] = [
  {
    id: 'starter',
    family: 'social',
    name: 'Starter',
    tagline: '1 marketing campaign',
    monthly: 299,
    discount3: 0.07,
    features: [
      { text: '1 active marketing campaign' },
      { text: '8 designed posts a month' },
      { text: 'Short videos not included', kind: 'none' },
      { text: 'Meta ad account setup (Business Manager & Pixel)' },
      { text: 'Tawlki AI replies on FB/IG comments & inbox' },
      { text: 'Full posting schedule by date' },
      { text: 'Approval flow: every design shared before posting' },
      { text: 'Campaigns published once you approve' },
    ],
  },
  {
    id: 'growth',
    family: 'social',
    name: 'Growth',
    tagline: '2 marketing campaigns',
    monthly: 499,
    badge: 'Most popular',
    popular: true,
    features: [
      { text: 'Everything in Starter, plus', kind: 'inherit' },
      { text: '2 active marketing campaigns' },
      { text: '12 designed posts a month' },
      { text: '6 short videos a month', note: 'your footage, we edit and post' },
      { text: 'Social automation with Tawlki (Meta)' },
      { text: 'SEO-optimised captions & trend-style copy' },
    ],
  },
  {
    id: 'pro',
    family: 'social',
    name: 'Pro',
    tagline: '3 marketing campaigns',
    monthly: 699,
    features: [
      { text: 'Everything in Growth, plus', kind: 'inherit' },
      { text: '3 active marketing campaigns' },
      { text: '16 designed posts a month' },
      { text: '8 short videos a month', note: 'your footage, we edit and post' },
      { text: 'Automation across all Meta apps, incl. WhatsApp Business' },
      { text: 'All social pages SEO-optimised' },
      { text: 'Meta ad account setup & Pixel installation' },
    ],
  },
  {
    id: 'search',
    family: 'search',
    name: 'Search & Website',
    tagline: 'Google Ads · PPC · website · SEO',
    monthly: 650,
    badge: 'Google lane',
    popular: true,
    features: [
      { text: 'Google Ads campaign setup & strategy' },
      { text: 'PPC advertising & management' },
      { text: 'Complete website development & launch' },
      { text: 'Full search engine optimisation (SEO)' },
      { text: 'Keyword research & competitor analysis' },
      { text: 'Google Analytics & conversion tracking' },
      { text: 'Landing page optimisation & web copy' },
      { text: 'Google Tag Manager & Search Console' },
      { text: 'Monthly performance & SEO reports' },
      { text: 'Dedicated developer & SEO specialist' },
    ],
  },
];

export const customQuoteItems = [
  { title: 'Android & iOS apps', detail: 'Custom quote' },
  { title: 'Email marketing', detail: 'Custom quote' },
  { title: 'Custom website SEO', detail: 'Custom quote' },
  { title: 'Always included', detail: 'Nothing goes live without your approval' },
];

const round2 = (n: number) => Math.round(n * 100) / 100;

export function discountFor(pkg: PricingPackage, months: BillingPeriod, offer = true): number {
  if (!offer) return 0;
  if (months === 6) return SIX_MONTH_DISCOUNT;
  if (months === 3 && pkg.discount3) return pkg.discount3;
  return 0;
}

export function priceFor(pkg: PricingPackage, months: BillingPeriod, offer = true) {
  const discount = discountFor(pkg, months, offer);
  const full = pkg.monthly * months;
  const total = round2(full * (1 - discount));
  return {
    discount,
    full,
    total,
    saved: round2(full - total),
    perMonth: round2(total / months),
  };
}

export function formatUsd(n: number): string {
  const v = round2(n);
  return (
    '$' +
    v.toLocaleString('en-US', {
      minimumFractionDigits: v % 1 ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}
