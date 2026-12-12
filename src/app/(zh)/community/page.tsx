import type { Metadata } from 'next'
import { CommunitySection } from '@/components/community-section'
import { localizedPageMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedPageMetadata('zh', 'community')

export default function CommunityPage() {
  return (
    <div className="overflow-x-hidden">
      <CommunitySection />
    </div>
  )
}
