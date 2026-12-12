import type { Metadata } from 'next'
import { ServerStats } from '@/components/server-stats'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'stats')
}

export default function StatsPage() {
  return (
    <div className="overflow-x-hidden">
      <ServerStats />
    </div>
  )
}
