import type { Metadata } from 'next'
import { CommandsPage } from '@/components/commands-page'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'commands')
}

export default async function CommandsRoute({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  return <CommandsPage />
}
