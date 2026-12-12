import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { DonateAddressCard } from '@/components/donate-address-card'
import { DonateQrCard } from '@/components/donate-qr-card'
import { SeoJsonLd } from '@/components/seo-json-ld'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { Card } from '@/components/ui/card'
import { DONATE_TRC20_ADDRESS, DONATE_TRC20_EXPLORER_URL, getDonateMethods } from '@/lib/donate'
import { getDictionary, getHtmlLang, type Locale, localizeHref } from '@/lib/i18n'
import { SITE_URL } from '@/lib/site'

/**
 * 捐赠支持页：微信/支付宝二维码卡 + 五大平台外链卡 + TRC20 地址复制卡 + JSON-LD。
 *
 * 所有卡片均为直接渲染（不包滚动显现动画），确保无 JS 环境下也完整可见。
 */
export function DonateView({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale)
  const methods = getDonateMethods(locale)
  const homeUrl = `${SITE_URL}${localizeHref('/', locale)}`
  const pageUrl = `${SITE_URL}${localizeHref('/donate', locale)}`

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: dict.donate.title,
      description: dict.meta.donate.description,
      url: pageUrl,
      inLanguage: getHtmlLang(locale),
      isPartOf: {
        '@type': 'WebSite',
        name: dict.site.name,
        url: homeUrl
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: dict.site.breadcrumbHome,
          item: homeUrl
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: dict.donate.title,
          item: pageUrl
        }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: dict.donate.channelsHeading,
      itemListElement: [
        ...methods.map((method, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: method.name,
          url: method.url
        })),
        {
          '@type': 'ListItem',
          position: methods.length + 1,
          name: dict.donate.cryptoNetwork,
          url: DONATE_TRC20_EXPLORER_URL
        }
      ]
    }
  ]

  return (
    <section className="container-page max-w-4xl pt-8 pb-16 md:pt-12 md:pb-24">
      <SeoJsonLd data={structuredData} />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={localizeHref('/', locale)}>{dict.site.breadcrumbHome}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{dict.donate.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mt-6 space-y-2">
        <h1 className="text-display-lg">{dict.donate.title}</h1>
        <p className="text-body-01 text-(--hig-color-label-secondary)">{dict.donate.subtitle}</p>
      </header>

      <div className="mt-8 space-y-6">
        <DonateQrCard
          heading={dict.donate.qrHeading}
          description={dict.donate.qrDescription}
          wechatLabel={dict.donate.wechat}
          alipayLabel={dict.donate.alipay}
          wechatAlt={dict.donate.qrAltWechat}
          alipayAlt={dict.donate.qrAltAlipay}
        />

        <div className="space-y-3">
          <div className="space-y-1 px-1">
            <h2 className="text-headline-md">{dict.donate.channelsHeading}</h2>
            <p className="text-body-02 text-(--hig-color-label-secondary)">
              {dict.donate.channelsDescription}
            </p>
          </div>

          <ul className="grid list-none gap-4 p-0 sm:grid-cols-2">
            {methods.map((method) => (
              <li key={method.id}>
                <Card className="h-full">
                  <a
                    href={method.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-full flex-col justify-between gap-3 p-4 transition-colors duration-fast-02 hover:bg-(--hig-color-fill-secondary) active:bg-(--hig-color-fill-pressed)"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-title-lg text-(--hig-color-label)">
                          {method.name}
                        </span>
                        <ArrowUpRight
                          className="mt-0.5 size-4 shrink-0 text-(--hig-color-label-tertiary) rtl:-scale-x-100"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-body-02 text-(--hig-color-label-secondary)">
                        {method.description}
                      </p>
                    </div>
                    <span
                      dir="ltr"
                      className="font-mono text-caption text-(--hig-color-label-tertiary)"
                    >
                      {method.hostname}
                    </span>
                  </a>
                </Card>
              </li>
            ))}
          </ul>
        </div>

        <DonateAddressCard
          heading={dict.donate.cryptoHeading}
          network={dict.donate.cryptoNetwork}
          description={dict.donate.cryptoDescription}
          address={DONATE_TRC20_ADDRESS}
          copyLabel={dict.donate.copyAddress}
          copiedLabel={dict.donate.copiedAddress}
          copyFailedLabel={dict.donate.copyFailed}
          explorerUrl={DONATE_TRC20_EXPLORER_URL}
          explorerLabel={dict.donate.viewOnTronscan}
        />

        <p className="px-1 text-label text-(--hig-color-label-secondary)">
          {dict.donate.disclaimer}
        </p>
      </div>
    </section>
  )
}
