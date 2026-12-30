// 构建时自动生成 sitemap：路由从 src/main.ts 解析，静态页扫 public/pages，lastmod=构建日期
import fs from 'node:fs'; import path from 'node:path'
const root = process.cwd(); const base = 'https://xjdh688.ccwu.cc'
const main = fs.readFileSync(path.join(root,'src/main.ts'),'utf8')
const routes = [...main.matchAll(/path:\s*'(\/pages\/[^']+)'/g)].map(m=>m[1])
const statics=[]
for (const dir of ['public/pages/chl','public/pages/others']) {
  for (const f of fs.readdirSync(path.join(root,dir))) if (f.endsWith('.html')) statics.push('/'+dir.replace('public/','')+'/'+f.replace(/\.html$/,''))
}
const urls=[...new Set(['/',...routes,...statics])].sort((a,b)=>a==='/'?-1:b==='/'?1:a.localeCompare(b,'zh'))
const today=new Date().toISOString().slice(0,10)
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`  <url><loc>${base}${encodeURI(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')+'\n</urlset>\n'
fs.writeFileSync(path.join(root,'public/sitemap.xml'),xml)
console.log('sitemap',urls.length,'urls',today)
