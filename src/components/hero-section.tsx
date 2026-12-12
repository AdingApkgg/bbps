'use client'

import { useTranslations } from 'next-intl'
import { useState, useCallback, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { m, AnimatePresence } from 'framer-motion'
import { Download, ArrowRight, Play, X, Eye, Users } from 'lucide-react'
import { useLocale } from '@/contexts/locale-context'
import { getIntlLocale, localizeHref } from '@/lib/i18n'
import { Button } from '@/components/ui/button'
import { useVisitorStats } from '@/hooks/use-visitor-stats'
import { ASSETS } from '@/lib/assets'
import { DURATION_REVEAL, EASE_ENTRANCE, EASE_EXIT, useMotionDuration } from '@/components/motion'

const HERO_VIDEO_URL = 'https://r2.30hb.cn/hero.mp4'
const HERO_POSTER_URL = ASSETS.heroPoster

/* ── 封面缩略图 + 播放按钮 ── */

function HeroPoster({ className, onPlay }: { className?: string; onPlay: () => void }) {
  return (
    <div className={className}>
      <button
        type="button"
        onClick={onPlay}
        className="group relative block w-full overflow-hidden rounded-sm bg-(--hig-color-fill-subtle) "
      >
        {/*
 priority：这张图在首屏正中，多半就是 LCP 元素。next/image 默认
 loading="lazy"，要等交叉观察器触发才开始下载，白白推迟 LCP。
 priority 会改成 eager + fetchpriority=high 并预加载。
 */}
        <Image
          src={HERO_POSTER_URL}
          alt="Video preview"
          width={1280}
          height={720}
          priority
          /* 首屏通栏宽度；1600 档覆盖绝大多数桌面，剩下的交给浏览器 */
          sizes="100vw"
          className="w-full transition-transform duration-moderate-01 ease-standard group-hover:scale-[1.02]"
        />
        {/* 播放图标 */}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center bg-(--hig-color-surface) transition-transform duration-fast-02 ease-standard group-hover:scale-110">
            <Play className="h-7 w-7 fill-current text-(--hig-color-label)" />
          </span>
        </span>
      </button>
    </div>
  )
}

/* ── 视口居中的视频播放器遮罩 ── */

function VideoOverlay({ onClose, closeLabel }: { onClose: () => void; closeLabel: string }) {
  /* 遮罩与播放器都是模态：进场用 decelerate、退场用 accelerate 且走长时长，
     不用 fast —— 它是整屏浮层，110ms 太快像抽搐 */
  const overlayMs = useMotionDuration(DURATION_REVEAL)
  // ESC 关闭
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    // 锁定页面滚动
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <m.div
      className="fixed inset-0 z-(--hig-layer-modal-full) flex items-center justify-center bg-(--hig-color-scrim)"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: overlayMs, ease: EASE_EXIT } }}
      transition={{ duration: overlayMs, ease: EASE_ENTRANCE }}
      onClick={onClose}
    >
      {/* 关闭按钮 */}
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute end-4 top-4 z-10 flex h-10 w-10 items-center justify-center bg-(--hig-color-scrim)/60 text-(--hig-color-on-primary) transition-colors duration-fast-01 hover:bg-(--hig-color-scrim)"
      >
        <X className="h-5 w-5" />
      </button>

      {/* 播放器容器 */}
      <m.div
        className="w-[90vw] max-w-4xl"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0, transition: { duration: overlayMs, ease: EASE_EXIT } }}
        transition={{ duration: overlayMs, ease: EASE_ENTRANCE }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-hidden">
          {/* biome-ignore lint/a11y/useMediaCaption: 游戏实录画面，只有背景音乐没有对白 */}
          <video
            className="w-full"
            src={HERO_VIDEO_URL}
            poster={HERO_POSTER_URL}
            controls
            autoPlay
            playsInline
          />
        </div>
      </m.div>
    </m.div>
  )
}

/* ── Hero Section ── */

export function HeroSection() {
  const revealMs = useMotionDuration(DURATION_REVEAL)
  const locale = useLocale()
  const t = useTranslations()
  const downloadsHref = localizeHref('/downloads', locale)
  const commandsHref = localizeHref('/commands', locale)
  const intlLocale = getIntlLocale(locale)

  const { sitePv, siteUv } = useVisitorStats()
  const [playing, setPlaying] = useState(false)
  const openPlayer = useCallback(() => setPlaying(true), [])
  const closePlayer = useCallback(() => setPlaying(false), [])

  return (
    <>
      <section className="relative overflow-hidden border-b">
        {/* 网格底纹：用 8% 的分隔色逐格 1 格 1 线 */}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--hig-color-separator-01)_50%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--hig-color-separator-01)_50%,transparent)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-(--hig-color-surface) via-(--hig-color-surface) to-(--hig-color-surface-01)" />

        <div className="container-page py-12 md:py-20 lg:py-24">
          <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
            <div className="min-w-0">
              <m.p
                className="text-body-02 font-medium text-(--hig-color-label-secondary)"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: revealMs, ease: EASE_ENTRANCE }}
              >
                {t('hero.welcome')}
              </m.p>

              <m.h1
                className="mt-2 text-display-md sm:text-display-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: revealMs, ease: EASE_ENTRANCE, delay: 0.04 }}
              >
                {t('site.name')}
              </m.h1>

              <m.p
                className="mt-3 max-w-prose text-title-lg text-(--hig-color-label-secondary)"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: revealMs, ease: EASE_ENTRANCE, delay: 0.08 }}
              >
                {t('hero.subtitle')}
              </m.p>

              <m.div
                className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: revealMs, ease: EASE_ENTRANCE, delay: 0.12 }}
              >
                <Button size="lg" asChild>
                  <Link href={downloadsHref}>
                    <Download className="me-2 h-4 w-4" />
                    {t('hero.download')}
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link href={commandsHref}>
                    {t('cta.viewCommands')}
                    <ArrowRight className="ms-2 h-4 w-4 rtl:-scale-x-100" />
                  </Link>
                </Button>
              </m.div>

              {/* 站点统计 */}
              <m.div
                className="mt-6 flex flex-wrap items-center gap-6 text-body-02 text-(--hig-color-label-secondary)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: revealMs, ease: EASE_ENTRANCE, delay: 0.16 }}
              >
                <span className="inline-flex items-center gap-2">
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t('hero.visits')}</span>
                  <span className="font-semibold tabular-nums text-(--hig-color-label)">
                    {sitePv !== null ? sitePv.toLocaleString(intlLocale) : '-'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" />
                  <span>{t('hero.visitors')}</span>
                  <span className="font-semibold tabular-nums text-(--hig-color-label)">
                    {siteUv !== null ? siteUv.toLocaleString(intlLocale) : '-'}
                  </span>
                </span>
              </m.div>
            </div>

            {/* 视频封面 */}
            <m.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: revealMs, ease: EASE_ENTRANCE, delay: 0.12 }}
            >
              <HeroPoster onPlay={openPlayer} />
            </m.div>
          </div>
        </div>
      </section>

      {/* 全屏播放器遮罩 */}
      <AnimatePresence>
        {playing && <VideoOverlay onClose={closePlayer} closeLabel={t('site.close')} />}
      </AnimatePresence>
    </>
  )
}
