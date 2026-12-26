import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categories } from '../src/catalog.js'
import {
  projects,
  all,
  orders,
  results,
  starLabel,
  buildProjects,
  dailyPicks,
} from '../src/directory.js'

import { embedded, latestSnapshot, validSnapshot } from '../src/snapshot.js'
import { beijingDay, dayMs } from '../src/time.js'

const snapshotDate = embedded.date
const find = (options) =>
  results({ tab: '发现', category: all, order: orders[0], query: '', favorites: [], ...options })
test('完整的项目快照和官方入口', () => {
  assert.equal(new Set(projects.map((p) => p.repo.toLowerCase())).size, projects.length)
  assert.equal(categories.length, 10)
  assert.ok(projects.length >= 200)
  assert.ok(validSnapshot(embedded))
  assert.equal(Object.keys(embedded.data).length, projects.length)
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
    ['图片转文字', 'PaddleOCR'],
    ['PDF 合并', 'PDFsam Basic'],
    ['网页 自动化测试', 'Playwright'],
    ['番茄钟', 'Super Productivity'],
    ['过山车', 'OpenRCT2'],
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
    assert.ok(group.length >= 20 && group.every((p) => p.category === category))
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

test('北京时间过零点切换日期，推荐轮换覆盖十个分类，筛选不改变入选项目', () => {
  assert.equal(beijingDay(Date.parse('2026-12-31T15:59:59.999Z')), '2026-12-31')
  assert.equal(beijingDay(Date.parse('2026-12-31T16:00:00Z')), '2027-01-01')
  const date = Date.parse(snapshotDate)
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(date + i * dayMs).toISOString().slice(0, 10),
  )
  const days = week.map((day) => dailyPicks(projects, day))
  assert.deepEqual(dailyPicks(projects, week[0]), days[0])
  for (const list of days) {
    assert.equal(list.length, categories.length)
    assert.equal(new Set(list.map((p) => p.category)).size, categories.length)
  }
  const filters = { tab: '今日推荐', order: orders[0], query: '', favorites: [] }
  for (const category of categories) {
    const [pick] = days[0].filter((p) => p.category === category)
    assert.deepEqual(results({ ...filters, category }, projects, week[0]), [pick])
    assert.ok(results({ ...filters, category, query: pick.name }, projects, week[0]).includes(pick))
  }
})

test('每类优先从 90 天内有推送、Star 最多的 7 个项目中轮换，无近期推送时仍有推荐', () => {
  const items = Array.from({ length: 10 }, (_, i) => ({
    category: categories[0],
    stars: 10 - i,
    updated: i === 0 ? '2025-01-01' : '2026-06-01',
  }))
  const selected = new Set(
    Array.from({ length: 7 }, (_, i) => dailyPicks(items, '2026-06-0' + (i + 1))[0].stars),
  )
  assert.deepEqual(selected, new Set([3, 4, 5, 6, 7, 8, 9]))
  assert.equal(dailyPicks(items, '2027-01-01').length, 1)
})

test('只接收更新且完整的数据，重新计算搜索和排行，并保留本地目录的外部链接', () => {
  const fresh = structuredClone(embedded)
  fresh.collectedAt = new Date(Date.parse(embedded.collectedAt) + dayMs).toISOString()
  fresh.date = beijingDay(Date.parse(fresh.collectedAt))
  const project = projects.at(-1)
  Object.assign(fresh.data[project.repo], {
    stars: 99999999,
    lang: 'ExampleLanguage',
    url: 'https://example.org/',
  })
  assert.equal(latestSnapshot(embedded, fresh), fresh)
  assert.equal(latestSnapshot(fresh, embedded), fresh)
  const updated = buildProjects(fresh)
  const options = { tab: '热门排行', order: orders[0], query: '', category: all, favorites: [] }
  assert.equal(results(options, updated)[0].repo, project.repo)
  assert.equal(results({ ...options, query: 'ExampleLanguage' }, updated)[0].url, project.url)
  for (const patch of [
    { stars: -2 },
    { updated: '2024-02-31' },
    { updated: 'bad' },
    { lang: '' },
    { color: '#xyz' },
    { stars: '3' },
  ]) {
    const invalid = structuredClone(fresh)
    Object.assign(invalid.data[project.repo], patch)
    assert.equal(latestSnapshot(embedded, invalid), embedded)
  }
  delete fresh.data[project.repo]
  assert.equal(latestSnapshot(embedded, fresh), embedded)
  assert.equal(latestSnapshot(embedded, null), embedded)
})
