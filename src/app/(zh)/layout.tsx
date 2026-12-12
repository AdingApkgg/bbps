import type { Metadata } from 'next'
import { SiteLayoutShell, shellMetadata } from '@/components/site-shell'
import '@/app/globals.css'

/**
 * 简体中文站根 layout（无语言前缀，默认语种）。
 *
 * 与 `(locale)/[locale]/layout.tsx` 共同组成多根 layout，确保每门语言都在构建期
 * 输出正确的 `<html lang dir>` 与根级元数据。
 */
export function generateMetadata(): Promise<Metadata> {
  return shellMetadata('zh')
}
export { viewport } from '@/components/site-shell'

export default function ZhLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteLayoutShell locale="zh">{children}</SiteLayoutShell>
}
