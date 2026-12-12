import type { Metadata } from 'next'
import { DownloadsSection } from '@/components/downloads-section'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'downloads')
}

export default function DownloadsPage() {
  return (
    <div className="overflow-x-hidden">
      <DownloadsSection />
    </div>
  )
}
