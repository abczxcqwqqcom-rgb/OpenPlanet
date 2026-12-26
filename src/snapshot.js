import { catalog } from './catalog.js'
import { beijingDay } from './time.js'
import bundled from './stats.json' with { type: 'json' }

export const statsURL =
  'https://raw.githubusercontent.com/abczxcqwqqcom-rgb/OpenPlanet/main/src/stats.json'
export const embedded = bundled

// Only accept a complete snapshot. All links and project text come from the local catalog.
export function validSnapshot(snapshot) {
  const time = Date.parse(snapshot?.collectedAt)
  if (!Number.isFinite(time) || !snapshot?.data || snapshot.date !== beijingDay(time)) return false
  return catalog.every(({ repo }) => {
    const row = snapshot.data[repo]
    return (
      row &&
      Number.isSafeInteger(row.stars) &&
      row.stars >= 0 &&
      typeof row.lang === 'string' &&
      row.lang.trim().length > 0 &&
      row.lang.length <= 64 &&
      typeof row.color === 'string' &&
      /^#[0-9a-f]{6}$/i.test(row.color) &&
      typeof row.updated === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(row.updated) &&
      Number.isFinite(Date.parse(row.updated)) &&
      new Date(row.updated).toISOString().slice(0, 10) === row.updated &&
      row.updated <= snapshot.date
    )
  })
}

export function latestSnapshot(current, incoming) {
  return Date.parse(incoming?.collectedAt) > Date.parse(current.collectedAt) && validSnapshot(incoming)
    ? incoming
    : current
}
