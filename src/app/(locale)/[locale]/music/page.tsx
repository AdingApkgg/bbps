import type { Metadata } from 'next'
import { MusicPage } from '@/components/music-page'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'music')
}

export default async function MusicRoute({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <MusicPage />
    </div>
  )
}
