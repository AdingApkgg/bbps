'use client'

import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/contexts/locale-context'
import { usePrefersDark } from '@/hooks/use-prefers-dark'
import { getDictionary } from '@/lib/i18n'
import { Skeleton } from '@/components/ui/skeleton'

function ArtalkPanel({ lang }: { lang: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const artalkRef = useRef<ReturnType<typeof import('artalk').default.init> | null>(null)
  const [loaded, setLoaded] = useState(false)
  const isDark = usePrefersDark()
  const artalkLocale = lang === 'en' ? 'en' : 'zh-CN'

  // biome-ignore lint/correctness/useExhaustiveDependencies: 刻意只在挂载时跑一次，依赖取自闭包的初始值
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
        pageTitle: '评论',
        locale: artalkLocale,
        darkMode: isDark,
        // 服务端配置里带着 locale: 'zh-CN'，会盖掉英文站的 locale。
        // 该项默认就是 false（本地配置优先），这里显式写死，避免后端改动或默认值变化导致英文站变中文。
        preferRemoteConf: false
      })
      artalkRef.current = instance
      setLoaded(true)
    })().catch(() => {
      /* dynamic import aborted on unmount */
    })
    return () => {
      cancelled = true
      // 必须 destroy：Artalk 会把弹层挂到 document.body 上，只清空 el 会让旧实例
      // （连同它的旧语言和事件监听）残留，每切换一次语言就多泄漏一个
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
  const dict = getDictionary(locale)

  return (
    <section className="container-page max-w-4xl pt-8 pb-16 md:pt-12 md:pb-24">
      <h1 className="text-display-lg">{dict.comments.title}</h1>
      <div className="mt-6 rounded-sm bg-(--hig-glass-material-panel) bg-[image:var(--hig-glass-refraction-02)] backdrop-blur-(--hig-glass-blur-sm) backdrop-saturate-(--hig-glass-saturate) p-4 sm:p-6">
        <ArtalkPanel key={locale} lang={locale} />
      </div>
    </section>
  )
}
