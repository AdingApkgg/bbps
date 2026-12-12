import type { Metadata } from 'next'
import { BlogList } from '@/components/blog-list'
import { fetchBlogPosts } from '@/lib/blog'

import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'blog')
}

export default async function BlogPage() {
  const posts = await fetchBlogPosts({ perPage: 20 })
  return <BlogList posts={posts} />
}
