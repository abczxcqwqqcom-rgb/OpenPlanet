import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'
import { catalog } from '../src/catalog.js'
import { beijingDay } from '../src/time.js'

async function fetchBatch(batch) {
  const fields = batch.map(({ repo }, idx) => {
    const [owner, name] = repo.split('/')
    return `r${idx}: repository(owner:${JSON.stringify(owner)},name:${JSON.stringify(name)}) {
      nameWithOwner stargazerCount primaryLanguage{name color} pushedAt isArchived isDisabled
    }`
  })
  for (let attempt = 1; ; attempt++) {
    try {
      const output = execFileSync('gh', ['api', 'graphql', '-f', `query={${fields.join(' ')}}`], {
        encoding: 'utf8',
      })
      const json = JSON.parse(output)
      if (json.errors?.length) throw Error(json.errors[0].message)
      return json.data
    } catch (error) {
      if (attempt === 3) throw error
      await wait(2000 * attempt)
    }
  }
}

const data = {}
for (let i = 0; i < catalog.length; i += 10) {
  const batch = catalog.slice(i, i + 10)
  const rows = await fetchBatch(batch)
  for (const [idx, { repo }] of batch.entries()) {
    const r = rows['r' + idx]
    if (!r || r.isArchived || r.isDisabled || repo.toLowerCase() !== r.nameWithOwner.toLowerCase())
      throw Error('Review repository ' + repo)
    data[repo] = {
      stars: r.stargazerCount,
      lang: r.primaryLanguage?.name || '其他',
      color: r.primaryLanguage?.color || '#95999f',
      updated: beijingDay(Date.parse(r.pushedAt)),
    }
  }
  console.log(`已获取 ${i + batch.length} / ${catalog.length} 个项目`)
}
const now = Date.now()
const snapshot = { date: beijingDay(now), collectedAt: new Date(now).toISOString(), data }
await writeFile(new URL('../src/stats.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n')
