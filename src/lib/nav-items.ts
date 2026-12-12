import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Download,
  HardDrive,
  Heart,
  Images,
  Map,
  MessageSquare,
  Music,
  Newspaper,
  Shield,
  Terminal,
  Trophy,
  Users
} from 'lucide-react'
import { type Locale, localizeHref } from '@/lib/i18n'
import type { Messages } from '@/i18n/request'

type NavKey = `nav.${keyof Messages['nav'] & string}`
/** 调用方传根翻译器（useTranslations()），这里统一用 nav.* 绝对路径取标签 */
export type NavTranslator = (key: NavKey) => string

export type NavItem = { href: string; label: string; icon: LucideIcon }

/*
 * 页面段名 —— 导航、sitemap 共用这一份，别再手抄第二遍路由清单。
 * 加页面时改这里：导航、底栏、枢轴、抽屉、sitemap 会一起跟上。
 */
export const NAV_SEGMENTS = [
  'downloads',
  'commands',
  'stats',
  'rank',
  'maps',
  'blog',
  'teams',
  'community',
  'gallery',
  'music',
  'comments'
] as const

/* 导航数据集中在这里：顶栏、桌面侧栏与窄屏抽屉共用一份 */
export function getNavItems(locale: Locale, t: NavTranslator): NavItem[] {
  return [
    { href: localizeHref('/downloads', locale), label: t('nav.downloads'), icon: Download },
    { href: localizeHref('/commands', locale), label: t('nav.commands'), icon: Terminal },
    { href: localizeHref('/stats', locale), label: t('nav.stats'), icon: BarChart3 },
    { href: localizeHref('/rank', locale), label: t('nav.rank'), icon: Trophy },
    { href: localizeHref('/maps', locale), label: t('nav.maps'), icon: Map },
    { href: localizeHref('/blog', locale), label: t('nav.blog'), icon: Newspaper },
    { href: localizeHref('/teams', locale), label: t('nav.team'), icon: Shield },
    { href: localizeHref('/community', locale), label: t('nav.community'), icon: Users },
    { href: localizeHref('/gallery', locale), label: t('nav.gallery'), icon: Images },
    { href: localizeHref('/music', locale), label: t('nav.music'), icon: Music },
    { href: localizeHref('/comments', locale), label: t('nav.comments'), icon: MessageSquare }
  ]
}

/* 捐赠单独走顶栏图标入口（只留爱心，用 error 色吸引目光），
 * 所以不进 getNavItems —— 否则侧栏、抽屉、枢轴导航、底部标签栏各来一份。 */
export function getDonateItem(locale: Locale, t: NavTranslator): NavItem {
  return { href: localizeHref('/donate', locale), label: t('nav.donate'), icon: Heart }
}

/* 地图编辑器已并入「自制地图」页，不再单列外链 */
export function getExternalItems(t: NavTranslator): NavItem[] {
  return [
    {
      href: 'https://drive.saop.cc/%E7%99%BD%E9%B9%85%E7%BD%91%E7%9B%98',
      label: t('nav.drive'),
      icon: HardDrive
    }
  ]
}
