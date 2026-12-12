import type { Metadata } from 'next'
import { DonateView } from '@/components/donate-view'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'donate')
}

export default async function DonatePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <DonateView locale={locale} />
    </div>
  )
}
