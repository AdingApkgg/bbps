'use client'

import { useTranslations } from 'next-intl'
import { Check, Globe, Heart } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SiteDrawer } from '@/components/site-drawer'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { rememberLocale, useLocale } from '@/contexts/locale-context'
import { LOCALES, LOCALE_META, localizeHref } from '@/lib/i18n'
import { getDonateItem } from '@/lib/nav-items'
import { cn } from '@/lib/utils'

export function Navbar() {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations()
  const donate = getDonateItem(locale, t)

  return (
    <header className="sticky top-0 z-(--hig-layer-header) h-14 w-full border-b border-(--hig-glass-edge)">
      {/* 导航在侧栏（[data-rail]），顶栏只留 logo、捐赠、主题、语言和窄屏菜单 */}
      <div className="container-page flex h-full items-center">
        {/* Logo */}
        <Link href={localizeHref('/', locale)} className="flex items-center gap-2">
          {/* 28px 固定，档位落在 imageSizes 的 112 上；retina 也不该拉更大的图 */}
          <Image
            src="/assets/images/logo/logo.avif"
            alt={t('site.name')}
            width={28}
            height={28}
            sizes="28px"
            className="h-7 w-7 object-contain"
          />
          <span className="font-medium text-title-sm">{t('site.name')}</span>
        </Link>

        {/* End side actions */}
        <div className="ms-auto flex items-center gap-1">
          {/* 捐赠：唯一常驻的彩色入口，实心爱心 + error 色，光靠颜色就跳到眼里 */}
          <Link
            href={donate.href}
            aria-label={donate.label}
            className={cn(
              'inline-flex size-(--hig-size-control-xl) items-center justify-center rounded-sm',
              'text-(--hig-color-error) transition-colors duration-fast-02 ease-standard',
              'hover:bg-(--hig-color-chip-background-red) active:bg-(--hig-color-chip-background-red)'
            )}
          >
            <Heart className="h-[1.35rem] w-[1.35rem] fill-current" />
          </Link>

          {/* 主题：和语言同属显示偏好，排在捐赠后面，不跟功能入口争位置 */}
          <ThemeToggle />

          {/* 11 语语言切换菜单：采用原生 <a> 整页导航，确保跨 LTR/RTL 时 <html dir> 与组件完全干净 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t('site.languageSwitch')}>
                <Globe className="h-[1.2rem] w-[1.2rem]" />
                <span className="sr-only">{t('site.languageSwitch')}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="max-h-[min(80vh,34rem)] min-w-48 overflow-y-auto"
            >
              {LOCALES.map((code) => {
                const meta = LOCALE_META[code]
                const active = code === locale
                return (
                  <DropdownMenuItem key={code} asChild>
                    <a
                      href={localizeHref(pathname ?? '/', code)}
                      hrefLang={meta.hreflang}
                      lang={meta.htmlLang}
                      dir={meta.dir}
                      aria-current={active ? 'true' : undefined}
                      onClick={() => rememberLocale(code)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3',
                        active && 'font-medium text-(--hig-color-link)'
                      )}
                    >
                      <span>{meta.nativeName}</span>
                      {active ? (
                        <Check
                          className="size-4 shrink-0 text-(--hig-color-link)"
                          aria-hidden="true"
                        />
                      ) : null}
                    </a>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 窄屏抽屉（宽屏导航在 [data-rail]） */}
          <SiteDrawer />
        </div>
      </div>
    </header>
  )
}
