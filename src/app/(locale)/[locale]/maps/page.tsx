import type { Metadata } from 'next'
import { CustomBasesPage } from '@/components/custom-bases-page'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'maps')
}

export default async function MapsPage({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <CustomBasesPage />
    </div>
  )
}
