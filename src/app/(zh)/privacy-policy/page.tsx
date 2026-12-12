import type { Metadata } from 'next'
import { LegalMdxPage } from '@/components/legal-mdx-page'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'privacyPolicy')
}

export default function PrivacyPolicyPage() {
  return (
    <div className="overflow-x-hidden">
      <LegalMdxPage locale="zh" legalKey="privacy" />
    </div>
  )
}
