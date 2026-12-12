'use client'

import { DirectionProvider } from '@radix-ui/react-direction'
import { usePathname, useRouter } from 'next/navigation'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore
} from 'react'
import {
  DEFAULT_LOCALE,
  getHtmlLang,
  getLocaleDir,
  getLocaleFromPathname,
  isLocale,
  type Locale,
  localizeHref,
  matchBrowserLanguages
} from '@/lib/i18n'

const STORAGE_KEY = 'locale-pref'
const DISMISS_KEY = 'locale-suggest-dismissed'

interface LocaleCtx {
  /** 当前实际生效的语言（由 URL 决定） */
  locale: Locale
  /** 用户显式选过的语言；null 表示没选过，此时不做任何自动跳转 */
  pref: Locale | null
  /** 设置偏好并导航 */
  setPref: (p: Locale) => void
}

const LocaleContext = createContext<LocaleCtx>({
  locale: DEFAULT_LOCALE,
  pref: null,
  setPref: () => {}
})

/**
 * 根据浏览器语言列表推断最合适的站内语言。
 *
 * 只用来**提示**（见 LocaleSuggestBar），不用来自动跳转 —— 猜错了用户还在原地，
 * 顶多多看一行字。自动跳转猜错则是把人带走，还会挡住单一 locale 爬虫。
 *
 * 按 navigator.languages 顺序匹配 11 语；都不命中（如法语、日语浏览器）时回退 en，
 * 避免非中文读者被留在简体中文页却没提示。拿不到 navigator（SSR）时返回 null。
 */
export function detectBrowserLocale(): Locale | null {
  if (typeof navigator === 'undefined') return null
  const list =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : []
  return matchBrowserLanguages(list) ?? 'en'
}

/** 把当前 pathname 转到目标 locale 对应的路径（同时防开放重定向） */
export function toLocalePath(pathname: string, target: Locale): string {
  return localizeHref(pathname, target)
}

/* ── useSyncExternalStore 订阅 localStorage ── */

let prefListeners: Array<() => void> = []
let dismissListeners: Array<() => void> = []

function emitPrefChange() {
  for (const fn of prefListeners) fn()
}

function emitDismissChange() {
  for (const fn of dismissListeners) fn()
}

function subscribePref(callback: () => void) {
  prefListeners.push(callback)
  return () => {
    prefListeners = prefListeners.filter((fn) => fn !== callback)
  }
}

function getPrefSnapshot(): Locale | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    // 旧版本存过 'system'，自动跳转已移除，按「未选过」处理
    return isLocale(stored) ? stored : null
  } catch {
    return null
  }
}

function getPrefServerSnapshot(): Locale | null {
  return null
}

function subscribeDismiss(callback: () => void) {
  dismissListeners.push(callback)
  return () => {
    dismissListeners = dismissListeners.filter((fn) => fn !== callback)
  }
}

function getDismissedSnapshot(): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === '1'
  } catch {
    // 隐私模式读不到时按已关闭处理，不冒抛错风险
    return true
  }
}

/**
 * 服务端一律当作「已关闭」，避免静态 HTML 烘焙进提示条或引发 hydration 不匹配。
 */
function getDismissedServerSnapshot(): boolean {
  return true
}

/** 关闭语言建议条（语言切换菜单和关闭按钮共用） */
export function dismissLocaleSuggest() {
  try {
    localStorage.setItem(DISMISS_KEY, '1')
  } catch {
    /* 写不下无所谓，最多下次再出现一遍 */
  }
  emitDismissChange()
}

/** 仅记住语言偏好并关闭建议条，不触发 router.push —— 供原生 <a href> 切换使用 */
export function rememberLocale(p: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, p)
  } catch {
    /* ignore */
  }
  dismissLocaleSuggest()
  emitPrefChange()
}

export function useLocaleSuggestDismissed(): boolean {
  return useSyncExternalStore(subscribeDismiss, getDismissedSnapshot, getDismissedServerSnapshot)
}

export function LocaleProvider({
  initialLocale = DEFAULT_LOCALE,
  children
}: {
  initialLocale?: Locale
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()

  const locale: Locale = useMemo(
    () => (pathname ? getLocaleFromPathname(pathname) : initialLocale),
    [pathname, initialLocale]
  )

  const pref = useSyncExternalStore(subscribePref, getPrefSnapshot, getPrefServerSnapshot)

  // 同根 layout 下软导航（如 /en/ -> /ar/）时同步 <html lang> 与 <html dir>
  useEffect(() => {
    document.documentElement.lang = getHtmlLang(locale)
    document.documentElement.dir = getLocaleDir(locale)
  }, [locale])

  /*
   * 首次挂载：只有用户**显式选过**语言时才记住选择并跳转，绝不按浏览器语言自动重定向。
   * 直接读 localStorage，避免 hydration 闭包捕获到服务端快照。
   */
  // biome-ignore lint/correctness/useExhaustiveDependencies: 刻意只在挂载时跑一次，依赖取自闭包的初始值
  useEffect(() => {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(STORAGE_KEY)
    } catch {
      return
    }
    if (!isLocale(stored)) return
    if (stored !== locale) {
      router.replace(localizeHref(pathname ?? '/', stored))
    }
  }, [])

  const setPref = useCallback(
    (p: Locale) => {
      rememberLocale(p)
      if (p !== locale) {
        router.push(localizeHref(pathname ?? '/', p))
      }
    },
    [locale, pathname, router]
  )

  const ctx = useMemo<LocaleCtx>(() => ({ locale, pref, setPref }), [locale, pref, setPref])

  return (
    <LocaleContext.Provider value={ctx}>
      <DirectionProvider dir={getLocaleDir(locale)}>{children}</DirectionProvider>
    </LocaleContext.Provider>
  )
}

export function useLocale(): Locale {
  return useContext(LocaleContext).locale
}

export function useLocalePref() {
  const { pref, setPref } = useContext(LocaleContext)
  return { pref, setPref }
}
