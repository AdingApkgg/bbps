'use client'

import { X } from 'lucide-react'
import { usePathname } from 'next/navigation'
import {
  detectBrowserLocale,
  dismissLocaleSuggest,
  rememberLocale,
  useLocale,
  useLocalePref,
  useLocaleSuggestDismissed
} from '@/contexts/locale-context'
import { getDictionary, getHtmlLang, getLocaleDir, LOCALE_META, localizeHref } from '@/lib/i18n'

/**
 * 「本站有你的语言版本」提示条。
 *
 * 静态导出下不做自动跳转，改为在顶部轻提示：猜错用户也在原地，
 * 不影响爬虫索引或分享链接。文案与方向一律采用**目标语言**，
 * 以便看不懂当前页的访客一眼读懂。
 */
export function LocaleSuggestBar() {
  const locale = useLocale()
  const pathname = usePathname()
  const { pref } = useLocalePref()
  const dismissed = useLocaleSuggestDismissed()

  // 选过语言或关掉过的不再打扰；SSR 下 dismissed 为 true，不烘焙进静态 HTML
  if (pref || dismissed) return null

  const suggested = detectBrowserLocale()
  if (!suggested || suggested === locale) return null

  const targetDict = getDictionary(suggested)
  const targetMeta = LOCALE_META[suggested]
  const href = localizeHref(pathname ?? '/', suggested)

  return (
    <div
      role="status"
      data-locale-suggest
      className="sticky top-[2.75rem] z-(--hig-layer-banner)"
      lang={getHtmlLang(suggested)}
      dir={getLocaleDir(suggested)}
    >
      <div className="container-page flex items-center gap-3 py-2 text-body-02">
        <p className="text-(--hig-color-label-secondary)">{targetDict.site.suggestPrompt}</p>
        <a
          href={href}
          hrefLang={targetMeta.hreflang}
          onClick={() => rememberLocale(suggested)}
          className="font-medium underline underline-offset-4"
        >
          {targetDict.site.suggestAction}
        </a>
        <button
          type="button"
          onClick={dismissLocaleSuggest}
          aria-label={targetDict.site.suggestDismiss}
          className="ms-auto shrink-0 p-1 text-(--hig-color-label-secondary) hover:bg-(--hig-color-fill-secondary) hover:text-(--hig-color-label)"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
