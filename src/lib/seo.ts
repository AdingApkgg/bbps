import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, type Locale, localizeHref } from '@/lib/i18n'
import type { Messages } from '@/i18n/request'
import { SITE_URL } from '@/lib/site'

type PageMetadataOptions = {
  /** 逻辑路径（不带语言前缀），形如 '/downloads' 或 '/' */
  path: string
  locale: Locale
  title: string
  description: string
  /** 为 true 时跳过 root layout 的 title.template */
  absolute?: boolean
}

export type PageMetaKey = 'home' | keyof Messages['meta']

const PAGE_PATHS: Record<PageMetaKey, string> = {
  home: '/',
  blog: '/blog',
  commands: '/commands',
  comments: '/comments',
  community: '/community',
  donate: '/donate',
  downloads: '/downloads',
  gallery: '/gallery',
  maps: '/maps',
  music: '/music',
  privacyPolicy: '/privacy-policy',
  rank: '/rank',
  serverRules: '/server-rules',
  stats: '/stats',
  teams: '/teams'
}

export function buildLanguageAlternates(path: string): Record<string, string> {
  const languages: Record<string, string> = {}
  for (const locale of LOCALES) {
    languages[LOCALE_META[locale].hreflang] = `${SITE_URL}${localizeHref(path, locale)}`
  }
  languages['x-default'] = `${SITE_URL}${localizeHref(path, DEFAULT_LOCALE)}`
  return languages
}

/** 统一输出 canonical、11 语 hreflang 与 OpenGraph 地域元信息 */
export function pageMetadata({
  path,
  locale,
  title,
  description,
  absolute
}: PageMetadataOptions): Metadata {
  const canonical = `${SITE_URL}${localizeHref(path, locale)}`
  const meta = LOCALE_META[locale]
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
      languages: buildLanguageAlternates(path)
    },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: meta.ogLocale
    }
  }
}

/**
 * 按语言与页面键统一生成元数据，避免在 30 个路由文件里重复拼接 title/description。
 *
 * `getTranslations` 是异步 API，所以各页面的 `metadata` 常量要换成 `generateMetadata()`。
 */
export async function localizedPageMetadata(locale: Locale, key: PageMetaKey): Promise<Metadata> {
  if (key === 'home') {
    const t = await getTranslations({ locale, namespace: 'site' })
    return pageMetadata({
      path: PAGE_PATHS.home,
      locale,
      title: t('fullTitle'),
      description: t('description'),
      absolute: true
    })
  }
  const t = await getTranslations({ locale, namespace: 'meta' })
  return pageMetadata({
    path: PAGE_PATHS[key],
    locale,
    title: t(`${key}.title`),
    description: t(`${key}.description`)
  })
}
