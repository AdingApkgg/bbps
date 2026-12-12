import type { DictOverride } from '@/lib/i18n'
import site from './site.json'
import meta from './meta.json'
import nav from './nav.json'
import hero from './hero.json'
import intro from './intro.json'
import features from './features.json'
import stats from './stats.json'
import cta from './cta.json'
import commands from './commands.json'
import consoleDict from './console.json'
import maps from './maps.json'
import creative from './creative.json'
import comments from './comments.json'
import downloads from './downloads.json'
import donate from './donate.json'
import blog from './blog.json'
import rank from './rank.json'
import footer from './footer.json'
import teams from './teams.json'
import community from './community.json'
import gallery from './gallery.json'
import music from './music.json'

// 繁體以简体为底做增量覆盖：基准键集变更时只需补齐差异，缺的键自动回退。
const zhHant: DictOverride = {
  site,
  meta,
  nav,
  hero,
  intro,
  features,
  stats,
  cta,
  commands,
  console: consoleDict,
  maps,
  creative,
  comments,
  downloads,
  donate,
  blog,
  rank,
  footer,
  teams,
  community,
  gallery,
  music
}

export default zhHant
