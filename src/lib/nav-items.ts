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
import { type Dict, type Locale, localizeHref } from '@/lib/i18n'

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
export function getNavItems(locale: Locale, dict: Dict): NavItem[] {
  return [
    { href: localizeHref('/downloads', locale), label: dict.nav.downloads, icon: Download },
    { href: localizeHref('/commands', locale), label: dict.nav.commands, icon: Terminal },
    { href: localizeHref('/stats', locale), label: dict.nav.stats, icon: BarChart3 },
    { href: localizeHref('/rank', locale), label: dict.nav.rank, icon: Trophy },
    { href: localizeHref('/maps', locale), label: dict.nav.maps, icon: Map },
    { href: localizeHref('/blog', locale), label: dict.nav.blog, icon: Newspaper },
    { href: localizeHref('/teams', locale), label: dict.nav.team, icon: Shield },
    { href: localizeHref('/community', locale), label: dict.nav.community, icon: Users },
    { href: localizeHref('/gallery', locale), label: dict.nav.gallery, icon: Images },
    { href: localizeHref('/music', locale), label: dict.nav.music, icon: Music },
    { href: localizeHref('/comments', locale), label: dict.nav.comments, icon: MessageSquare }
  ]
}

/* 捐赠单独走顶栏图标入口（只留爱心，用 error 色吸引目光），
 * 所以不进 getNavItems —— 否则侧栏、抽屉、枢轴导航、底部标签栏各来一份。 */
export function getDonateItem(locale: Locale, dict: Dict): NavItem {
  return { href: localizeHref('/donate', locale), label: dict.nav.donate, icon: Heart }
}

/* 地图编辑器已并入「自制地图」页，不再单列外链 */
export function getExternalItems(dict: Dict): NavItem[] {
  return [
    {
      href: 'https://drive.saop.cc/%E7%99%BD%E9%B9%85%E7%BD%91%E7%9B%98',
      label: dict.nav.drive,
      icon: HardDrive
    }
  ]
}
