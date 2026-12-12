import type { Metadata } from 'next'
import { SiteLayoutShell, shellMetadata } from '@/components/site-shell'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import '@/app/globals.css'

/**
 * 10 门带前缀语种的动态根 layout（en/zh-hant/ko/ru/id/tr/pt/vi/es/ar，含 RTL 阿拉伯语）。
 *
 * 静态导出下没有服务端语言协商，借助 `generateStaticParams` 枚举全部前缀语种，
 * 让每个语种在构建期获得独立的 `<html lang dir>` 与根级 OpenGraph / hreflang 元数据。
 */
export const dynamicParams = false

export function generateStaticParams() {
  return generatePrefixedLocaleParams()
}

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const locale = await resolveRouteLocale(params)
  return shellMetadata(locale)
}

export { viewport } from '@/components/site-shell'

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await resolveRouteLocale(params)
  return <SiteLayoutShell locale={locale}>{children}</SiteLayoutShell>
}
