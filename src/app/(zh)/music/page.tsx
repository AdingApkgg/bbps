import type { Metadata } from 'next'
import { MusicPage } from '@/components/music-page'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'music')
}

export default function MusicRoute() {
  return (
    <div className="overflow-x-hidden">
      <MusicPage />
    </div>
  )
}
