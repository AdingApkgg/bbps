import type { Metadata } from 'next'
import { GalleryPage } from '@/components/gallery-page'
import { getGalleryImages } from '@/lib/gallery'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'gallery')
}

export default async function GalleryRoute() {
  const images = await getGalleryImages()
  return (
    <div className="overflow-x-hidden">
      <GalleryPage images={images} />
    </div>
  )
}
