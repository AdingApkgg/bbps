#!/usr/bin/env node
// 多语言覆盖包门禁：每个覆盖键必须存在于基准字典、类型一致、数组等长、占位符不丢，且覆盖率必须 100%。
// zh-hant 以 zh 为基准，其余语言以 en 为基准；缺失的键会静默回退到基准语言，所以这里直接判失败而不是只给警告。
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const localesDir = join(repoRoot, 'src/locales')
const BASE_OF = { 'zh-hant': 'zh' }
const LOCALES = ['zh-hant', 'ko', 'ru', 'id', 'tr', 'pt', 'vi', 'es', 'ar']
const PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/g

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const placeholdersOf = (text) => new Set(text.match(PLACEHOLDER) ?? [])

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

if (failed) {
  process.exit(1)
}
if (!only) console.log('[locales] all locales complete')
