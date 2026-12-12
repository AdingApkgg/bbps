/**
 * 博客列表的数据形状与纯函数 —— 客户端组件也能 import。
 *
 * 和 `blog.ts` 分开的原因：`blog.ts` 为了构建期抓取稳定，依赖 `http.ts`（undici），
 * 而 undici 会 require `node:net` 这类 Node 内建模块。`BlogList` 是客户端组件，
 * 只要它从 `blog.ts` 拿 `sortPosts`，整条服务端依赖链就会被拖进浏览器包，
 * 页面一水合就抛 `Cannot find module 'node:net'`，整页落到错误界面
 * （2026-12-13 在本地静态产物上实测到，构建期不会报）。
 *
 * 所以规则是：这里不能 import 任何带副作用的模块，取数的留在 `blog.ts`。
 * `scripts/check-client-graph.mjs` 会在合并前把违规的依赖链拦下来。
 */

/**
 * 列表排序方式。
 *
 * 阅读量暂不可用：Argon 主题把浏览数存在 post meta 里，未注册 show_in_rest，
 * REST 返回的 meta 只有 footnotes，orderby 白名单也不含 views。
 * 待 WordPress 端开放该 meta 后，在此处加 'views' 即可。
 */
export type BlogSortKey = 'date' | 'modified'

export const BLOG_SORT_KEYS: BlogSortKey[] = ['date', 'modified']

/**
 * 列表页真正要用的字段。
 *
 * WP 一篇 post 带 40 多个键，`_embed` 还会塞进整份作者/媒体/术语对象，
 * 这些全部会序列化进 RSC flight 变成首屏 HTML —— 列表只用得上封面和两行文字。
 * 所以出站前在 `blog.ts` 裁掉，列表组件只认这个类型。
 */
export interface BlogPost {
  id: number
  link: string
  /** 纯文本标题（已去标签、解实体） */
  title: string
  /** 纯文本摘要 */
  excerpt: string
  /** 发布时间，供排序 */
  date: string
  /** 最后更新时间，供排序 */
  modified: string
  /** 封面图 URL，没有就为空 */
  thumb: string
}

/** 按指定字段降序排序（返回新数组，不修改入参） */
export function sortPosts(posts: BlogPost[], key: BlogSortKey): BlogPost[] {
  return [...posts].sort((a, b) => {
    const diff = Date.parse(b[key]) - Date.parse(a[key])
    // 同值时用发布时间兜底，保证顺序稳定
    return diff !== 0 ? diff : Date.parse(b.date) - Date.parse(a.date)
  })
}
