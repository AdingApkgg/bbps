'use client'

import { ShellError } from '@/components/shell-error'

/**
 * 简体中文站路由级错误边界。
 */
export default function ZhError({
  error,
  reset
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ShellError error={error} reset={reset} locale="zh" />
}
