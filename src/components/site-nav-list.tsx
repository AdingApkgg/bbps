'use client'

import { ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocale } from '@/contexts/locale-context'
import { getDictionary } from '@/lib/i18n'
import { getExternalItems, getNavItems } from '@/lib/nav-items'
import { cn } from '@/lib/utils'

function normalizePath(path: string): string {
  return path.endsWith('/') ? path : `${path}/`
}

/* 导航条目列表：桌面侧栏与窄屏抽屉共用，避免两份写死的名单
 *
 * 密度、圆角、指示条全部由各皮肤 CSS 决定（[data-rail] / [data-drawer] 下的 a）。
 * 捐赠不在这里 —— 它只走顶栏那个爱心图标（窄屏也看得见，不必重复）。
 */
export function SiteNavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const locale = useLocale()
  const dict = getDictionary(locale)
  const items = getNavItems(locale, dict)
  const external = getExternalItems(dict)

  const current = pathname ? normalizePath(pathname) : ''
  const isActive = (href: string) => current === normalizePath(href)
  const cls = (active: boolean) =>
    cn(
      'flex items-center gap-3 px-4 py-2 text-body-02 text-(--hig-color-label-secondary)',
      'hover:bg-(--hig-color-fill-secondary)',
      active && 'bg-(--hig-color-fill-selected-solid-strong) text-(--hig-color-label)'
    )

  return (
    <>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={cls(isActive(item.href))}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          {item.label}
        </Link>
      ))}
      <div className="my-2 h-px bg-(--hig-color-separator-01)" />
      {external.map((item) => (
        <a
          key={item.href}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className={cls(false)}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          {item.label}
          <ExternalLink className="ms-auto h-3.5 w-3.5 rtl:-scale-x-100" />
        </a>
      ))}
    </>
  )
}
