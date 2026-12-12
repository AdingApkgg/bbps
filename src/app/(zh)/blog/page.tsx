import type { Metadata } from 'next'
import { BlogList } from '@/components/blog-list'
import { fetchBlogPosts } from '@/lib/blog'
import { getDictionary } from '@/lib/i18n'
import { localizedPageMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedPageMetadata('zh', 'blog')

export default async function BlogPage() {
  const dict = getDictionary('zh')
  const posts = await fetchBlogPosts({ perPage: 20 })
  return <BlogList posts={posts} dict={dict.blog} locale="zh" />
}
