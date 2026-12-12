'use client'

import { NextIntlClientProvider, type AbstractIntlMessages, type IntlError } from 'next-intl'
import { INTL_TIME_ZONE, type Locale } from '@/lib/i18n'
// 只取类型：从 @/i18n/request 取任何值都会把 11 语字典整个拖进客户端包
import type { Messages } from '@/i18n/request'

/**
 * 消息出错时的处理：预渲染（构建期）直接抛，浏览器里只 console.error。
 *
 * next-intl 默认只 console.error，然后把键路径渲染到页面上；静态导出下所有客户端组件
 * 都会在构建期渲染一遍，缺消息、占位符没传这类问题在构建期就是线上必现，所以让它失败。
 */
function onError(error: IntlError): void {
  if (typeof window === 'undefined') throw error
  console.error(error)
}

/**
 * 把服务端取到的当前语种 messages 下发给客户端组件。
 *
 * 不直接在服务端组件里渲染 `NextIntlClientProvider`：那条路径会把服务端配置的
 * `now`（构建时刻）也烘进 HTML。这里只传 locale、messages 和固定的 UTC 时区，
 * 给访客看的时间仍按访客本地时区格式化（见 `formatServerTime`）。
 */
export function IntlBridge({
  locale,
  messages,
  children
}: {
  locale: Locale
  messages: Messages
  children: React.ReactNode
}) {
  return (
    <NextIntlClientProvider
      locale={locale}
      // AbstractIntlMessages 的类型不含对象数组（intro.tabs 这类节点），运行时没问题，类型上转一道 unknown
      messages={messages as unknown as AbstractIntlMessages}
      timeZone={INTL_TIME_ZONE}
      onError={onError}
    >
      {children}
    </NextIntlClientProvider>
  )
}
