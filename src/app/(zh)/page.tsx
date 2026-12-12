import type { Metadata } from 'next'
import { CtaSection } from '@/components/cta-section'
import { FeaturesZigzag } from '@/components/features-zigzag'
import { HeroSection } from '@/components/hero-section'
import { IntroTabs } from '@/components/intro-tabs'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'home')
}

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      <HeroSection />
      <IntroTabs />
      <FeaturesZigzag />
      <CtaSection />
    </div>
  )
}
