import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'
import { INTL_TIME_ZONE, isLocale, type Locale } from '@/lib/i18n'
import ar from '@/locales/ar'
import en from '@/locales/en'
import es from '@/locales/es'
import id from '@/locales/id'
import ko from '@/locales/ko'
import pt from '@/locales/pt'
import ru from '@/locales/ru'
import tr from '@/locales/tr'
import vi from '@/locales/vi'
import zh from '@/locales/zh'
import zhHant from '@/locales/zh-hant'

/** zh 是键结构的唯一真值；其余语种在 src/locales/<code>/index.ts 里按它做编译期对齐 */
export type Messages = typeof zh

const messages: Record<Locale, Messages> = {
  zh,
  en,
  'zh-hant': zhHant,
  ko,
  ru,
  id,
  tr,
  pt,
  vi,
  es,
  ar
}

/*
 * 静态导出没有中间件，请求头里拿不到 locale：各 layout / page 把语言显式传给
 * getTranslations({ locale })。这里一次只把**当前语种**的 messages 交给 provider，
 * 客户端因此不必打包全部 11 语。
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale
  if (!isLocale(locale)) {
    notFound()
  }
  return {
    locale,
    messages: messages[locale],
    timeZone: INTL_TIME_ZONE,
    onError(error) {
      // 静态导出下所有页面都在构建期渲染，这里出的任何错线上必现（缺消息、占位符没传、
      // ICU 语法错），next-intl 默认只 console.error 然后把键路径渲染到页面上。
      // 直接抛出去让构建失败，比静默上线强。
      throw error
    }
  }
})
