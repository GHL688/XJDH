// 构建时生成站内搜索拼音索引（标题/网址/图标），供首字母匹配；接口失败保留旧索引
import fs from 'node:fs'; import path from 'node:path'
const out = path.join(process.cwd(), 'src/data/site-index.json')
const base = 'https://xjdh688.ccwu.cc/api'
try {
  const structure = await (await fetch(`${base}/navigation/structure`)).json()
  const subIds = Object.values(structure).flatMap(c => (c.subcategories || []).map(s => s.id))
  const sites = []
  for (let i = 0; i < subIds.length; i += 10) {
    const batch = await Promise.all(subIds.slice(i, i + 10).map(async id => {
      try { const d = await (await fetch(`${base}/navigation/sites?subcategory_id=${id}&page=1&limit=200`)).json(); return d.sites || [] } catch { return [] }
    }))
    sites.push(...batch.flat())
  }
  const seen = new Set(); const list = []
  for (const s of sites) { if (!seen.has(s.id)) { seen.add(s.id); list.push({ id: s.id, title: s.title, url: s.url, description: s.description || '', icon: s.icon || '', views: s.views || 0, is_valid: s.is_valid ?? (s.valid === false ? 0 : 1) }) } }
  if (list.length < 100) throw new Error('too few ' + list.length)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(list))
  console.log('site-index', list.length)
} catch (e) { console.warn('site-index keep old:', e.message) }
