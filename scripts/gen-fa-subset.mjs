// FontAwesome 自托管子集：扫源码用到的 fa-* 类，从 npm 包 CSS 抽对应规则生成 src/styles/fa-subset.css
// 字体文件走 Vite 打包（woff2），不再依赖 unpkg 四张样式表
import fs from 'node:fs'; import path from 'node:path'
const root=process.cwd()
const used=new Set()
const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(vue|ts|js|html|css)$/.test(e.name)){const s=fs.readFileSync(p,'utf8');for(const m of s.matchAll(/fa-[a-z0-9-]+/g))used.add(m[0])}}}
walk(path.join(root,'src')); walk(path.join(root,'public/pages'))
for(const f of ['index.html','admin.html']) if(fs.existsSync(f)){const s=fs.readFileSync(f,'utf8');for(const m of s.matchAll(/fa-[a-z0-9-]+/g))used.add(m[0])}
// 常用兜底（动态拼接可能漏扫）
for(const x of ['fa-arrow-up','fa-arrow-down','fa-check','fa-times','fa-search','fa-heart','fa-star','fa-bell','fa-user','fa-home','fa-cog','fa-spinner','fa-exclamation-circle','fa-info-circle','fa-question-circle','fa-chevron-down','fa-chevron-left','fa-chevron-right','fa-chevron-up','fa-external-link-alt','fa-copy','fa-download','fa-upload','fa-trash','fa-edit','fa-plus','fa-minus','fa-play','fa-pause','fa-music','fa-cloud','fa-sun','fa-moon'])used.add(x)
const cssDir=path.join(root,'node_modules/@fortawesome/fontawesome-free/css')
const rules=new Map()
for(const file of ['all.css','v4-shims.css']){
  const css=fs.readFileSync(path.join(cssDir,file),'utf8')
  for(const m of css.matchAll(/([^{}]+)\{([^{}]*content:\s*"\\[0-9a-f]+"[^{}]*)\}/g)){
    const sel=m[1].trim()
    for(const part of sel.split(',')){
      const cls=part.trim().match(/\.(fa-[a-z0-9-]+)(?::?:before)?$/)
      if(cls && used.has(cls[1]) && !rules.has(cls[1])) rules.set(cls[1],`.${cls[1]}::before{${m[2].trim()}}`)
    }
  }
  // v4 shim 的 font-weight/family 规则（.fa.fa-xxx-o{font-weight:400}）
  for(const m of css.matchAll(/\.fa\.(fa-[a-z0-9-]+)\{([^{}]*font-weight[^{}]*)\}/g)){
    if(used.has(m[1]) && !rules.has(m[1]+':w')) rules.set(m[1]+':w',`.fa.${m[1]}{${m[2].trim()}}`)
  }
}
rules.set('fa-calendar-week-o','.fa-calendar-week-o::before{content:"\\f784"}')
const head=`/* FontAwesome 6.4.0 自托管子集（scripts/gen-fa-subset.mjs 生成，勿手改） */
@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:900;font-display:swap;src:url("../../node_modules/@fortawesome/fontawesome-free/webfonts/fa-solid-900.woff2") format("woff2")}
@font-face{font-family:"Font Awesome 6 Free";font-style:normal;font-weight:400;font-display:swap;src:url("../../node_modules/@fortawesome/fontawesome-free/webfonts/fa-regular-400.woff2") format("woff2")}
@font-face{font-family:"Font Awesome 6 Brands";font-style:normal;font-weight:400;font-display:swap;src:url("../../node_modules/@fortawesome/fontawesome-free/webfonts/fa-brands-400.woff2") format("woff2")}
.fa,.fas,.far,.fab,.fa-solid,.fa-regular,.fa-brands{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;display:inline-block;font-style:normal;font-variant:normal;line-height:1;text-rendering:auto}
.fa,.fas,.fa-solid{font-family:"Font Awesome 6 Free";font-weight:900}
.far,.fa-regular{font-family:"Font Awesome 6 Free";font-weight:400}
.fab,.fa-brands{font-family:"Font Awesome 6 Brands";font-weight:400}
.fa-spin{animation:fa-spin 2s linear infinite}
@keyframes fa-spin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
`
fs.writeFileSync(path.join(root,'src/styles/fa-subset.css'),head+[...rules.values()].sort().join('\n')+'\n')
console.log('fa subset rules',rules.size,'used tokens',used.size)
