import { catalog, categories } from './catalog.js'
import { embedded } from './snapshot.js'
import { beijingDay, dayMs } from './time.js'

export const all = '全部'
export const orders = ['精选推荐', 'Star 最多', '最近更新', '名称 A–Z']
export const sections = { '': '发现', today: '今日推荐', ranking: '热门排行', saved: '我的收藏' }

const normalize = (value) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s._\-/]/g, '')

export function buildProjects(snapshot) {
  return catalog.map((p) => {
    const { stars, lang, color, updated } = snapshot.data[p.repo]
    const search = normalize([p.name, p.repo, p.category, p.summary, p.keywords, lang].join(' '))
    return { ...p, stars, lang, color, updated, search }
  })
}

export const projects = buildProjects(embedded)

function matches(term, text) {
  if (text.includes(term)) return true
  // Allow practical compound queries like “手机传文件” or “安卓离线地图”.
  if (!/^[\u4e00-\u9fff]{4,}$/.test(term)) return false
  let pos = 0
  for (const char of term) {
    pos = text.indexOf(char, pos)
    if (pos < 0) return false
    pos++
  }
  return true
}

const byStars = (a, b) => b.stars - a.stars

// Pick one of the seven highest-starred active projects per category.
// Keep the shortlist fixed while the reader searches or filters these picks.
export function dailyPicks(items, day) {
  const dayNumber = Date.parse(day) / dayMs
  const cutoff = new Date((dayNumber - 90) * dayMs).toISOString().slice(0, 10)
  return categories
    .map((category, i) => {
      const group = items.filter((p) => p.category === category).sort(byStars)
      if (!group.length) return null
      const active = group.filter((p) => p.updated >= cutoff)
      const pool = (active.length ? active : group).slice(0, 7)
      return pool[(dayNumber + i) % pool.length]
    })
    .filter(Boolean)
    .sort(byStars)
}

export function results(
  { tab, category, query, order, favorites },
  items = projects,
  day = beijingDay(),
) {
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const source = tab === '今日推荐' ? dailyPicks(items, day) : items
  const list = source.filter(
    (p) =>
      (tab !== '我的收藏' || favorites.includes(p.repo)) &&
      (category === all || category === p.category) &&
      terms.every((t) => matches(t, p.search)),
  )
  if (tab === '热门排行' || order === orders[1]) list.sort(byStars)
  else if (order === orders[2]) list.sort((a, b) => b.updated.localeCompare(a.updated))
  else if (order === orders[3]) list.sort((a, b) => a.name.localeCompare(b.name, 'en'))
  return list
}
export function starLabel(n) {
  return n < 1000 ? n.toString() : (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k'
}
