import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import type { MetadataRoute } from 'next'
import { LOCALES, type Locale, localizeHref } from '@/lib/i18n'
import { NAV_SEGMENTS } from '@/lib/nav-items'
import { buildLanguageAlternates } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

/**
 * 静态页面路由 —— 首页 + 导航表 + 不进导航的政策与捐赠页。
 *
 * 导航段名从 `lib/nav-items` 取，避免手抄漏页。`ds-lab` 是一次性组件验证页，刻意不收。
 */
const EXTRA_ROUTES = ['/privacy-policy/', '/server-rules/', '/donate/']
const STATIC_ROUTES = ['/', ...NAV_SEGMENTS.map((s) => `/${s}/`), ...EXTRA_ROUTES]

/** 路由 → 源文件。简体走 (zh)，其余 10 语共用 (locale)/[locale] 动态路由 */
function sourceFile(route: string, locale: Locale): string {
  const page = route === '/' ? 'page.tsx' : `${route.replace(/^\/|\/$/g, '')}/page.tsx`
  return locale === 'zh' ? `src/app/(zh)/${page}` : `src/app/(locale)/[locale]/${page}`
}

/** 历史搬迁前的老路径，确保 git log 不断链 */
function legacyFiles(route: string, locale: Locale): string[] {
  const page = route === '/' ? 'page.tsx' : `${route.replace(/^\/|\/$/g, '')}/page.tsx`
  if (locale === 'zh') return [`src/app/${page}`]
  if (locale === 'en') return [`src/app/(en)/en/${page}`, `src/app/en/${page}`]
  return []
}

/** `@/` 导入解析成磁盘路径；解析不出就返回 null */
const IMPORT_RE = /from '(@\/[^']+)'/g
const CANDIDATES = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']

function resolveImport(specifier: string): string | null {
  const base = specifier.replace(/^@\//, 'src/')
  for (const suffix of CANDIDATES) {
    const path = base + suffix
    if (existsSync(path)) return path
  }
  return null
}

/** 页面自身 + 它直接 import 的本地模块（一跳） */
const relatedCache = new Map<string, string[]>()
function relatedFiles(entry: string): string[] {
  const cached = relatedCache.get(entry)
  if (cached) return cached
  const files = new Set([entry])
  let source = ''
  try {
    source = readFileSync(entry, 'utf8')
  } catch {
    return [...files]
  }
  for (const [, specifier] of source.matchAll(IMPORT_RE)) {
    const resolved = resolveImport(specifier)
    if (resolved) files.add(resolved)
  }
  const result = [...files]
  relatedCache.set(entry, result)
  return result
}

/** 最后一次「内容改动」时间（按路径缓存，避免 11 语重复 spawn git） */
const stampCache = new Map<string, string>()
function stampOf(path: string): string {
  const cached = stampCache.get(path)
  if (cached !== undefined) return cached
  let value = ''
  try {
    value = execFileSync('git', ['log', '-1', '--diff-filter=M', '--format=%cI', '--', path], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
  } catch {
    value = ''
  }
  stampCache.set(path, value)
  return value
}

/**
 * 取路由最后一次「内容改动」时间。
 * 结合页面组件、一跳依赖、旧路径以及对应语种的字典目录，既真实区分页面，也避免 165 条 URL 全坍成同一时刻。
 */
function lastModifiedOf(route: string, locale: Locale): string | undefined {
  const current = sourceFile(route, locale)
  if (!existsSync(current)) {
    throw new Error(`[sitemap] 路由源文件不存在：${current}`)
  }

  const paths = [...relatedFiles(current), ...legacyFiles(route, locale), `src/locales/${locale}`]
  const stamps = paths.map(stampOf).filter(Boolean)
  return stamps.length === 0
    ? undefined
    : stamps.sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1)
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.flatMap((route) => {
    const isHome = route === '/'
    const alternates = { languages: buildLanguageAlternates(route) }

    return LOCALES.map((locale) => ({
      url: `${SITE_URL}${localizeHref(route, locale)}`,
      lastModified: lastModifiedOf(route, locale),
      changeFrequency: isHome ? 'daily' : 'weekly',
      priority: locale === 'zh' ? (isHome ? 1.0 : 0.8) : isHome ? 0.9 : 0.7,
      alternates
    }))
  })

  /* 文章正文托管在 blog.30hb.cn，由该站自己的 sitemap 收录，此处不再列出 */
  return staticEntries
}
