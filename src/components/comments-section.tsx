'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocale } from '@/contexts/locale-context'
import { usePrefersDark } from '@/hooks/use-prefers-dark'
import { LOCALE_META, type Locale } from '@/lib/i18n'

function ArtalkPanel({ locale, pageTitle }: { locale: Locale; pageTitle: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const artalkRef = useRef<ReturnType<typeof import('artalk').default.init> | null>(null)
  const [loaded, setLoaded] = useState(false)
  const isDark = usePrefersDark()
  const artalkLocale = LOCALE_META[locale].artalkLocale

  // biome-ignore lint/correctness/useExhaustiveDependencies: 刻意只在挂载时跑一次，切换 locale 时靠 key 重建实例
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let cancelled = false
    ;(async () => {
      const { default: Artalk } = await import('artalk')
      await import('artalk/Artalk.css')
      if (cancelled || !el.isConnected) return
      const instance = Artalk.init({
        el,
        server: 'https://artalk.saop.cc',
        site: '蚕豆私服',
        pageKey: '/comments/',
        pageTitle,
        locale: artalkLocale,
        darkMode: isDark,
        // 服务端配置带着 locale: 'zh-CN'，显式 preferRemoteConf: false 防止覆盖前端多语言设置
        preferRemoteConf: false
      })
      artalkRef.current = instance
      setLoaded(true)
    })().catch(() => {
      /* dynamic import aborted on unmount */
    })
    return () => {
      cancelled = true
      // 必须 destroy：Artalk 会把弹层挂到 document.body 上，只清空 el 会残留旧语言与监听
      artalkRef.current?.destroy()
      artalkRef.current = null
      el.innerHTML = ''
    }
  }, [])

  useEffect(() => {
    artalkRef.current?.update({ darkMode: isDark })
  }, [isDark])

  return (
    <>
      {!loaded && (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-10 w-32" />
          <div className="space-y-3 pt-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      )}
      <div ref={containerRef} />
    </>
  )
}

export function CommentsSection() {
  const locale = useLocale()
  const t = useTranslations()

  return (
    <section className="container-page max-w-4xl pt-8 pb-16 md:pt-12 md:pb-24">
      <h1 className="text-display-lg">{t('comments.title')}</h1>
      <div className="mt-6 rounded-sm bg-(--hig-glass-material-panel) bg-[image:var(--hig-glass-refraction-02)] backdrop-blur-(--hig-glass-blur-sm) backdrop-saturate-(--hig-glass-saturate) p-4 sm:p-6">
        <ArtalkPanel key={locale} locale={locale} pageTitle={t('comments.title')} />
      </div>
    </section>
  )
}
