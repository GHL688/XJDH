// IndexNow 推送：部署后运行 node scripts/indexnow.mjs，把 sitemap 全部 URL 推给 Bing 等
import fs from 'node:fs'
const keyFile = fs.readdirSync('public').find(f=>/^[0-9a-f]{32}\.txt$/.test(f))
if (!keyFile) { console.error('no indexnow key file'); process.exit(1) }
const key = keyFile.replace('.txt','')
const xml = fs.readFileSync('public/sitemap.xml','utf8')
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const res = await fetch('https://api.indexnow.org/indexnow', { method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'}, body: JSON.stringify({ host:'xjdh688.ccwu.cc', key, keyLocation:`https://xjdh688.ccwu.cc/${keyFile}`, urlList }) })
console.log('indexnow', res.status, urlList.length, 'urls')
