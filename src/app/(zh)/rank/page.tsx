import type { Metadata } from 'next'
import { RankSection } from '@/components/rank-section'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'rank')
}

export default function RankPage() {
  return (
    <div className="overflow-x-hidden">
      <RankSection />
    </div>
  )
}
