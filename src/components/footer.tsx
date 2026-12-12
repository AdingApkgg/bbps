'use client'

import { useTranslations } from 'next-intl'
import { Eye, FileText, Users } from 'lucide-react'
import Link from 'next/link'
import { useLocale } from '@/contexts/locale-context'
import { useVisitorStats } from '@/hooks/use-visitor-stats'
import { getIntlLocale, localizeHref } from '@/lib/i18n'

export function Footer() {
  const locale = useLocale()
  const t = useTranslations()
  const intlLocale = getIntlLocale(locale)
  const { sitePv, siteUv, pagePv } = useVisitorStats()

  const linkClass =
    'text-body-02 text-(--hig-color-label-secondary) transition-colors duration-fast-01 hover:text-(--hig-color-label)'

  return (
    <footer className="border-t">
      <div className="container-page py-8 md:py-12">
        <div className="text-center text-body-02 text-(--hig-color-label-secondary)">
          <div className="mb-3 flex items-center justify-center gap-6">
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              <span className="font-medium tabular-nums text-(--hig-color-label)">
                {sitePv !== null ? sitePv.toLocaleString(intlLocale) : '-'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              <span className="font-medium tabular-nums text-(--hig-color-label)">
                {siteUv !== null ? siteUv.toLocaleString(intlLocale) : '-'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" />
              <span className="font-medium tabular-nums text-(--hig-color-label)">
                {pagePv !== null ? pagePv.toLocaleString(intlLocale) : '-'}
              </span>
            </span>
          </div>
          <p>{t('site.copyright')}</p>
          <p className="mx-auto mt-3 max-w-xl text-label leading-relaxed">
            {t('footer.disclaimer')}{' '}
            <a
              href={t('footer.fanContentPolicyUrl')}
              target="_blank"
              rel="noopener noreferrer"
              className="underline transition-colors duration-fast-01 hover:text-(--hig-color-label)"
            >
              {t('footer.fanContentPolicy')}
            </a>
          </p>
          <div className="mt-3 flex items-center justify-center gap-4">
            <Link href={localizeHref('/privacy-policy', locale)} className={linkClass}>
              {t('nav.privacyPolicy')}
            </Link>
            <Link href={localizeHref('/server-rules', locale)} className={linkClass}>
              {t('nav.serverRules')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
