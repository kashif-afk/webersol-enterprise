import Link from 'next/link';
import { packages } from '@/lib/packages';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const social = packages.filter((p) => p.family === 'social');
const search = packages.find((p) => p.family === 'search');

/**
 * Plain-language questions people (and AI assistants) ask before hiring an agency.
 * The same text feeds the visible list and the FAQPage structured data, so the two never drift.
 */
const FAQS: { q: string; a: string; link?: { href: string; label: string } }[] = [
  {
    q: 'What does Webersol do?',
    a: 'Webersol is an AI automation and software engineering company. We build custom AI agents, LLM and RAG systems and workflow automation, custom software and cloud platforms, financial ERP and ledger systems, and we run SEO, paid ads and social media marketing for growing businesses.',
    link: { href: '/services/ai-automation/', label: 'See AI automation services' },
  },
  {
    q: 'How much do Webersol marketing packages cost?',
    a: `Social media growth plans are ${social.map((p) => `${p.name} at ${money(p.monthly)}`).join(', ')} per month.${
      search ? ` The ${search.name} plan (Google Ads, website and SEO) is ${money(search.monthly)} per month.` : ''
    } Every plan includes Tawlki AI replies for Facebook and Instagram.`,
    link: { href: '/packages/', label: 'Compare packages and pricing' },
  },
  {
    q: 'Can you automate our business workflows with AI?',
    a: 'Yes. We map the repetitive work in your sales, support, finance or operations, then build AI agents and automations that run it in production, connected to the tools you already use, with people approving the steps that need a human.',
    link: { href: '/services/ai-automation/', label: 'How we build AI automation' },
  },
  {
    q: 'Do you offer SEO and AI search optimization (GEO)?',
    a: 'Yes. We handle technical SEO, content and structured data so your site ranks on Google, and generative engine optimization (GEO) so assistants like ChatGPT, Gemini and Perplexity can find and cite your business.',
    link: { href: '/services/performance-growth/', label: 'See SEO and growth services' },
  },
  {
    q: 'Where is Webersol based, and do you work with international clients?',
    a: 'Webersol has offices in New York, USA and Johar Town, Lahore, Pakistan, and works with clients worldwide, including hotel groups, food brands, healthcare, education and retail businesses in the USA, the Middle East and Pakistan.',
    link: { href: '/about/', label: 'About Webersol' },
  },
  {
    q: 'How do I start a project with Webersol?',
    a: 'Book a free strategy call with the form on this page, email info@webersol.com, or message us on WhatsApp at +1 872 284 3026. Our lead architects review every request personally.',
    link: { href: '/#contact', label: 'Book a strategy call' },
  },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

export function HomeFaq() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="py-24 border-t border-slate-800/60 px-6 sm:px-8 lg:px-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="max-w-3xl mx-auto">
        <h2 id="faq-heading" className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-center">
          Frequently Asked Questions
        </h2>
        <p className="mt-4 text-center text-slate-400">
          Quick answers about our services, pricing and how we work.
        </p>
        <div className="mt-12 divide-y divide-slate-800/80 border-y border-slate-800/80">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
                <h3 className="font-display text-lg font-semibold text-white">{f.q}</h3>
                <span aria-hidden className="text-steelBright text-2xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-slate-300 leading-relaxed">{f.a}</p>
              {f.link && (
                <Link href={f.link.href} className="mt-3 inline-block text-sm text-steelBright hover:underline">
                  {f.link.label} &rarr;
                </Link>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
