'use client'

import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface DonateAddressCardProps {
  heading: string
  network: string
  description: string
  address: string
  copyLabel: string
  copiedLabel: string
  copyFailedLabel: string
  explorerUrl: string
  explorerLabel: string
}

/**
 * 加密货币钱包地址卡（TRC20）。
 *
 * 地址与区块浏览器链接显式标 dir="ltr"，防止 RTL 页面中字符序反转。
 * Clipboard API 受限时回退到临时 textarea + execCommand，均失败时提示手动复制。
 */
export function DonateAddressCard({
  heading,
  network,
  description,
  address,
  copyLabel,
  copiedLabel,
  copyFailedLabel,
  explorerUrl,
  explorerLabel
}: DonateAddressCardProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current)
    }
  }, [])

  const handleCopy = useCallback(async () => {
    let ok = false
    try {
      if (!navigator.clipboard) {
        throw new Error('clipboard unavailable')
      }
      await navigator.clipboard.writeText(address)
      ok = true
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = address
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      textarea.remove()
    }

    setStatus(ok ? 'copied' : 'failed')
    if (resetTimer.current) clearTimeout(resetTimer.current)
    resetTimer.current = setTimeout(() => setStatus('idle'), 2500)
  }, [address])

  return (
    <Card>
      <CardHeader className="flex-col items-start gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{heading}</CardTitle>
          <span
            dir="ltr"
            className="rounded-pill bg-(--hig-color-fill-secondary) px-2 py-0.5 font-mono text-caption text-(--hig-color-label-secondary)"
          >
            {network}
          </span>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <code
            dir="ltr"
            className="min-w-0 flex-1 break-all rounded-sm bg-(--hig-color-fill-secondary) px-3 py-2 font-mono text-label text-(--hig-color-label)"
          >
            {address}
          </code>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopy}
            aria-live="polite"
            className="shrink-0"
          >
            {status === 'copied' ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {status === 'copied' ? copiedLabel : copyLabel}
          </Button>
        </div>

        {status === 'failed' ? (
          <p role="alert" className="text-caption text-(--hig-color-error)">
            {copyFailedLabel}
          </p>
        ) : null}

        <a
          href={explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-label text-(--hig-color-link) transition-colors duration-fast-01 hover:text-(--hig-color-link-hover) hover:underline"
        >
          <span>{explorerLabel}</span>
          <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
        </a>
      </CardContent>
    </Card>
  )
}
