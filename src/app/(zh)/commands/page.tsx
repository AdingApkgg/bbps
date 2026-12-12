import type { Metadata } from 'next'
import { CommandsPage } from '@/components/commands-page'
import { localizedPageMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedPageMetadata('zh', 'commands')

export default function CommandsRoute() {
  return <CommandsPage />
}
