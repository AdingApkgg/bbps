import type { Metadata } from 'next'
import { DonateView } from '@/components/donate-view'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'donate')
}

export default function DonatePage() {
  return (
    <div className="overflow-x-hidden">
      <DonateView locale="zh" />
    </div>
  )
}
