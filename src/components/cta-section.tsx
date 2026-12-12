'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import {
  ChevronRight,
  Terminal,
  Map,
  HardDrive,
  MessageSquare,
  Trophy,
  BarChart3
} from 'lucide-react'
import { useLocale } from '@/contexts/locale-context'
import { localizeHref } from '@/lib/i18n'
import { FadeIn } from '@/components/motion'

interface FeatureItem {
  icon: React.ReactNode
  title: string
  description: string
  href: string
  external?: boolean
}

/* 功能列表
 *
 * HIG 的分组列表：每行是一个去处，图标在左、标题与说明在左对齐的两行里，
 * 行尾一个 chevron 表示可跳转。整组一块容器，行间缩进分隔线。
 * 不用网格瓦片——瓦片是卡片语言的产物，列表才是 iOS 的导航语言。
 */
export function CtaSection() {
  const locale = useLocale()
  const t = useTranslations()
  const features: FeatureItem[] = [
    {
      icon: <Terminal className="h-5 w-5" />,
      title: t('nav.commands'),
      description: t('cta.description'),
      href: localizeHref('/commands', locale)
    },
    {
      icon: <Map className="h-5 w-5" />,
      title: t('nav.maps'),
      description: t('cta.editorDescription'),
      href: localizeHref('/maps', locale)
    },
    {
      icon: <HardDrive className="h-5 w-5" />,
      title: t('nav.drive'),
      description: t('cta.driveDesc'),
      href: 'https://drive.saop.cc/%E7%99%BD%E9%B9%85%E7%BD%91%E7%9B%98',
      external: true
    },
    {
      icon: <Trophy className="h-5 w-5" />,
      title: t('nav.rank'),
      description: t('rank.subtitle') ?? '',
      href: localizeHref('/rank', locale)
    },
    {
      icon: <BarChart3 className="h-5 w-5" />,
      title: t('nav.stats'),
      description: t('cta.statsDesc'),
      href: localizeHref('/stats', locale)
    },
    {
      icon: <MessageSquare className="h-5 w-5" />,
      title: t('nav.comments'),
      description: t('cta.commentsDesc'),
      href: localizeHref('/comments', locale)
    }
  ]

  return (
    <section className="container-page py-16 md:py-24">
      <FadeIn>
        <h2 className="text-title-lg">{t('cta.title')}</h2>
        <p className="mt-1 text-body-02 text-(--hig-color-label-secondary)">{t('hero.subtitle')}</p>
      </FadeIn>

      <FadeIn delay={0.1} className="mt-6">
        <ul
          data-list-group
          className="overflow-hidden rounded-sm bg-(--hig-glass-material-panel) bg-[image:var(--hig-glass-refraction-02)] backdrop-blur-(--hig-glass-blur-sm) backdrop-saturate-(--hig-glass-saturate)"
        >
          {features.map((feature) => {
            const inner = (
              <>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-(--hig-color-fill-subtle) text-(--hig-color-label)">
                  {feature.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-01 font-semibold">{feature.title}</span>
                  <span className="block truncate text-label text-(--hig-color-label-secondary)">
                    {feature.description}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-(--hig-color-label-secondary) rtl:-scale-x-100" />
              </>
            )

            const rowClass =
              'flex items-center gap-3 px-4 py-3 transition-colors duration-fast-02 hover:bg-(--hig-color-fill-secondary) active:bg-(--hig-color-fill-pressed)'

            return (
              <li key={feature.href} data-list-item>
                {feature.external ? (
                  <a
                    href={feature.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowClass}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link href={feature.href} className={rowClass}>
                    {inner}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </FadeIn>
    </section>
  )
}
