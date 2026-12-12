import { getMessages, getTranslations } from 'next-intl/server'
import type { Metadata, Viewport } from 'next'
import { Noto_Sans_SC } from 'next/font/google'
import { Footer } from '@/components/footer'
import { IntlBridge } from '@/components/intl-bridge'
import { LocaleSuggestBar } from '@/components/locale-suggest-bar'
import { MotionProvider } from '@/components/motion-provider'
import { MusicPlayerBar, PlayerSpacer } from '@/components/music-player-bar'
import { Navbar } from '@/components/navbar'
import { SitePivot } from '@/components/site-pivot'
import { SiteRail } from '@/components/site-rail'
import { SiteTabBar } from '@/components/site-tabbar'
import { AppToaster } from '@/components/ui/toast-store'
import { LocaleProvider } from '@/contexts/locale-context'
import { MusicPlayerProvider } from '@/contexts/music-player-context'
import {
  getHtmlLang,
  getLocaleDir,
  LOCALES,
  LOCALE_META,
  type Locale,
  localizeHref
} from '@/lib/i18n'
import { buildLanguageAlternates } from '@/lib/seo'
import { SITE_LOGO, SITE_METADATA_BASE, SITE_URL } from '@/lib/site'
import { THEME_SCRIPT } from '@/lib/theme'
import { SURFACE_DARK, SURFACE_LIGHT } from '@/lib/theme-colors'

/*
 * 11 语多根 layout 的共用外壳。
 *
 * 站点采用多根 layout：(zh)/layout.tsx 服务无前缀简体中文，
 * (locale)/[locale]/layout.tsx 服务其余 10 语（含 RTL 阿拉伯语）。
 * 静态导出没有服务端 Accept-Language 协商，各语种的 <html lang dir> 与根元数据
 * 必须在构建期确定，因此把公共外壳统一收在这里。
 */

/* 中文字形按 unicode-range 拆成子集按需加载，体积大且非首屏关键，不做 preload */
const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  variable: '--font-noto-sans-sc',
  display: 'swap',
  preload: false
})

/** OG 图上方形 logo 的真实尺寸（横图，social card 标准比），别写成正方形 */
export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630

/* 浏览器 UI 底色 = systemGroupedBackground 的亮/暗值，与 --hig-color-surface 一致 */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: SURFACE_LIGHT },
    { media: '(prefers-color-scheme: dark)', color: SURFACE_DARK }
  ]
}

/** <html> + skip link + <body> 的外壳，按 locale 注入 lang 与 dir（RTL 自动生效） */
export async function SiteHtml({
  locale,
  children
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const t = await getTranslations({ locale, namespace: 'site' })

  return (
    <html
      lang={getHtmlLang(locale)}
      dir={getLocaleDir(locale)}
      suppressHydrationWarning
      className={notoSansSC.variable}
    >
      {/* biome-ignore lint/style/noHeadElement: App Router 根 layout 同步防闪脚本只能直写 <head> */}
      <head>
        {/* biome-ignore-start lint/security/noDangerouslySetInnerHtml: 常量脚本，无外部输入 */}
        <script
          // pi-lens-ignore: dangerously-set-inner-html -- 内容是 src/lib/theme.ts 的常量，无外部输入
          dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
        />
        {/* biome-ignore-end lint/security/noDangerouslySetInnerHtml: 常量脚本，无外部输入 */}
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          data-skip-link
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-(--hig-layer-skip) focus:rounded-sm focus:bg-(--hig-color-primary) focus:px-3 focus:py-2 focus:text-button focus:text-(--hig-color-on-primary)"
        >
          {t('skipToContent')}
        </a>
        {children}
      </body>
    </html>
  )
}

/** 全站标准页面布局外壳（(zh) 与 (locale)/[locale] 共用） */
export async function SiteLayoutShell({
  locale,
  children
}: {
  locale: Locale
  children: React.ReactNode
}) {
  /* 静态渲染没有请求头可读：语言一律显式传，不依赖 setRequestLocale（已弃用） */
  const messages = await getMessages({ locale })

  return (
    <SiteHtml locale={locale}>
      <IntlBridge locale={locale} messages={messages}>
        <MotionProvider>
          <LocaleProvider initialLocale={locale}>
            <MusicPlayerProvider>
              <div className="relative flex min-h-svh flex-col">
                <Navbar />
                <LocaleSuggestBar />
                {/* 顶部枢轴：窄屏显示，宽屏由 CSS 隐藏 */}
                <SitePivot />
                <main id="main" tabIndex={-1} className="flex-1 outline-none">
                  {/* 左侧导航栏（RTL 下位于右侧）：宽屏显示，窄屏由 CSS 隐藏 */}
                  <div data-shell className="flex">
                    <SiteRail />
                    <div data-shell-main className="min-w-0 flex-1">
                      {children}
                    </div>
                  </div>
                </main>
                <Footer />
                <PlayerSpacer />
              </div>
              <SiteTabBar />
              <MusicPlayerBar />
              <AppToaster />
            </MusicPlayerProvider>
          </LocaleProvider>
        </MotionProvider>
      </IntlBridge>
    </SiteHtml>
  )
}

/**
 * 完整根元数据，按语言分叉：title 模板、canonical、11 语 hreflang、og:locale 全部联动。
 */
export async function shellMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'site' })
  const meta = LOCALE_META[locale]
  const canonical = SITE_URL + localizeHref('/', locale)
  const defaultTitle = t('fullTitle')
  const description = t('description')
  const alternateLocale = LOCALES.filter((code) => code !== locale).map(
    (code) => LOCALE_META[code].ogLocale
  )

  return {
    metadataBase: SITE_METADATA_BASE,
    title: {
      default: defaultTitle,
      template: `%s | ${t('name')}`
    },
    description,
    alternates: {
      canonical,
      languages: buildLanguageAlternates('/'),
      types: {
        'application/rss+xml': `${SITE_URL}/feed.xml`
      }
    },
    openGraph: {
      type: 'website',
      locale: meta.ogLocale,
      alternateLocale,
      url: canonical,
      siteName: t('name'),
      title: defaultTitle,
      description,
      images: [{ url: SITE_LOGO, width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT, alt: t('name') }]
    },
    twitter: {
      card: 'summary_large_image',
      title: defaultTitle,
      description,
      images: [SITE_LOGO]
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1
      }
    }
  }
}
