import type { Metadata } from 'next'
import { TeamsPage } from '@/components/teams-page'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'teams')
}

export default async function TeamsRoute({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <TeamsPage />
    </div>
  )
}
