import type { Messages } from '@/i18n/request'

/** 消息树里的非字符串节点（数组或子对象）的键 */
type NodeKeys<T> = {
  [K in keyof T & string]: T[K] extends string ? never : K
}[keyof T & string]

/**
 * 读取消息里的数组 / 子对象，例如按 id 查的成员表、按平台查的安装步骤。
 *
 * `t.raw` 的类型只放行字符串叶子键，而运行时取节点是支持的。这里把键和返回值
 * 重新接回 `Messages`：`namespace` 传给 `useTranslations()` 的那个命名空间，
 * `key` 相对于该命名空间；键写错或节点被改成字符串都在编译期报错。
 */
export function messageNode<
  N extends keyof Messages & string,
  K extends NodeKeys<Messages[N]> & string
>(t: { raw(key: string): unknown }, namespace: N, key: K): Messages[N][K] {
  void namespace
  return t.raw(key) as Messages[N][K]
}
