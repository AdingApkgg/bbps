#!/usr/bin/env node
/* 11 语运行时验收
 *
 * 构建期的严格 onError 只能覆盖服务端渲染到的那部分；水合、客户端路由、语言菜单这些
 * 只在浏览器里跑的路径，要真开一遍页面才知道有没有把键路径渲染上线。
 *
 * 查什么（每门语言 × 6 个页面）：
 *   - 状态码 200，`<html lang>` / `dir` 与语言清单一致
 *   - h1 非空，页面上没有「site.name」这种键路径样式的文案
 *   - 水合后没有 next-intl / React 报错，页面没有落进错误边界
 *     （服务端出的 HTML 是好的、水合后才炸的情况，只有这一条能发现：
 *     2026-12-13 博客页引到了 undici，构建全绿，水合后整页变成错误界面）
 * 再走三段交互：语言菜单切换、切换后的客户端路由、按浏览器语言给出的建议条。
 *
 * 用法（在构建机上，先 `bun run build` 并起好静态服务）：
 *   SHOT_BASE=http://localhost:3100 bun scripts/check-i18n-pages.mjs
 *
 * 本地静态服没有 `https://30hb.cn` 这个来源，打 `webapi.30hb.cn` 会跨域失败，
 * 由此产生的「加载失败」类报错是环境噪声，这里按来源过滤掉。
 */
import { readFile } from 'node:fs/promises'

/* 仓库不装 playwright（只用于验收）：先试本地 node_modules，再退到 pi 的 MCP 运行时。 */
const { chromium } = await (async () => {
  for (const spec of [
    'playwright',
    '/home/i/.pi/agent/mcp-runtime/node_modules/playwright/index.mjs'
  ]) {
    try {
      return await import(spec)
    } catch {}
  }
  throw new Error('找不到 playwright：bun add -d playwright 或设 PLAYWRIGHT_PATH')
})()
const CHROME = process.env.PLAYWRIGHT_CHROME ?? '/usr/bin/chromium'

const BASE = process.env.SHOT_BASE ?? 'http://localhost:3100'

/* 语言清单直接读 src/lib/i18n.ts，免得这里和站点各记一份。 */
const i18nSource = await readFile(new URL('../src/lib/i18n.ts', import.meta.url), 'utf8')
const localesBlock = i18nSource.match(/export const LOCALES = \[([^\]]+)\] as const/)?.[1]
if (!localesBlock) throw new Error('没在 src/lib/i18n.ts 里找到 LOCALES')
const LOCALES = [...localesBlock.matchAll(/'([a-z-]+)'/g)].map((m) => m[1])

/* 对应 LOCALE_META.htmlLang；没列的语种 htmlLang 就是语种码本身。 */
const HTML_LANG = { zh: 'zh-Hans', 'zh-hant': 'zh-Hant', pt: 'pt-BR' }
const RTL = new Set(['ar'])

const PAGES = ['', 'commands/', 'donate/', 'stats/', 'blog/', 'teams/']

/* 环境噪声：本地静态服跨域打线上 API。按消息正文 + 来源 URL 一起判。 */
const NOISE = /Failed to fetch|webapi\.30hb\.cn|r2\.30hb\.cn|artalk/i

/* 错误边界的标题文案：页面水合后如果炸了，整页会被换成这块，h1 就是它。 */
const errorTitleOf = async (locale) =>
  JSON.parse(await readFile(new URL(`../src/locales/${locale}/site.json`, import.meta.url), 'utf8'))
    .errorTitle

/* 本站的 22 个消息域名；后面再跟一串点分键，就是没翻译出来的键路径。
 * 只认这些开头，免得把 afdian.com 这类主机名当成键路径。 */
const KEY_PATH =
  /^\s*(site|nav|hero|intro|features|stats|cta|commands|console|maps|creative|comments|downloads|donate|blog|rank|footer|teams|community|gallery|music)(\.[A-Za-z0-9_]+)+\s*$/

const pathOf = (locale, rel) => (locale === 'zh' ? `/${rel}` : `/${locale}/${rel}`)
const isNoise = (text, url = '') => NOISE.test(`${text} ${url}`)

/** 打开一个带报错收集的页面；返回 { page, errors, real }，errors 是未过滤的，real 是去掉噪声的。 */
async function openPage(browser, init) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...init })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      const url = msg.location().url ?? ''
      if (!isNoise(msg.text(), url)) errors.push(`[${msg.type()}] ${msg.text()}`)
    }
  })
  page.on('pageerror', (err) => {
    if (!isNoise(err.message)) errors.push(`[pageerror] ${err.message}`)
  })
  return { ctx, page, errors }
}

const browser = await chromium.launch({ executablePath: CHROME })
const problems = []
let checks = 0

for (const locale of LOCALES) {
  const { ctx, page, errors } = await openPage(browser, { locale: 'en-US' })
  for (const rel of PAGES) {
    errors.length = 0
    const path = pathOf(locale, rel)
    const res = await page
      .goto(`${BASE}${path}`, { waitUntil: 'networkidle', timeout: 45_000 })
      .catch((e) => ({ status: () => `GOTO_FAIL ${e.message}` }))
    await page.waitForTimeout(400)
    checks++
    const status = res.status()
    const lang = await page.evaluate(() => document.documentElement.lang)
    const dir = await page.evaluate(() => document.documentElement.dir)
    const h1 = (
      (await page
        .locator('h1')
        .first()
        .textContent()
        .catch(() => '')) ?? ''
    ).trim()
    const keyish = await page.evaluate((re) => {
      const out = new Set()
      for (const el of document.querySelectorAll('h1,h2,h3,p,a,button,span,label,summary')) {
        if (el.children.length === 0 && re.test(el.textContent ?? ''))
          out.add(el.textContent.trim())
      }
      return [...out].slice(0, 8)
    }, KEY_PATH)
    const errorUi = await page
      .getByRole('heading', { level: 1, name: await errorTitleOf(locale) })
      .count()
    const wantDir = RTL.has(locale) ? 'rtl' : 'ltr'
    const bad =
      status !== 200 ||
      lang !== (HTML_LANG[locale] ?? locale) ||
      dir !== wantDir ||
      !h1 ||
      keyish.length > 0 ||
      errors.length > 0 ||
      errorUi > 0
    if (bad) {
      problems.push(
        `## ${path} status=${status} lang=${lang} dir=${dir} h1="${h1.slice(0, 40)}" keyish=${JSON.stringify(keyish)} errorUi=${errorUi}`
      )
      for (const e of errors.slice(0, 6)) problems.push(`     ${e.slice(0, 220)}`)
    }
  }
  await ctx.close()
}
const problemPages = problems.filter((p) => p.startsWith('##')).length
console.log(`pages checked: ${checks}, problem pages: ${problemPages}`)

// 语言菜单：zh → ru，走客户端路由，`<html lang>` 跟着变
{
  const { ctx, page, errors } = await openPage(browser, { locale: 'en-US' })
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  await page
    .getByRole('button', { name: /语言|Language/ })
    .first()
    .click()
  const menu = page.getByRole('menu')
  await menu.waitFor()
  const items = await menu.getByRole('menuitem').allTextContents()
  await menu.getByRole('menuitem', { name: /Русский/ }).click()
  await page.waitForURL(/\/ru\/$/, { timeout: 15_000 })
  await page.waitForLoadState('networkidle')
  const lang = await page.evaluate(() => document.documentElement.lang)
  const h1 = ((await page.locator('h1').first().textContent()) ?? '').trim()
  console.log(
    `lang menu: ${items.length} items; after switch url=${page.url().replace(BASE, '')} lang=${lang} h1="${h1.slice(0, 40)}" errors=${errors.length}`
  )
  if (items.length !== LOCALES.length || lang !== 'ru' || !h1 || errors.length > 0) {
    problems.push(...errors.slice(0, 5), 'lang menu switch failed')
  }

  // 继续走客户端路由：ru 首页 → 下载页，provider 要还在（否则整页变键路径）
  errors.length = 0
  await page.goto(`${BASE}/ru/`, { waitUntil: 'networkidle' })
  // 用可访问角色取链接：DOM 里第一个同 href 的 <a> 多半在收起的抽屉/枢轴条里，不可见。
  await page
    .getByRole('link', { name: /Скачать/ })
    .first()
    .click()
  await page.waitForURL(/\/ru\/downloads\/$/, { timeout: 15_000 })
  await page.waitForLoadState('networkidle')
  const h1d = ((await page.locator('h1').first().textContent()) ?? '').trim()
  console.log(
    `client nav: url=${page.url().replace(BASE, '')} h1="${h1d.slice(0, 40)}" errors=${errors.length}`
  )
  if (!h1d || errors.length > 0) problems.push(...errors.slice(0, 5))
  await ctx.close()
}

// 建议条：浏览器语言 ru 打开 zh 首页 → 出现俄语建议条，链到 /ru/
{
  const { ctx, page } = await openPage(browser, { locale: 'ru-RU' })
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  const bar = page.getByRole('status')
  const barText = (
    (await bar
      .first()
      .textContent()
      .catch(() => '')) ?? ''
  ).trim()
  const href = await bar
    .getByRole('link')
    .first()
    .getAttribute('href')
    .catch(() => null)
  console.log(`suggest bar (ru browser on zh page): href=${href} text="${barText.slice(0, 70)}"`)
  if (href !== '/ru/' || !barText) problems.push(`suggest bar: href=${href} text="${barText}"`)
  await ctx.close()
}

await browser.close()
if (problems.length) {
  console.log(`PROBLEMS (${problems.length}):\n${problems.join('\n')}`)
  process.exit(1)
}
console.log('ALL OK')
