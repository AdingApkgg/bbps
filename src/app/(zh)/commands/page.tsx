import type { Metadata } from 'next'
import { CommandsPage } from '@/components/commands-page'
import { localizedPageMetadata } from '@/lib/seo'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('zh', 'commands')
}

export default function CommandsRoute() {
  return <CommandsPage />
}
