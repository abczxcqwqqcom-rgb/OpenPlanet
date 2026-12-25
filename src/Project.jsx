import { useEffect, useRef } from 'react'
import {
  AudioLines,
  Blocks,
  BookOpen,
  BookOpenText,
  Bookmark,
  Castle,
  Clapperboard,
  Cpu,
  ExternalLink,
  Flag,
  Network,
  Shuffle,
  Star,
  TrainFront,
  Wrench,
  X,
} from 'lucide-react'
import { starLabel } from './directory'

const files = import.meta.glob('./logos/*.{svg,png}', { eager: true, query: '?url', import: 'default' })
const icons = Object.fromEntries(
  Object.entries(files).map(([key, url]) => [key.split('/').pop().split('.')[0], url]),
)
const drawings = {
  powertoys: [Wrench, '#2676de'],
  hello: [BookOpenText, '#269273'],
  comfy: [Network, '#6665dd'],
  mindustry: [Blocks, '#d38624'],
  whisper: [AudioLines, '#159e80'],
  openttd: [TrainFront, '#c04034'],
  handbrake: [Clapperboard, '#df8217'],
  kart: [Flag, '#2586d5'],
  books: [BookOpen, '#bd5d39'],
  llama: [Cpu, '#8c5dda'],
  unciv: [Castle, '#b58528'],
}

function Logo({ project: { icon } }) {
  if (icons[icon]) return <img className={'logo logo-' + icon} src={icons[icon]} alt="" />
  const [Glyph, color] = drawings[icon] ?? [Blocks, '#7961e7']
  return (
    <span className="logo drawing" style={{ color }}>
      <Glyph size="76%" strokeWidth={1.85} />
    </span>
  )
}

function Save({ project, saved, onSave }) {
  return (
    <button
      type="button"
      className={'save icon ' + (saved ? 'saved' : '')}
      aria-pressed={saved}
      aria-label={(saved ? '取消收藏 ' : '收藏 ') + project.name}
      title={saved ? '取消收藏' : '收藏'}
      onClick={() => onSave(project.repo)}
    >
      <Bookmark fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}

function Info({ p }) {
  return (
    <div className="info">
      <span className="tag">{p.category}</span>
      <span className="lang">
        <i style={{ backgroundColor: p.color }} />
        {p.lang}
      </span>
      <span className="stars" title={p.stars.toLocaleString('zh-CN') + ' Stars'}>
        <Star />
        {starLabel(p.stars)}
      </span>
    </div>
  )
}

export function Card({ project: p, rank, saved, onSave, open }) {
  return (
    <article className="card">
      <div className="card-head">
        <Logo project={p} />
        <div className="identity">
          <h2>
            <button className="project-name" title={p.name} onClick={() => open(p)}>
              {rank && <span className="rank">#{rank}</span>}
              {p.name}
            </button>
          </h2>
          <div className="owner" title={p.repo}>
            {p.repo}
          </div>
        </div>
        <Save project={p} saved={saved} onSave={onSave} />
      </div>
      <p>{p.summary}</p>
      <Info p={p} />
    </article>
  )
}

export function Detail({ project: p, saved, onSave, random, close }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  const github = 'https://github.com/' + p.repo
  const cta = p.url.includes('/releases')
    ? '查看发行版'
    : p.url.startsWith(github)
      ? '查看指南'
      : '访问官网'
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section className="detail">
        <button className="close icon" aria-label="关闭详情" onClick={close}>
          <X />
        </button>
        <div className="card-head">
          <Logo project={p} />
          <div className="identity">
            <h2 id="detail-title">{p.name}</h2>
            <div className="owner">{p.repo}</div>
          </div>
        </div>
        <p>{p.summary}</p>
        <Info p={p} />
        <div className="tip">
          <h3>如何上手</h3>
          <p>{p.tip}</p>
        </div>
        <div className="links">
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            {cta}
            <ExternalLink />
          </a>
          <a href={github} target="_blank" rel="noopener noreferrer">
            GitHub 源码
            <ExternalLink />
          </a>
          <Save project={p} saved={saved} onSave={onSave} />
        </div>
        <div className="detail-foot">
          <span>最近推送 {p.updated}</span>
          <button onClick={random}>
            <Shuffle />
            换一个
          </button>
        </div>
      </section>
    </dialog>
  )
}
