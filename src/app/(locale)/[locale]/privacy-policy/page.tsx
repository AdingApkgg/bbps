import type { Metadata } from 'next'
import { LegalMdxPage } from '@/components/legal-mdx-page'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'privacyPolicy')
}

export default async function PrivacyPolicyPage({
  params
}: {
  params: Promise<{ locale: string }>
}) {
  const locale = await resolveRouteLocale(params)
  return (
    <div className="overflow-x-hidden">
      <LegalMdxPage locale={locale} legalKey="privacy" />
    </div>
  )
}
