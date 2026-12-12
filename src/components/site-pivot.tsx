'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocale } from '@/contexts/locale-context'
import { getDictionary } from '@/lib/i18n'
import { getNavItems } from '@/lib/nav-items'
import { cn } from '@/lib/utils'

function normalizePath(path: string): string {
  return path.endsWith('/') ? path : `${path}/`
}

/* 顶部枢轴导航：文字横向分栏切换，仅窄屏使用（宽屏走侧栏常驻导航） */
export function SitePivot() {
  const pathname = usePathname()
  const locale = useLocale()
  const dict = getDictionary(locale)
  const items = getNavItems(locale, dict)

  const current = pathname ? normalizePath(pathname) : ''
  const isActive = (href: string) => current === normalizePath(href)

  return (
    <div data-pivot className="hidden w-full">
      <nav className="container-page flex h-11 items-stretch gap-1 overflow-x-auto">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? 'page' : undefined}
            className={cn(
              'relative flex shrink-0 items-center px-3 text-body-02 text-(--hig-color-label-secondary)',
              isActive(item.href) && 'font-semibold text-(--hig-color-label)'
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
