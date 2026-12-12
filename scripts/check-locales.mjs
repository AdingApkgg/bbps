#!/usr/bin/env node
// 多语言覆盖包门禁：每个覆盖键必须存在于基准字典、类型一致、数组等长、占位符不丢，且覆盖率必须 100%。
// zh-hant 以 zh 为基准，其余语言以 en 为基准；缺失的键会静默回退到基准语言，所以这里直接判失败而不是只给警告。
// 另外逐条用 next-intl 运行时同一套 ICU 解析器把 11 语的消息都格式化一遍：生产构建里消息语法错误不会报错，
// 页面上会直接显示成键路径，只有在这里才能提前拦住。
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createTranslator } from 'use-intl/core'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const localesDir = join(repoRoot, 'src/locales')
const BASE_OF = { 'zh-hant': 'zh' }
const LOCALES = ['zh-hant', 'ko', 'ru', 'id', 'tr', 'pt', 'vi', 'es', 'ar']
// 只做 ICU 校验的基准语言（没有覆盖包可比）
const BASE_LOCALES = ['zh', 'en']
// 目录名 → BCP 47 标签；`zh` / `zh-hant` 不是合法的 Intl 标签，会被解析成 en-US
const INTL_LOCALE = { zh: 'zh-Hans', en: 'en', 'zh-hant': 'zh-Hant' }
// 这些子树在组件里经 t.raw / messageNode 整块取出、不经 ICU 格式化，语法不受 ICU 约束
const RAW_ONLY = [
  'stats.globalLabels',
  'teams.members',
  'downloads.guide',
  'downloads.servers',
  'community.groups'
]
// 占位符参数名：`{n}`，也兼容 `{n, plural, ...}` 这类带类型的写法
const PLACEHOLDER = /\{(\w+)(?:,|\})/g

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const placeholdersOf = (text) =>
  new Set([...text.matchAll(PLACEHOLDER)].map((match) => `{${match[1]}}`))

function checkIcu(locale, errors) {
  const dir = join(localesDir, locale)
  const messages = Object.fromEntries(
    readdirSync(dir)
      .filter((file) => file.endsWith('.json'))
      .map((file) => [file.replace(/\.json$/, ''), readJson(join(dir, file))])
  )
  let failures = []
  const t = createTranslator({
    locale: INTL_LOCALE[locale] ?? locale,
    messages,
    onError: (error) => failures.push(`${error.code}: ${error.message}`)
  })
  const walk = (node, path, inArray) => {
    if (typeof node === 'string') {
      if (inArray || RAW_ONLY.some((prefix) => path === prefix || path.startsWith(`${prefix}.`))) {
        return
      }
      failures = []
      const values = Object.fromEntries(
        [...node.matchAll(PLACEHOLDER)].map((match) => [match[1], 1])
      )
      let result
      try {
        result = t(path, values)
      } catch (error) {
        errors.push(`${path}: ICU threw ${error.message}`)
        return
      }
      for (const failure of failures) errors.push(`${path}: ICU ${failure}`)
      if (typeof result !== 'string') errors.push(`${path}: ICU result is ${typeof result}`)
      return
    }
    if (node !== null && typeof node === 'object') {
      const nestedArray = Array.isArray(node)
      for (const [key, value] of Object.entries(node)) {
        walk(value, path ? `${path}.${key}` : key, inArray || nestedArray)
      }
    }
  }
  walk(messages, '', false)
}

function compare(base, over, path, errors) {
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) {
      errors.push(`${path}: expected array, got ${typeof over}`)
      return [base.length, 0]
    }
    if (over.length !== base.length) {
      errors.push(`${path}: array length ${over.length} != base ${base.length}`)
    }
    let total = 0
    let done = 0
    base.forEach((item, index) => {
      const [t, d] = compare(item, over[index], `${path}[${index}]`, errors)
      total += t
      done += d
    })
    return [total, done]
  }
  if (base !== null && typeof base === 'object') {
    if (over === null || typeof over !== 'object' || Array.isArray(over)) {
      errors.push(`${path}: expected object, got ${over === null ? 'null' : typeof over}`)
      return [1, 0]
    }
    let total = 0
    let done = 0
    for (const key of Object.keys(base)) {
      if (!(key in over)) {
        errors.push(`${path}.${key}: missing`)
        total += 1
        continue
      }
      const [t, d] = compare(base[key], over[key], `${path}.${key}`, errors)
      total += t
      done += d
    }
    for (const key of Object.keys(over)) {
      if (!(key in base)) errors.push(`${path}.${key}: unknown key`)
    }
    return [total, done]
  }
  if (typeof base === 'string') {
    if (typeof over !== 'string') {
      errors.push(`${path}: expected string, got ${typeof over}`)
      return [1, 0]
    }
    const expected = placeholdersOf(base)
    const actual = placeholdersOf(over)
    for (const token of expected) {
      if (!actual.has(token)) errors.push(`${path}: placeholder ${token} missing`)
    }
    for (const token of actual) {
      if (!expected.has(token)) errors.push(`${path}: unexpected placeholder ${token}`)
    }
    if (over.trim() === '' && base.trim() !== '') errors.push(`${path}: empty string`)
    return [1, 1]
  }
  // number / boolean / null 等原样接受
  return [1, 1]
}

let failed = false
const only = process.argv[2]
for (const locale of LOCALES) {
  if (only && only !== locale) continue
  const baseDir = join(localesDir, BASE_OF[locale] ?? 'en')
  const overDir = join(localesDir, locale)
  const errors = []
  let total = 0
  let done = 0
  if (!existsSync(overDir)) {
    console.error(`[locales] ${locale}: directory missing`)
    failed = true
    continue
  }
  const domains = readdirSync(baseDir)
    .filter((file) => file.endsWith('.json'))
    .sort()
  const indexSource = existsSync(join(overDir, 'index.ts'))
    ? readFileSync(join(overDir, 'index.ts'), 'utf8')
    : ''
  if (!indexSource) errors.push('index.ts: missing')
  for (const file of domains) {
    const domain = file.replace(/\.json$/, '')
    const overFile = join(overDir, file)
    if (!existsSync(overFile)) {
      errors.push(`${file}: missing`)
      const [t] = compare(readJson(join(baseDir, file)), {}, domain, [])
      total += t
      continue
    }
    if (indexSource && !indexSource.includes(`./${file}`)) {
      errors.push(`index.ts: does not import ./${file}`)
    }
    let over
    try {
      over = readJson(overFile)
    } catch (error) {
      errors.push(`${file}: invalid JSON (${error.message})`)
      continue
    }
    const [t, d] = compare(readJson(join(baseDir, file)), over, domain, errors)
    total += t
    done += d
  }
  if (existsSync(join(localesDir, locale))) checkIcu(locale, errors)
  if (errors.length > 0) {
    failed = true
    console.error(
      `[locales] ${locale}: ${done}/${total} leaves translated, ${errors.length} problem(s)`
    )
    for (const error of errors.slice(0, 60)) console.error(`  - ${error}`)
    if (errors.length > 60) console.error(`  ... ${errors.length - 60} more`)
  } else {
    console.log(`[locales] ${locale}: OK (${done}/${total} leaves)`)
  }
}

for (const locale of BASE_LOCALES) {
  if (only && only !== locale) continue
  const errors = []
  checkIcu(locale, errors)
  if (errors.length > 0) {
    failed = true
    console.error(`[locales] ${locale}: ${errors.length} ICU problem(s)`)
    for (const error of errors.slice(0, 60)) console.error(`  - ${error}`)
  } else {
    console.log(`[locales] ${locale}: OK (ICU)`)
  }
}

if (failed) {
  process.exit(1)
}
if (!only) console.log('[locales] all locales complete')
