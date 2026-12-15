import Link from 'next/link';
import { blogPosts, type BlogPost } from '@/lib/blogPosts';

/** "From the blog" strip under a service page: internal links from the money page to its supporting articles. */
export function ServiceRelatedPosts({ category }: { category: BlogPost['category'] }) {
  const posts = blogPosts.filter((p) => p.category === category).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <aside aria-labelledby={`related-${category}`} className="bg-obsidian border-t border-slate-800/60 px-6 sm:px-8 lg:px-14 py-16">
      <div className="max-w-6xl mx-auto">
        <h2 id={`related-${category}`} className="font-display text-2xl font-bold text-white mb-6">
          From the Webersol blog
        </h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/blog/${p.slug}/`}
                className="block h-full rounded-xl border border-slate-800 bg-surface p-5 transition-colors hover:border-slate-600"
              >
                <span className="block font-display text-sm font-bold text-white leading-snug mb-2">{p.title}</span>
                <span className="block text-xs text-slate-400 leading-relaxed">{p.excerpt}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
