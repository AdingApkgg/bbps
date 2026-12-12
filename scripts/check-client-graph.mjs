#!/usr/bin/env node
// 客户端依赖图门禁：从每个 'use client' 文件出发，沿 import 走到所有 src 内的文件，
// 只要有一条边引到了「只在服务端存在」的模块，就直接判失败。
//
// 为什么要这道门：Turbopack 打包时不会拦这种引用，只会在浏览器里留一个空的桩模块；
// 页面能构建、能出 HTML，等水合执行到那条模块链时才抛
//   Cannot find module 'node:net': Unsupported external type Url for commonjs reference
// 然后整页落到错误界面。2026-12-13 博客页就是这样（blog-list → blog.ts → http.ts → undici），
// 构建与类型检查都是绿的。
//
// 判定是保守的静态近似：只认字面的 import / export … from / 动态 import()，
// 不做类型级追踪，所以类型导入（import type）不算边。
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcRoot = join(repoRoot, 'src')

// 只在服务端存在的模块：Node 内建（带不带 node: 前缀都算）、以及本仓库用到的服务端专属包。
const NODE_BUILTINS = new Set([
  'assert',
  'async_hooks',
  'buffer',
  'child_process',
  'cluster',
  'console',
  'constants',
  'crypto',
  'dgram',
  'diagnostics_channel',
  'dns',
  'domain',
  'events',
  'fs',
  'fs/promises',
  'http',
  'http2',
  'https',
  'inspector',
  'module',
  'net',
  'os',
  'path',
  'perf_hooks',
  'process',
  'punycode',
  'querystring',
  'readline',
  'repl',
  'stream',
  'stream/consumers',
  'stream/promises',
  'stream/web',
  'string_decoder',
  'sys',
  'timers',
  'timers/promises',
  'tls',
  'trace_events',
  'tty',
  'url',
  'util',
  'v8',
  'vm',
  'wasi',
  'worker_threads',
  'zlib'
])
const SERVER_ONLY = [
  'undici',
  'server-only',
  'next/headers',
  'next/cache',
  'next-intl/server',
  'sharp'
]

const isServerOnly = (spec) =>
  spec.startsWith('node:') ||
  NODE_BUILTINS.has(spec) ||
  SERVER_ONLY.some((prefix) => spec === prefix || spec.startsWith(`${prefix}/`))

function walk(dir, out) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(path, out)
    } else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      out.push(path)
    }
  }
  return out
}

const EXTENSIONS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']

/** 把 `@/…` 与相对导入解析成磁盘上的文件；解析不到（第三方包）返回 null */
function resolveLocal(from, spec) {
  let base = null
  if (spec.startsWith('@/')) base = join(srcRoot, spec.slice(2))
  else if (spec.startsWith('./') || spec.startsWith('../')) base = resolve(dirname(from), spec)
  if (!base) return null
  for (const ext of EXTENSIONS) {
    const candidate = base + ext
    try {
      if (statSync(candidate).isFile()) return candidate
    } catch {
      // 不存在就试下一个扩展名
    }
  }
  return null
}

const IMPORT_RE =
  /(?:^|[^\w$])(?:import|export)\s+(type\s+)?[^'"`;]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|import\s*['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)/g

// 注释里经常贴 `import 'server-only'` 这种示例（本仓库的服务端模块头注释就写了），
// 先把注释去掉再扫。`//` 前面是冒号的不算注释，那是字符串里的 URL。
const stripComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1')

const files = walk(srcRoot, [])
const graph = new Map()
for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const edges = []
  for (const match of stripComments(source).matchAll(IMPORT_RE)) {
    // `import type …` 只在类型层存在，编译后没有这条边
    if (match[1]) continue
    const spec = match[2] ?? match[3] ?? match[4] ?? match[5]
    if (spec) edges.push({ spec, target: resolveLocal(file, spec) })
  }
  graph.set(file, { edges, isClient: /^\s*['"]use client['"]/.test(source) })
}

const rel = (file) => relative(repoRoot, file)
const clientRoots = files.filter((file) => graph.get(file).isClient)
const violations = []

for (const root of clientRoots) {
  // 每个客户端根各走一遍：违规报告里要给出「从哪个客户端组件出发」的完整链路
  const seen = new Set([root])
  const stack = [[root]]
  while (stack.length > 0) {
    const trail = stack.pop()
    for (const { spec, target } of graph.get(trail[trail.length - 1]).edges) {
      if (isServerOnly(spec)) {
        // 同一条链会被正则的多个分支各命中一次，按链路去重
        if (!violations.some((v) => v.spec === spec && v.trail.join() === trail.join())) {
          violations.push({ root, trail, spec })
        }
        continue
      }
      // 解析到的是 css / json 等非源码文件时不在 graph 里，跳过
      if (!target || seen.has(target) || !graph.has(target)) continue
      seen.add(target)
      stack.push([...trail, target])
    }
  }
}

if (violations.length > 0) {
  console.error(
    `[client-graph] ${violations.length} 处客户端代码引到了服务端专属模块（构建不报错，页面水合后才炸）：`
  )
  for (const { root, trail, spec } of violations) {
    console.error(`  ${rel(trail[trail.length - 1])} → '${spec}'`)
    console.error(`    链路：${[...trail.map(rel), `'${spec}'`].join(' → ')}`)
    console.error(`    起点的客户端组件：${rel(root)}`)
  }
  console.error(
    '  修法：把纯函数 / 类型拆到不带副作用的文件（参考 src/lib/blog-posts.ts），取数留在服务端模块。'
  )
  process.exit(1)
}

console.log(`[client-graph] OK：${clientRoots.length} 个客户端组件的依赖图里没有服务端专属模块。`)
