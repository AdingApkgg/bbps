import type { Metadata } from 'next'
import { TeamsPage } from '@/components/teams-page'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'teams')
}

export default function TeamsRoute() {
  return (
    <div className="overflow-x-hidden">
      <TeamsPage />
    </div>
  )
}
