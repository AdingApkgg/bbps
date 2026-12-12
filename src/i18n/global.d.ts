import type { Locale } from '@/lib/i18n'
import type { Messages } from '@/i18n/request'

declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale
    Messages: Messages
  }
}
