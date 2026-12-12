import type { Metadata } from 'next'
import { BlogList } from '@/components/blog-list'
import { fetchBlogPosts } from '@/lib/blog'

import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'blog')
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  const posts = await fetchBlogPosts({ perPage: 20 })
  return <BlogList posts={posts} />
}
