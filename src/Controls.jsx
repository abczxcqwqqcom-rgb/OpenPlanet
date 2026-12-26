import { useEffect, useRef, useState } from 'react'
import { ArrowDownWideNarrow, Check, ChevronDown, Dice5, Moon, Search, Sun, X } from 'lucide-react'
import { categories } from './catalog'
import { all, orders, sections } from './directory'
import astronaut from './art/astronaut.webp'
import planet from './art/planet.webp'

const tabs = Object.values(sections)

function Brand() {
  return (
    <svg viewBox="0 0 65 44" aria-hidden="true">
      <g transform="rotate(-26 32.5 22)">
        <ellipse
          cx="32.5"
          cy="22"
          rx="32"
          ry="6.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.4"
        />
        <circle cx="32.5" cy="22" r="18.8" fill="currentColor" />
        <path d="M12.6 27.1Q32.5 30.5 52.4 27.1" fill="none" stroke="var(--bg)" strokeWidth="2.8" />
      </g>
    </svg>
  )
}
export function Header({ tab, changeTab, dark, onTheme, random }) {
  return (
    <header>
      <div className="wrap head-inner">
        <button className="brand" onClick={() => changeTab('发现')}>
          <Brand />
          开源星球
        </button>
        <nav aria-label="项目导航">
          {tabs.map((name) => (
            <button
              key={name}
              aria-current={tab === name ? 'page' : undefined}
              onClick={() => changeTab(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="utilities">
          <button className="dice outline" onClick={random} aria-label="随机探索">
            <Dice5 strokeWidth={1.8} />
            <span>随机探索</span>
          </button>
          <span className="divider" />
          <button
            className="icon theme"
            onClick={() => onTheme(!dark)}
            aria-label={dark ? '切换浅色模式' : '切换深色模式'}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </header>
  )
}

export function Hero({ tab, value, onChange, count, day, total, snapshotDate }) {
  const input = useRef(null)
  useEffect(() => {
    function slash(e) {
      if (
        e.key !== '/' ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector('dialog[open]') ||
        document.activeElement === input.current
      )
        return
      e.preventDefault()
      input.current.focus()
      input.current.select()
    }
    document.addEventListener('keydown', slash)
    return () => document.removeEventListener('keydown', slash)
  }, [])
  const discover = tab === '发现'
  const [, month, date] = day.split('-')
  const subtitles = {
    发现: `精选 ${total} 个 GitHub 开源项目，用中文带你轻松上手。`,
    今日推荐: `${Number(month)} 月 ${Number(date)} 日 · 每类精选 1 个近期活跃的热门项目`,
    热门排行: `按 GitHub Star 总数排序 · 数据截至 ${snapshotDate}`,
    我的收藏: `已收藏 ${count} 个项目 · 仅保存在当前浏览器中`,
  }
  return (
    <section className={'hero ' + (discover ? 'discover' : 'inner')}>
      {discover && (
        <>
          <img className="astronaut" src={astronaut} alt="" fetchPriority="high" />
          <img className="planet" src={planet} alt="" fetchPriority="high" />
        </>
      )}
      <h1>
        {discover ? (
          <>
            发现好用的
            <span>
              开源项目
              <svg viewBox="0 0 260 20" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M5 15 Q71 4 125 6 C160 7 119 17 155 14 Q206 8 255 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </>
        ) : (
          tab
        )}
      </h1>
      <p>{subtitles[tab]}</p>
      <div className="search" role="search">
        <Search />
        <input
          type="text"
          value={value}
          ref={input}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape') {
              if (value) onChange('')
              else e.target.blur()
            }
            if (e.key === 'Enter') e.target.blur()
          }}
          placeholder="搜索项目、关键词或功能..."
          aria-label="搜索项目、关键词或功能"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {value ? (
          <button
            aria-label="清空搜索"
            className="icon"
            onClick={() => {
              onChange('')
              input.current.focus()
            }}
          >
            <X />
          </button>
        ) : (
          <kbd aria-label="按斜杠键搜索">/</kbd>
        )}
      </div>
    </section>
  )
}

function Select({ label, items, active, onChoose, sort = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const trigger = useRef(null)
  useEffect(() => {
    if (!open) return
    const outside = (e) => {
      if (!ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  return (
    <div
      ref={ref}
      className={'select ' + (sort ? 'sort' : 'more')}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          trigger.current.focus()
        }
      }}
    >
      <button
        className={sort ? 'outline' : 'category'}
        aria-pressed={!sort && items.includes(active)}
        ref={trigger}
        aria-expanded={open}
        aria-label={(sort ? '排序方式' : '更多分类') + '，' + label}
        onClick={() => setOpen(!open)}
      >
        {sort && <ArrowDownWideNarrow />}
        {label}
        <ChevronDown className="chevron" />
      </button>
      {open && (
        <div className="choices">
          {items.map((item) => (
            <button
              key={item}
              aria-pressed={item === active}
              onClick={() => {
                onChoose(item)
                setOpen(false)
                trigger.current.focus()
              }}
            >
              {item}
              {active === item && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
function visibleCount() {
  return window.innerWidth < 580
    ? 1
    : window.innerWidth < 760
      ? 2
      : window.innerWidth < 960
        ? 4
        : window.innerWidth < 1120
          ? 5
          : 7
}
export function Filters({ category, order, onCategory, onOrder, fixedOrder }) {
  const [count, setCount] = useState(visibleCount)
  useEffect(() => {
    function resize() {
      setCount(visibleCount())
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  const shown = [all, ...categories.slice(0, count)]
  const more = categories.slice(count)
  return (
    <div className="filters">
      <div className="categories" role="group" aria-label="项目分类">
        {shown.map((name) => (
          <button
            className="category"
            key={name}
            aria-pressed={name === category}
            onClick={() => onCategory(name)}
          >
            {name}
          </button>
        ))}
        <Select
          key={count}
          items={more}
          label={more.includes(category) ? category : '更多'}
          active={category}
          onChoose={onCategory}
        />
      </div>
      {!fixedOrder && <Select sort items={orders} label={order} active={order} onChoose={onOrder} />}
    </div>
  )
}
