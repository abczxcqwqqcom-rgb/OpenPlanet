import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bookmark, SearchX, ChevronDown } from 'lucide-react'
import { all, orders, projects, results, snapshotDate } from './directory'
import { Header, Hero, Filters } from './Controls'
import { Card, Detail } from './Project'
import './styles.css'

const step = 12
const defaults = { tab: '发现', category: all, query: '', order: orders[0] }
function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    if (typeof fallback === 'boolean' && typeof value === 'boolean') return value
    if (Array.isArray(value) && Array.isArray(fallback))
      return projects.filter((p) => value.includes(p.repo)).map((p) => p.repo)
  } catch {}
  return fallback
}
function usePreference(key, fallback, notify) {
  const [state, set] = useState(() => read(key, fallback))
  useEffect(() => {
    const sync = (e) => {
      if (!e.key || e.key === key) set(read(key, fallback))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [key, fallback])
  return [
    state,
    (value) => {
      set(value)
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        notify('浏览器存储不可用，此次修改仅在本页生效')
      }
    },
  ]
}
const noFavorites = []
function App() {
  const [notice, notify] = useState('')
  const [dark, onTheme] = usePreference('openplanet.theme', false, notify)
  const [favorites, save] = usePreference('openplanet.saved', noFavorites, notify)
  const [selected, open] = useState(null)
  const [filters, setFilters] = useState(defaults)
  const [limit, setLimit] = useState(step)
  const { tab, category, query, order } = filters
  const found = results({ ...filters, favorites })
  const noSaves = tab === '我的收藏' && !favorites.length
  const filtered = !!query.trim() || category !== all

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 2400)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  function change(next) {
    setFilters({ ...filters, ...next })
    setLimit(step)
  }
  function changeTab(tab) {
    change({ ...defaults, tab })
    window.scrollTo({ top: 0 })
  }
  function toggleSave(repo) {
    const has = favorites.includes(repo)
    notify(has ? '已取消收藏' : '已加入我的收藏')
    save(has ? favorites.filter((r) => r !== repo) : [repo, ...favorites])
  }
  function random() {
    const pool = projects.filter((p) => p !== selected)
    open(pool[Math.floor(Math.random() * pool.length)])
  }

  return (
    <>
      <Header {...{ tab, dark, onTheme, changeTab, random }} />
      <main className="wrap">
        <Hero
          tab={tab}
          value={query}
          onChange={(query) => change({ query })}
          count={favorites.length}
        />
        {!noSaves && (
          <Filters
            key={tab}
            category={category}
            order={order}
            ranking={tab === '热门排行'}
            onCategory={(category) => change({ category })}
            onOrder={(order) => change({ order })}
          />
        )}
        {filtered && !noSaves && (
          <div className="result-count" role="status">
            找到 {found.length} 个项目
            <button onClick={() => change({ query: '', category: all })}>清除筛选</button>
          </div>
        )}
        {found.length > 0 ? (
          <div className="grid">
            {found.slice(0, limit).map((p, index) => (
              <Card
                key={p.repo}
                project={p}
                saved={favorites.includes(p.repo)}
                rank={tab === '热门排行' ? index + 1 : null}
                onSave={toggleSave}
                open={open}
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            {noSaves ? <Bookmark /> : <SearchX />}
            <h2>{noSaves ? '还没有收藏项目' : '没有找到相关项目'}</h2>
            <p>
              {noSaves
                ? '点击项目右上角的书签，就能在这里找到它。'
                : '试试其他关键词，或清除当前的分类和搜索条件。'}
            </p>
            <button className="primary" onClick={() => changeTab(noSaves ? '发现' : tab)}>
              {noSaves ? '去发现项目' : '查看全部'}
            </button>
          </div>
        )}
        {limit < found.length && (
          <button className="load-more outline" onClick={() => setLimit(limit + step)}>
            加载更多{' '}
            <span>
              {limit} / {found.length}
            </span>
            <ChevronDown />
          </button>
        )}
      </main>
      <footer className="wrap">
        <span>开源星球 · 收录 {projects.length} 个项目</span>
        <span>GitHub 数据更新于 {snapshotDate}</span>
      </footer>
      {selected && (
        <Detail
          project={selected}
          saved={favorites.includes(selected.repo)}
          onSave={toggleSave}
          random={random}
          close={() => open(null)}
        />
      )}
      <div className="notices" role="status">
        {notice && <span>{notice}</span>}
      </div>
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
