'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { getLocaleFromPathname, type Locale, localizeHref } from '@/lib/i18n'

interface ShellErrorProps {
  error: Error & { digest?: string }
  reset: () => void
  locale?: Locale
}

/**
 * 路由级错误兜底的内容体（11 语自适应）。
 *
 * 不展示 error.message：生产构建里它经常是压缩后的英文栈信息，对玩家无意义；
 * digest 保留以便对照日志。
 */
export function ShellError({ error, reset, locale: propLocale }: ShellErrorProps) {
  const pathname = usePathname()
  const locale = propLocale ?? getLocaleFromPathname(pathname ?? '')
  const t = useTranslations()

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main
      id="main"
      className="mx-auto flex min-h-[60svh] max-w-(--hig-container-narrow) flex-col items-center justify-center gap-4 px-6 py-16 text-center"
    >
      <p className="font-mono text-caption text-(--hig-color-label-tertiary)">500</p>
      <h1 className="text-headline-lg text-(--hig-color-label)">{t('site.errorTitle')}</h1>
      <p className="text-body-02 text-(--hig-color-label-secondary)">
        {t('site.errorDescription')}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>{t('site.errorRetry')}</Button>
        <Button variant="secondary" asChild>
          <Link href={localizeHref('/', locale)}>{t('site.backHome')}</Link>
        </Button>
      </div>
      {error.digest ? (
        <p className="mt-4 font-mono text-caption text-(--hig-color-label-tertiary)">
          {error.digest}
        </p>
      ) : null}
    </main>
  )
}
