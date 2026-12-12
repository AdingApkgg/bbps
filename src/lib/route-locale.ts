import { notFound } from 'next/navigation'
import { isPrefixedLocale, PREFIXED_LOCALES, type PrefixedLocale } from '@/lib/i18n'

export function generatePrefixedLocaleParams(): Array<{ locale: PrefixedLocale }> {
  return PREFIXED_LOCALES.map((locale) => ({ locale }))
}

export async function resolveRouteLocale(
  params: Promise<{ locale: string }>
): Promise<PrefixedLocale> {
  const { locale } = await params
  if (!isPrefixedLocale(locale)) {
    notFound()
  }
  return locale
}
