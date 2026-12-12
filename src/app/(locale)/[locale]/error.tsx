'use client'

import { ShellError } from '@/components/shell-error'

/**
 * 其余 10 门前缀语种的路由级错误边界。
 * 不写死 locale，交由 ShellError 按当前路径自动匹配对应语种文案。
 */
export default function LocaleError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ShellError error={error} reset={reset} />
}
