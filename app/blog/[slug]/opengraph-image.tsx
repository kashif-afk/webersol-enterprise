import { renderOgImage, ogImageSize } from '@/lib/ogImage';
import { blogPosts, getPostBySlug } from '@/lib/blogPosts';

export const dynamic = 'force-static';
export const size = ogImageSize;
export const contentType = 'image/png';

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  return renderOgImage(post?.shortTitle ?? post?.title ?? 'Webersol Blog');
}
