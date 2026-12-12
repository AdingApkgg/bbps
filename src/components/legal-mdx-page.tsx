import { getTranslations } from 'next-intl/server'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import Link from 'next/link'
import { compileMDX } from 'next-mdx-remote/rsc'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb'
import { type Locale, localizeHref } from '@/lib/i18n'

const LEGAL_DIR = join(process.cwd(), 'src/content/legal')

const LEGAL_KEY_TO_FILE: Record<'privacy' | 'serverRules', string> = {
  privacy: 'privacy',
  serverRules: 'server-rules'
}

interface Frontmatter {
  title: string
  lastUpdated: string
}

interface LegalMdxPageProps {
  locale: Locale
  legalKey: 'privacy' | 'serverRules'
}

const mdxComponents = {
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 className="text-headline-md font-normal" {...props} />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="mt-10 text-title-lg font-medium" {...props} />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mt-3 leading-relaxed text-(--hig-color-label-secondary)" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mt-3 list-disc space-y-1 ps-6 text-(--hig-color-label-secondary)" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => <li className="leading-relaxed" {...props} />,
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      className="text-(--hig-color-link) underline underline-offset-4 hover:text-(--hig-color-link-hover) transition-colors duration-fast-01"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  )
}

async function readLegalMdx(
  fileBase: string,
  locale: Locale
): Promise<{ source: string; isFallback: boolean }> {
  const exactPath = join(LEGAL_DIR, `${fileBase}-${locale}.mdx`)
  try {
    return { source: await readFile(exactPath, 'utf-8'), isFallback: false }
  } catch {
    const fallbackPath = join(LEGAL_DIR, `${fileBase}-en.mdx`)
    return { source: await readFile(fallbackPath, 'utf-8'), isFallback: locale !== 'en' }
  }
}

export async function LegalMdxPage({ locale, legalKey }: LegalMdxPageProps) {
  const t = await getTranslations({ locale: locale })
  const fileBase = LEGAL_KEY_TO_FILE[legalKey]
  const { source, isFallback } = await readLegalMdx(fileBase, locale)

  const { content, frontmatter } = await compileMDX<Frontmatter>({
    source,
    options: { parseFrontmatter: true },
    components: mdxComponents
  })

  const pageTitle = isFallback
    ? legalKey === 'privacy'
      ? t('meta.privacyPolicy.title')
      : t('meta.serverRules.title')
    : frontmatter.title

  return (
    <div className="container-page max-w-3xl py-16 md:py-24">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={localizeHref('/', locale)}>{t('site.breadcrumbHome')}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <h1 className="mt-8 text-headline-md font-normal">{pageTitle}</h1>

      {isFallback && t('site.legalFallbackNotice') ? (
        <p
          role="note"
          className="mt-6 rounded-sm bg-(--hig-color-fill-secondary) px-4 py-3 text-body-02 text-(--hig-color-label-secondary)"
        >
          {t('site.legalFallbackNotice')}
        </p>
      ) : null}

      {/* 缺译回退到英文正文时显式声明 lang="en" dir="ltr"，防止 RTL 页面下英文倒排 */}
      <div
        className="mt-10"
        lang={isFallback ? 'en' : undefined}
        dir={isFallback ? 'ltr' : undefined}
      >
        {content}
      </div>

      <p className="mt-10 text-body-02 text-(--hig-color-label-secondary)">
        {t('site.legalLastUpdated')}
        <span dir="ltr">{frontmatter.lastUpdated}</span>
      </p>
    </div>
  )
}
