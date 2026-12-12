import donateData from '@/content/donate.json'
import type { Locale } from '@/lib/i18n'

export const DONATE_TRC20_ADDRESS = 'TGXpGgXBrFGjQLX8WuS3QAswCGzFyrnp1r'
export const DONATE_TRC20_EXPLORER_URL = `https://tronscan.org/#/address/${DONATE_TRC20_ADDRESS}`

export interface DonateMethod {
  id: string
  url: string
  name: string
  description: string
  hostname: string
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function getDonateMethods(locale: Locale): DonateMethod[] {
  return donateData.methods.map((item) => {
    const names = item.name as Record<string, string>
    const descriptions = item.description as Record<string, string>
    return {
      id: item.id,
      url: item.url,
      name: names[locale] ?? names.en ?? item.id,
      description: descriptions[locale] ?? descriptions.en ?? '',
      hostname: hostnameOf(item.url)
    }
  })
}
