'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface DonateQrCardProps {
  heading: string
  description: string
  wechatLabel: string
  alipayLabel: string
  wechatAlt: string
  alipayAlt: string
}

/**
 * 微信 / 支付宝收款码切换卡。
 *
 * 二维码必须落在纯白底上且用 unoptimized 保持无损像素，
 * 避免暗色模式或有损缩放导致扫码失败。
 */
export function DonateQrCard({
  heading,
  description,
  wechatLabel,
  alipayLabel,
  wechatAlt,
  alipayAlt
}: DonateQrCardProps) {
  const [selected, setSelected] = useState<'wechat' | 'alipay'>('wechat')
  const isWechat = selected === 'wechat'
  const imageSrc = isWechat ? '/img/wechatpay.webp' : '/img/alipay.webp'
  const imageAlt = isWechat ? wechatAlt : alipayAlt
  const caption = isWechat ? wechatLabel : alipayLabel

  return (
    <Card aria-label={heading}>
      <CardHeader className="flex-col items-start gap-1">
        <CardTitle>{heading}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs
          value={selected}
          onValueChange={(value) => {
            if (value === 'wechat' || value === 'alipay') setSelected(value)
          }}
        >
          <TabsList aria-label={heading}>
            <TabsTrigger value="wechat">{wechatLabel}</TabsTrigger>
            <TabsTrigger value="alipay">{alipayLabel}</TabsTrigger>
          </TabsList>
        </Tabs>

        <figure className="mx-auto w-full max-w-64">
          <div className="rounded-lg bg-white p-3">
            <Image
              src={imageSrc}
              alt={imageAlt}
              width={isWechat ? 400 : 600}
              height={isWechat ? 400 : 600}
              decoding="async"
              unoptimized
              className="h-auto w-full rounded-sm"
            />
          </div>
          <figcaption className="mt-2 text-center text-label text-(--hig-color-label-secondary)">
            {caption}
          </figcaption>
        </figure>
      </CardContent>
    </Card>
  )
}
