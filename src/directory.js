import { catalog } from './catalog.js'
import stats from './stats.json' with { type: 'json' }

export const snapshotDate = stats.date
export const projects = catalog.map((p, index) => ({ ...p, ...stats.data[p.repo], index }))
export const all = '全部'
export const orders = ['精选推荐', 'Star 最多', '最近更新', '名称 A–Z']

const normalize = (value) =>
  value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s._\-/]/g, '')
const index = projects.map((p) =>
  normalize([p.name, p.repo, p.category, p.summary, p.keywords, p.lang].join(' ')),
)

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

export function results({ tab, category, query, order, favorites }) {
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const list = projects.filter(
    (p) =>
      (tab !== '我的收藏' || favorites.includes(p.repo)) &&
      (category === all || category === p.category) &&
      terms.every((t) => matches(t, index[p.index])),
  )
  if (tab === '热门排行' || order === orders[1]) list.sort((a, b) => b.stars - a.stars)
  else if (order === orders[2]) list.sort((a, b) => b.updated.localeCompare(a.updated))
  else if (order === orders[3]) list.sort((a, b) => a.name.localeCompare(b.name, 'en'))
  return list
}
export function starLabel(n) {
  return n < 1000 ? n.toString() : (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k'
}
