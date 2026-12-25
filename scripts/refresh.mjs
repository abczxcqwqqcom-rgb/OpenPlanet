import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { catalog } from '../src/catalog.js'

const data = {}
for (let i = 0; i < catalog.length; i += 10) {
  const batch = catalog.slice(i, i + 10)
  const parts = batch.map(({ repo }, idx) => {
    const [owner, name] = repo.split('/')
    return `r${idx}: repository(owner:"${owner}",name:"${name}") {
      nameWithOwner stargazerCount primaryLanguage{name color} homepageUrl pushedAt isArchived licenseInfo{spdxId}
    }`
  })
  const output = execFileSync('gh', ['api', 'graphql', '-f', `query={${parts.join(' ')}}`], {
    encoding: 'utf8',
  })
  const json = JSON.parse(output)
  for (const [idx, { repo }] of batch.entries()) {
    const r = json.data['r' + idx]
    if (!r || r.isArchived || repo.toLowerCase() !== r.nameWithOwner.toLowerCase())
      throw Error('Review repository ' + repo)
    const { name = '其他', color = '#95999f' } = r.primaryLanguage || {}
    data[repo] = { stars: r.stargazerCount, lang: name, color, updated: r.pushedAt.slice(0, 10) }
    console.log(repo, r.stargazerCount, name, r.licenseInfo?.spdxId, r.homepageUrl)
  }
}
const snapshot = { date: new Date().toISOString().slice(0, 10), data }
await writeFile(new URL('../src/stats.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n')
