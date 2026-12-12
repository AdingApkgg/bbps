import type { Metadata } from 'next'
import { DownloadsSection } from '@/components/downloads-section'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'downloads')
}

export default async function DownloadsPage({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <DownloadsSection />
    </div>
  )
}
