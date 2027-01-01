// 生成分类导航数据快照兜底：接口不通（国内直连海外节点）时前端用快照渲染，后台接口成功再更新。
// 更新方法：构建时自动跑（prebuild）；手动更新跑 `node scripts/gen-nav-snapshot.mjs` 后重新部署。
// 接口失败时保留旧快照，不覆盖。
import fs from 'node:fs'; import path from 'node:path'
const base = 'https://xjdh688.ccwu.cc/api'
const fullOut = path.join(process.cwd(), 'public/nav-snapshot.json')
const liteOut = path.join(process.cwd(), 'src/data/nav-lite.json')
try {
  const structure = await (await fetch(`${base}/navigation/structure`)).json()
  const cats = Object.entries(structure)
  if (!cats.length) throw new Error('no categories')
  const pages = {}; const counts = {}
  for (const [, cat] of cats) {
    const ids = (cat.subcategories || []).map(s => s.id)
    try { Object.assign(counts, await (await fetch(`${base}/subcategory/counts?ids=${ids.join(',')}`)).json()) } catch {}
    for (let i = 0; i < ids.length; i += 10) {
      await Promise.all(ids.slice(i, i + 10).map(async id => {
        try { const d = await (await fetch(`${base}/navigation/sites?subcategory_id=${id}&page=1&limit=200`)).json(); pages[id] = d.sites || [] } catch { pages[id] = [] }
      }))
    }
  }
  const totalSites = Object.values(pages).reduce((n, l) => n + l.length, 0)
  if (totalSites < 100) throw new Error('too few ' + totalSites)
  let total = totalSites, invalid = 0
  try { const d = await (await fetch(`${base}/total-sites-count`)).json(); if (d.total !== undefined) { total = d.total; invalid = d.invalid || 0 } } catch {}
  const generatedAt = new Date().toISOString()
  fs.mkdirSync(path.dirname(fullOut), { recursive: true })
  fs.writeFileSync(fullOut, JSON.stringify({ generatedAt, structure, counts, total, invalid, pages }))
  const [firstCat, firstCatData] = cats[0]
  const firstSub = firstCatData.subcategories?.[0]?.id
  fs.mkdirSync(path.dirname(liteOut), { recursive: true })
  fs.writeFileSync(liteOut, JSON.stringify({ generatedAt, structure, counts, total, invalid, cat: firstCat, sub: firstSub, sites: (pages[firstSub] || []).slice(0, 20) }))
  console.log('nav-snapshot', totalSites, 'sites', cats.length, 'cats')
} catch (e) { console.warn('nav-snapshot keep old:', e.message) }
