import { useEffect, useMemo, useState } from 'react'
import { buildProjects, projects } from './directory'
import { embedded, latestSnapshot, statsURL } from './snapshot'
import { beijingDay } from './time'

const cacheKey = 'openplanet.stats'

function initialSnapshot() {
  try {
    return latestSnapshot(embedded, JSON.parse(localStorage.getItem(cacheKey)))
  } catch {
    return embedded
  }
}

export function useDirectory() {
  const [snapshot, setSnapshot] = useState(initialSnapshot)
  const [day, setDay] = useState(beijingDay)
  const items = useMemo(() => (snapshot === embedded ? projects : buildProjects(snapshot)), [snapshot])

  useEffect(() => {
    if (snapshot === embedded) return
    try {
      localStorage.setItem(cacheKey, JSON.stringify(snapshot))
    } catch {
      // Local storage may be disabled. The downloaded data still works in this tab.
    }
  }, [snapshot])

  useEffect(() => {
    const controller = new AbortController()
    let nextCheck = 0
    async function check() {
      if (document.hidden) return
      setDay(beijingDay())
      if (location.protocol === 'file:' || Date.now() < nextCheck) return
      nextCheck = Date.now() + 3_600_000
      try {
        const response = await fetch(statsURL, { credentials: 'omit', signal: controller.signal })
        if (!response.ok) return
        const fresh = await response.json()
        setSnapshot((current) => latestSnapshot(current, fresh))
      } catch {
        // Leave the last known collection date and data intact when GitHub is unreachable.
      }
    }
    check()
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return { items, day, snapshotDate: snapshot.date }
}
