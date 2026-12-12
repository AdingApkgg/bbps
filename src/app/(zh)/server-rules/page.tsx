import type { Metadata } from 'next'
import { LegalMdxPage } from '@/components/legal-mdx-page'
import { localizedPageMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedPageMetadata('zh', 'serverRules')

export default function ServerRulesPage() {
  return (
    <div className="overflow-x-hidden">
      <LegalMdxPage locale="zh" legalKey="serverRules" />
    </div>
  )
}
