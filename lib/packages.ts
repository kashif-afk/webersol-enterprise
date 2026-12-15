import weberpilot from './weberpilot.json';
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
  badge?: string;
  popular?: boolean;
  features: PackageFeature[];
}

/** Discount for paying 6 months in advance (Christmas & New Year offer). */
export const SIX_MONTH_DISCOUNT = 0.2;

/** Discount for paying 3 months in advance (Christmas & New Year offer, all plans). */
export const THREE_MONTH_DISCOUNT = 0.1;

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
      { text: 'Tawlki AI replies on FB/IG comments & inbox' },
    ],
  },
];

/** Which request-form item ids each plan covers (ids must exist in api/customRequest.js ALLOWED_ITEMS). */
export const packageItemIds: Record<string, string[]> = {
  starter: ['social-campaigns', 'designed-posts', 'tawlki-automation'],
  growth: ['social-campaigns', 'designed-posts', 'short-videos', 'tawlki-automation'],
  pro: ['social-campaigns', 'designed-posts', 'short-videos', 'tawlki-automation', 'meta-ads-management'],
  search: ['google-ads-ppc', 'website-development', 'seo', 'landing-pages', 'analytics-reporting', 'tawlki-automation'],
};

/**
 * Tawlki (AI replies & automation). Included in every package: $15/month of each package is Tawlki's Pro-plan
 * cost. On its own through Webersol it is $15 cost + $5 margin = $20/month, versus about $30 direct from Tawlki.
 */
export const TAWLKI = {
  costMonthly: 15,
  marginMonthly: 5,
  standaloneMonthly: 20,
  directMonthly: 30,
  url: 'https://tawlki.com',
} as const;

/**
 * WeberPilot, the AI dashboard product. Plans and prices: lib/weberpilot.json (also used by the static page
 * public/weberpilot/index.html). `price` is the launch price, `next` the price from `launchEnds`.
 * The same plans are in webersol-admin (server/sql/008_weberpilot_plans.sql), which enforces the limits.
 */
export const WEBERPILOT = { ...weberpilot, sixMonthDiscount: 0.2 } as {
  launchEnds: string;
  sixMonthDiscount: number;
  plans: { id: string; price: number; next: number; popular?: boolean; lines: string[] }[];
};
export const isWeberPilotLaunch = (now: Date = new Date()): boolean => now.getTime() < Date.parse(WEBERPILOT.launchEnds);

export const CONTACT_EMAIL = 'info@webersol.com';

export const customQuoteItems = [
  { title: 'Android & iOS apps', detail: 'Custom quote' },
  { title: 'Email marketing', detail: 'Custom quote' },
  { title: 'Custom website SEO', detail: 'Custom quote' },
];

/** Items a visitor can pick on the customised-package request form. Keep ids in sync with api/customRequest.js. */
export const customRequestItems: { group: string; items: { id: string; label: string }[] }[] = [
  {
    group: 'Social media (Meta)',
    items: [
      { id: 'social-campaigns', label: 'Marketing campaigns' },
      { id: 'designed-posts', label: 'Designed posts' },
      { id: 'short-videos', label: 'Short videos' },
      { id: 'tawlki-automation', label: 'Tawlki AI replies & automation' },
      { id: 'meta-ads-management', label: 'Meta ads management' },
    ],
  },
  {
    group: 'Search & website',
    items: [
      { id: 'google-ads-ppc', label: 'Google Ads & PPC' },
      { id: 'website-development', label: 'Website development' },
      { id: 'seo', label: 'SEO' },
      { id: 'landing-pages', label: 'Landing pages' },
      { id: 'analytics-reporting', label: 'Analytics & reporting' },
    ],
  },
  {
    group: 'Other',
    items: [
      { id: 'mobile-app', label: 'Android & iOS app' },
      { id: 'email-marketing', label: 'Email marketing' },
      { id: 'other', label: 'Something else (describe below)' },
    ],
  },
];

const round2 = (n: number) => Math.round(n * 100) / 100;

export function discountFor(pkg: PricingPackage, months: BillingPeriod, offer = true): number {
  if (!offer) return 0;
  if (months === 6) return SIX_MONTH_DISCOUNT;
  if (months === 3) return THREE_MONTH_DISCOUNT;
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
