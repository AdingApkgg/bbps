import type { Metadata } from 'next'
import { TeamsPage } from '@/components/teams-page'
import { localizedPageMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedPageMetadata('zh', 'teams')

export default function TeamsRoute() {
  return (
    <div className="overflow-x-hidden">
      <TeamsPage />
    </div>
  )
}
