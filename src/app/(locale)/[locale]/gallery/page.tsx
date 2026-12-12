import type { Metadata } from 'next'
import { GalleryPage } from '@/components/gallery-page'
import { getGalleryImages } from '@/lib/gallery'
import { generatePrefixedLocaleParams, resolveRouteLocale } from '@/lib/route-locale'
import { localizedPageMetadata } from '@/lib/seo'

export const generateStaticParams = generatePrefixedLocaleParams

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return localizedPageMetadata(await resolveRouteLocale(params), 'gallery')
}

export default async function GalleryRoute({ params }: { params: Promise<{ locale: string }> }) {
  await resolveRouteLocale(params)
  const images = await getGalleryImages()
  return (
    <div className="overflow-x-hidden">
      <GalleryPage images={images} />
    </div>
  )
}
