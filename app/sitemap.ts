import type { MetadataRoute } from 'next';
import { blogPosts } from '@/lib/blogPosts';

export const dynamic = 'force-static';

const BASE_URL = 'https://webersol.com';

const STATIC_ROUTES = [
  '',
  '/marketing',
  '/packages',
  '/blog',
  '/about',
  '/careers',
  '/services/ai-automation',
  '/services/custom-engineering',
  '/services/financial-erp',
  '/services/performance-growth',
];

export default function sitemap(): MetadataRoute.Sitemap {
  // trailingSlash is on in next.config, so every page lives at ".../". Listing the
  // slash form matches the canonical tags and avoids a 301 hop for crawlers.
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${BASE_URL}${route}/`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/blog' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route.startsWith('/services') || route === '/packages' ? 0.9 : 0.7,
  }));

  const postEntries: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}/`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  return [...staticEntries, ...postEntries];
}
