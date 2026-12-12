import type { Metadata } from 'next'
import { RankSection } from '@/components/rank-section'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'rank')
}

export default async function RankPage({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <RankSection />
    </div>
  )
}
