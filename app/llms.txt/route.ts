import { blogPosts } from '@/lib/blogPosts';
import { packages } from '@/lib/packages';
import { servicesSeo, type ServiceSlug } from '@/lib/servicesSeo';

export const dynamic = 'force-static';

const BASE = 'https://webersol.com';

/** /llms.txt: a plain-text map of the site for AI assistants (llmstxt.org format), built from the same data as the pages. */
export function GET() {
  const services = (Object.keys(servicesSeo) as ServiceSlug[])
    .map((s) => `- [${servicesSeo[s].name}](${BASE}/services/${s}/): ${servicesSeo[s].description}`)
    .join('\n');
  const plans = packages
    .map((p) => `- ${p.name} (${p.family === 'social' ? 'social media growth' : 'search and website'}): $${p.monthly}/month. ${p.tagline}`)
    .join('\n');
  const posts = blogPosts.map((p) => `- [${p.title}](${BASE}/blog/${p.slug}/): ${p.excerpt}`).join('\n');

  const body = `# Webersol

> Webersol is an AI automation and software engineering company with offices in New York, USA and Lahore, Pakistan, serving clients worldwide. It builds custom AI agents, LLM and RAG systems and workflow automation, custom software and cloud platforms, and financial ERP systems, and runs SEO, generative engine optimization (GEO), paid ads and social media marketing.

Contact: info@webersol.com, +1 872 284 3026 (WhatsApp). Strategy call: ${BASE}/#contact

## Services
${services}
- [Marketing services](${BASE}/marketing/): SEO and GEO, PPC, social media, LinkedIn, content, email, influencer, video, marketing automation and conversion rate optimization.

## Packages and pricing
Full details: ${BASE}/packages/
${plans}

## Company
- [About Webersol](${BASE}/about/)
- [Careers](${BASE}/careers/)

## Blog
${posts}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
