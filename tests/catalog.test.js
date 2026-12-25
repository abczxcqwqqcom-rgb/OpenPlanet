import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categories } from '../src/catalog.js'
import { projects, all, orders, results, starLabel, snapshotDate } from '../src/directory.js'

const find = (options) =>
  results({ tab: '发现', category: all, order: orders[0], query: '', favorites: [], ...options })
test('完整的项目快照和官方入口', () => {
  assert.equal(new Set(projects.map((p) => p.repo.toLowerCase())).size, projects.length)
  assert.ok(projects.length >= 50)
  for (const p of projects) {
    assert.equal(new URL(p.url).protocol, 'https:')
    assert.ok(p.repo.split('/').length === 2 && p.icon && p.lang && p.summary && p.tip, p.repo)
    assert.ok(p.updated <= snapshotDate && Number.isInteger(p.stars) && p.stars > 0, p.repo)
    assert.ok(categories.includes(p.category))
  }
})
test('按用途、跨空格及中英文搜索', () => {
  for (const [query, expected] of [
    ['手机传文件', 'LocalSend'],
    ['录屏 直播', 'OBS Studio'],
    ['vScOdE', 'VS Code'],
    ['离线地图', 'Organic Maps'],
    ['中文 算法', 'Hello 算法'],
  ]) {
    assert.ok(
      find({ query }).some((p) => p.name === expected),
      query,
    )
  }
  assert.equal(find({ query: '完全不存在的项目名称zzzz' }).length, 0)
})
test('分类、收藏及组合筛选', () => {
  for (const category of categories) {
    const group = find({ category })
    assert.ok(group.length > 0 && group.every((p) => p.category === category))
  }
  const options = { tab: '我的收藏', favorites: ['ollama/ollama', 'localsend/localsend'] }
  assert.equal(find(options).length, 2)
  assert.deepEqual(
    find({ ...options, category: 'AI 工具' }).map((p) => p.name),
    ['Ollama'],
  )
  assert.equal(find({ ...options, category: '开源游戏' }).length, 0)
})
test('排行按 Star 数排序，切换排序不会改变精选顺序', () => {
  const ranking = find({ tab: '热门排行' })
  assert.deepEqual(ranking, find({ order: orders[1] }))
  assert.ok(ranking.every((p, i) => !i || p.stars <= ranking[i - 1].stars))
  const recent = find({ order: orders[2] })
  assert.ok(recent.every((p, i) => !i || p.updated <= recent[i - 1].updated))
  assert.equal(find({})[0].name, 'Ollama')
  assert.equal(starLabel(80400), '80.4k')
})
