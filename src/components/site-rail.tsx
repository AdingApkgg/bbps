'use client'

import { useLocale } from '@/contexts/locale-context'
import { getDictionary } from '@/lib/i18n'
import { SiteNavList } from '@/components/site-nav-list'

/* 桌面左侧导航栏（iPad 分栏布局的 sidebar 位）
 *
 * 只在宽屏显示，显隐由 globals.css 的断点开关控制（不要在这里加 display 类，
 * 会和 utilities 层的层序打架）；宽度也由 hig.css 的 15rem 决定，与 shell 让位一致。
 * 常驻 DOM 以保证显示状态切换不重挂载。
 */
export function SiteRail() {
  const locale = useLocale()
  const dict = getDictionary(locale)

  return (
    <aside data-rail className="hidden" aria-label={dict.nav.toggleMenu}>
      <nav className="sticky top-14 flex max-h-[calc(100dvh-3.5rem)] flex-col overflow-y-auto py-2">
        <SiteNavList />
      </nav>
    </aside>
  )
}
