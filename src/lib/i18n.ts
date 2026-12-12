import arOverride from '@/locales/ar'
import en from '@/locales/en'
import esOverride from '@/locales/es'
import idOverride from '@/locales/id'
import koOverride from '@/locales/ko'
import ptOverride from '@/locales/pt'
import ruOverride from '@/locales/ru'
import trOverride from '@/locales/tr'
import viOverride from '@/locales/vi'
import zh from '@/locales/zh'
import zhHantOverride from '@/locales/zh-hant'

export const LOCALES = ['zh', 'en', 'zh-hant', 'ko', 'ru', 'id', 'tr', 'pt', 'vi', 'es', 'ar'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'zh'

export const PREFIXED_LOCALES = LOCALES.filter(
  (locale): locale is Exclude<Locale, typeof DEFAULT_LOCALE> => locale !== DEFAULT_LOCALE
)

export type PrefixedLocale = (typeof PREFIXED_LOCALES)[number]

export type TextDirection = 'ltr' | 'rtl'

export interface LocaleMeta {
  code: Locale
  /** 导航菜单和建议条里使用的母语名称 */
  nativeName: string
  /** 语言按钮的短标签 */
  shortLabel: string
  /** HTML lang 与 BCP 47 标识 */
  htmlLang: string
  /** hreflang 值 */
  hreflang: string
  /** OpenGraph locale */
  ogLocale: string
  /** Intl 格式化 locale */
  intlLocale: string
  /** Artalk 支持的语言代码；未内置的由评论区按需加载或回退 en */
  artalkLocale: 'zh-CN' | 'zh-TW' | 'ko' | 'ru' | 'tr' | 'en'
  /** 文本方向 */
  dir: TextDirection
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  zh: {
    code: 'zh',
    nativeName: '简体中文',
    shortLabel: '简',
    htmlLang: 'zh-Hans',
    hreflang: 'zh-Hans',
    ogLocale: 'zh_CN',
    intlLocale: 'zh-CN',
    artalkLocale: 'zh-CN',
    dir: 'ltr'
  },
  en: {
    code: 'en',
    nativeName: 'English',
    shortLabel: 'EN',
    htmlLang: 'en',
    hreflang: 'en',
    ogLocale: 'en_US',
    intlLocale: 'en-US',
    artalkLocale: 'en',
    dir: 'ltr'
  },
  'zh-hant': {
    code: 'zh-hant',
    nativeName: '繁體中文',
    shortLabel: '繁',
    htmlLang: 'zh-Hant',
    hreflang: 'zh-Hant',
    ogLocale: 'zh_TW',
    intlLocale: 'zh-TW',
    artalkLocale: 'zh-TW',
    dir: 'ltr'
  },
  ko: {
    code: 'ko',
    nativeName: '한국어',
    shortLabel: 'KO',
    htmlLang: 'ko',
    hreflang: 'ko',
    ogLocale: 'ko_KR',
    intlLocale: 'ko-KR',
    artalkLocale: 'ko',
    dir: 'ltr'
  },
  ru: {
    code: 'ru',
    nativeName: 'Русский',
    shortLabel: 'RU',
    htmlLang: 'ru',
    hreflang: 'ru',
    ogLocale: 'ru_RU',
    intlLocale: 'ru-RU',
    artalkLocale: 'ru',
    dir: 'ltr'
  },
  id: {
    code: 'id',
    nativeName: 'Bahasa Indonesia',
    shortLabel: 'ID',
    htmlLang: 'id',
    hreflang: 'id',
    ogLocale: 'id_ID',
    intlLocale: 'id-ID',
    artalkLocale: 'en',
    dir: 'ltr'
  },
  tr: {
    code: 'tr',
    nativeName: 'Türkçe',
    shortLabel: 'TR',
    htmlLang: 'tr',
    hreflang: 'tr',
    ogLocale: 'tr_TR',
    intlLocale: 'tr-TR',
    artalkLocale: 'tr',
    dir: 'ltr'
  },
  pt: {
    code: 'pt',
    nativeName: 'Português',
    shortLabel: 'PT',
    htmlLang: 'pt-BR',
    hreflang: 'pt',
    ogLocale: 'pt_BR',
    intlLocale: 'pt-BR',
    artalkLocale: 'en',
    dir: 'ltr'
  },
  vi: {
    code: 'vi',
    nativeName: 'Tiếng Việt',
    shortLabel: 'VI',
    htmlLang: 'vi',
    hreflang: 'vi',
    ogLocale: 'vi_VN',
    intlLocale: 'vi-VN',
    artalkLocale: 'en',
    dir: 'ltr'
  },
  es: {
    code: 'es',
    nativeName: 'Español',
    shortLabel: 'ES',
    htmlLang: 'es',
    hreflang: 'es',
    ogLocale: 'es_ES',
    intlLocale: 'es-ES',
    artalkLocale: 'en',
    dir: 'ltr'
  },
  ar: {
    code: 'ar',
    nativeName: 'العربية',
    shortLabel: 'AR',
    htmlLang: 'ar',
    hreflang: 'ar',
    ogLocale: 'ar_AR',
    intlLocale: 'ar',
    artalkLocale: 'en',
    dir: 'rtl'
  }
}

const LOCALE_SET = new Set<string>(LOCALES)
const PREFIXED_LOCALE_SET = new Set<string>(PREFIXED_LOCALES)

export function isLocale(value: string | null | undefined): value is Locale {
  return typeof value === 'string' && LOCALE_SET.has(value)
}

export function isPrefixedLocale(value: string | null | undefined): value is PrefixedLocale {
  return typeof value === 'string' && PREFIXED_LOCALE_SET.has(value)
}

export function isRtlLocale(locale: Locale): boolean {
  return LOCALE_META[locale].dir === 'rtl'
}

export function getLocaleDir(locale: Locale): TextDirection {
  return LOCALE_META[locale].dir
}

export function getHtmlLang(locale: Locale): string {
  return LOCALE_META[locale].htmlLang
}

export function getIntlLocale(locale: Locale): string {
  return LOCALE_META[locale].intlLocale
}

/** 仅提供中/英双套数据的模块（如游戏指令名、实体表）用此判断 */
export function isChineseLocale(locale: Locale): boolean {
  return locale === 'zh' || locale === 'zh-hant'
}

export function getLocalePrefix(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '' : `/${locale}`
}

/** 剥离路径前导的带前缀语言段，保留以 / 开头的形式 */
export function stripLocalePrefix(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const match = normalized.match(/^\/([a-z]+)(\/.*|$)/)
  if (match && isPrefixedLocale(match[1])) {
    return match[2] || '/'
  }
  return normalized
}

/** 从 pathname 解析当前语言，未命中前缀时回退默认语言 zh */
export function getLocaleFromPathname(pathname: string): Locale {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`
  const match = normalized.match(/^\/([a-z]+)(\/|$)/)
  if (match && isPrefixedLocale(match[1])) {
    return match[1]
  }
  return DEFAULT_LOCALE
}

/**
 * 将站内路径本地化到指定语言；对含 // 的伪路径做基准 URL 清洗，避免开放重定向。
 * 外部链接（http/https/mailto 等）原样返回。
 */
export function localizeHref(path: string, locale: Locale): string {
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(path) || path.startsWith('#')) {
    return path
  }
  // 拒绝协议相对 URL（//evil.com）
  if (path.startsWith('//')) {
    return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`
  }
  const url = new URL(path.startsWith('/') ? path : `/${path}`, 'https://bbps.invalid')
  if (url.origin !== 'https://bbps.invalid') {
    return locale === DEFAULT_LOCALE ? '/' : `/${locale}/`
  }
  const basePath = stripLocalePrefix(url.pathname)
  const prefix = getLocalePrefix(locale)
  let targetPath = prefix ? (basePath === '/' ? `${prefix}/` : `${prefix}${basePath}`) : basePath
  // 配合 next.config.ts trailingSlash: true，非文件扩展路径统一补尾斜杠
  if (!targetPath.endsWith('/') && !/\.[a-z0-9]+$/i.test(targetPath)) {
    targetPath += '/'
  }
  return `${targetPath}${url.search}${url.hash}`
}

/** 将浏览器语言标签（如 zh-TW / pt-BR / ar-EG / ko）映射到站内支持语言 */
export function matchBrowserLanguage(tag: string | null | undefined): Locale | null {
  if (!tag) return null
  const lower = tag.trim().toLowerCase().replace(/_/g, '-')
  if (!lower) return null

  if (lower.startsWith('zh')) {
    if (
      lower.includes('hant') ||
      lower.includes('-tw') ||
      lower.includes('-hk') ||
      lower.includes('-mo')
    ) {
      return 'zh-hant'
    }
    return 'zh'
  }

  const primary = lower.split('-')[0]
  if (primary === 'in') return 'id'
  if (primary === 'yue') return 'zh-hant'
  if (isLocale(primary)) return primary
  return null
}

/** 按优先级遍历 navigator.languages 列表，命中第一个支持语言 */
export function matchBrowserLanguages(languages: readonly string[] | undefined): Locale | null {
  if (!languages) return null
  for (const tag of languages) {
    const matched = matchBrowserLanguage(tag)
    if (matched) return matched
  }
  return null
}

export type Dict = typeof zh

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[]
    ? T[K]
    : T[K] extends Record<string, unknown>
      ? DeepPartial<T[K]>
      : T[K]
}

export type DictOverride = DeepPartial<Dict>

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function deepMerge<T extends Record<string, unknown>>(base: T, override: DeepPartial<T>): T {
  const result: Record<string, unknown> = { ...base }
  for (const key of Object.keys(override)) {
    const overrideVal = (override as Record<string, unknown>)[key]
    if (overrideVal === undefined) continue
    const baseVal = (base as Record<string, unknown>)[key]
    if (isPlainObject(baseVal) && isPlainObject(overrideVal)) {
      result[key] = deepMerge(baseVal, overrideVal as DeepPartial<typeof baseVal>)
    } else {
      result[key] = overrideVal
    }
  }
  return result as T
}

const dictionaries: Record<Locale, Dict> = {
  zh,
  en,
  'zh-hant': deepMerge(zh, zhHantOverride),
  ko: deepMerge(en, koOverride),
  ru: deepMerge(en, ruOverride),
  id: deepMerge(en, idOverride),
  tr: deepMerge(en, trOverride),
  pt: deepMerge(en, ptOverride),
  vi: deepMerge(en, viOverride),
  es: deepMerge(en, esOverride),
  ar: deepMerge(en, arOverride)
}

export function getDictionary(locale: Locale): Dict {
  return dictionaries[locale]
}
