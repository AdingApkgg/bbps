import type { Metadata } from 'next'
import { CustomBasesPage } from '@/components/custom-bases-page'
import { localizedPageMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedPageMetadata('zh', 'maps')

export default function MapsPage() {
  return (
    <div className="overflow-x-hidden">
      <CustomBasesPage />
    </div>
  )
}
