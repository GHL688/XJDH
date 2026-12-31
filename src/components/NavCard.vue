<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, useId } from 'vue'
import { apiBase, formatViews, type Site } from '../api/client'
// 卡片：图标居中完整显示 + 主色背景（F方案）+ 右上角访问量角标 + 底部标题条；点击由父级开详情弹窗
const props = defineProps<{ site: Site; eager?: boolean; justViewed?: boolean }>()
defineEmits<{ click: [MouseEvent] }>()
const imgOk = ref(true)
const invalid = computed(() => props.site.valid === false || props.site.is_valid === 0)
const domain = computed(() => { try { return new URL(props.site.url).hostname } catch { return '' } })
const imgSrc = computed(() => {
  const icon = props.site.icon || ''
  if (icon.startsWith('http')) return icon
  if (domain.value) {
    try {
      const raw = localStorage.getItem('nav_icon_cache')
      if (raw) { const d = JSON.parse(raw); if (d.timestamp && Date.now() - d.timestamp < 7 * 864e5 && d.map?.[domain.value]) return d.map[domain.value] }
    } catch {}
    return `${apiBase()}/icon?domain=${encodeURIComponent(domain.value)}`
  }
  return ''
})

// ---- 主色提取（F方案）----
// 缓存：域名 -> [浅色底, 深色底] 或 null（提取失败/兜底），7天有效、上限300条
const COLOR_KEY = 'nav_logo_color_v4' // v4: 增加同色衬底标记
type ColorPair = [string, string, number?] | null // 第三位=1 表示图标与底同色低对比，需浅色衬底
function readColorCache(): Record<string, ColorPair> {
  try {
    const raw = localStorage.getItem(COLOR_KEY)
    if (!raw) return {}
    const d = JSON.parse(raw)
    if (!d.timestamp || Date.now() - d.timestamp > 7 * 864e5) return {}
    return d.map || {}
  } catch { return {} }
}
function writeColorCache(key: string, val: ColorPair) {
  try {
    const map = readColorCache()
    map[key] = val
    const keys = Object.keys(map)
    if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(k => delete map[k])
    localStorage.setItem(COLOR_KEY, JSON.stringify({ map, timestamp: Date.now() }))
  } catch {}
}
const cacheKey = computed(() => domain.value || imgSrc.value)
const logoBg = ref<ColorPair>(null)
let colorDone = false
try {
  const cache = readColorCache()
  if (cacheKey.value in cache) { logoBg.value = cache[cacheKey.value]; colorDone = true }
} catch {}
const wrapStyle = computed(() => logoBg.value
  ? { '--logo-bg': logoBg.value[0], '--logo-bg-dark': logoBg.value[1] } as Record<string, string>
  : undefined)
const titleLong = computed(() => props.site.title.length > 11)

// 名称真镂空：白色胶囊用 SVG mask 把文字挖成透明洞，透出卡片主色底（不是文字染色）
const maskId = `title-knockout-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const infoRef = ref<HTMLElement | null>(null)
const measureRef = ref<HTMLElement | null>(null)
const titleW = ref(60)
const titleH = ref(16)
const titleFont = ref(17)
const displayTitle = ref(props.site.title)
function measureTitle() {
  const info = infoRef.value, probe = measureRef.value
  if (!info || !probe) return
  const cardW = info.closest('.site-card')?.clientWidth || info.clientWidth
  if (!cardW) return
  const padX = cardW * 0.035
  const avail = info.clientWidth
  const font = parseFloat(getComputedStyle(probe).fontSize) || 17
  // 字号固定加大（约16-18px粗体），超宽部分省略号截断，不再缩字
  let text = props.site.title
  probe.textContent = text
  if (probe.offsetWidth + padX * 2 > avail) {
    let lo = 1, hi = text.length
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      probe.textContent = text.slice(0, mid) + '…'
      if (probe.offsetWidth + padX * 2 <= avail) lo = mid; else hi = mid - 1
    }
    text = text.slice(0, lo) + '…'
    probe.textContent = text
  }
  displayTitle.value = text
  titleFont.value = font
  titleW.value = Math.min(avail, Math.ceil(probe.offsetWidth + padX * 2))
  titleH.value = Math.round(cardW * 0.24)
}
let titleRO: ResizeObserver | null = null
onMounted(() => {
  measureTitle()
  if (infoRef.value && typeof ResizeObserver !== 'undefined') {
    titleRO = new ResizeObserver(() => measureTitle())
    titleRO.observe(infoRef.value)
  }
})
onBeforeUnmount(() => titleRO?.disconnect())

type RGB = [number, number, number]
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2
  if (mx === mn) return [0, 0, l]
  const d = mx - mn
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
  let h = 0
  if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0))
  else if (mx === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h / 6, s, l]
}
function hslCss(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h * 360)} ${Math.round(Math.min(1, Math.max(0, s)) * 100)}% ${Math.round(Math.min(1, Math.max(0, l)) * 100)}%)`
}
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// 从像素算背景色对：全幅图标用自身底色无缝融合；透明/白底logo用同色系深底衬托，避免同色糊掉
function computeBg(data: Uint8ClampedArray, size: number): ColorPair {
  let opaque = 0, edgeOpaque = 0, edgeTotal = 0
  const buckets = new Map<string, { n: number; r: number; g: number; b: number }>()
  const vivid = new Map<number, { w: number; r: number; g: number; b: number }>()
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4
    const a = data[i + 3]
    const edge = x === 0 || y === 0 || x === size - 1 || y === size - 1
    if (edge) edgeTotal++
    if (a < 200) continue
    opaque++
    if (edge) edgeOpaque++
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const k = `${r >> 5},${g >> 5},${b >> 5}`
    const bk = buckets.get(k) || { n: 0, r: 0, g: 0, b: 0 }
    bk.n++; bk.r += r; bk.g += g; bk.b += b; buckets.set(k, bk)
    const [h, s, l] = rgbToHsl(r, g, b)
    if (s > 0.35 && l > 0.08 && l < 0.95) {
      const hk = Math.floor(h * 12) % 12
      const w = s * s
      const v = vivid.get(hk) || { w: 0, r: 0, g: 0, b: 0 }
      v.w += w; v.r += r * w; v.g += g * w; v.b += b * w; vivid.set(hk, v)
    }
  }
  if (opaque < 20) return ['hsl(220 14% 38%)', 'hsl(220 14% 26%)'] // 透明占位图标：中性底保证白标题可读
  const total = size * size
  const transp = 1 - opaque / total
  const edgeRatio = edgeTotal ? edgeOpaque / edgeTotal : 0
  let dom: { n: number; r: number; g: number; b: number } | null = null
  for (const v of buckets.values()) if (!dom || v.n > dom.n) dom = v
  if (!dom) return null
  const domRgb: RGB = [dom.r / dom.n, dom.g / dom.n, dom.b / dom.n]
  const domShare = dom.n / opaque
  const [dh, ds, dl] = rgbToHsl(...domRgb)
  let vividRgb: RGB | null = null, bestW = 0
  for (const v of vivid.values()) if (v.w > bestW) { bestW = v.w; vividRgb = [v.r / v.w, v.g / v.w, v.b / v.w] }

  // 1) 自带底色图标（方形/圆形/圆角）：主导色占比高且非近白 -> 用自身底色无缝融合（约束饱和/明度防刺眼）
  if (domShare > 0.45 && dl < 0.88 && (edgeRatio > 0.5 || transp < 0.35)) {
    const s = clamp(ds, 0, 0.85), l = clamp(dl, 0.1, 0.68)
    return [hslCss(dh, s, l), hslCss(dh, s, clamp(l - 0.07, 0.07, 0.6))]
  }
  // 2) 有鲜明色（透明logo/白底logo）：同色系深底衬托，logo亮则底暗、logo暗则底亮
  if (vividRgb) {
    const [vh, vs, vl] = rgbToHsl(...vividRgb)
    const s = clamp(vs, 0.5, 0.8)
    const l = vl > 0.42 ? 0.3 : 0.8
    const plate = (Math.abs(vl - l) < 0.24 || (vs > 0.75 && Math.abs(vl - l) < 0.35)) ? 1 : 0 // 高饱和同色（如华为云红花/深红底）明度差大也糊 // 图标色与同色系底明度接近（如华为云红）-> 加浅色衬底防糊
    return [hslCss(vh, s, l), hslCss(vh, clamp(s, 0.4, 0.7), vl > 0.42 ? 0.23 : 0.72), plate]
  }
  // 3) 黑白/灰logo：透明底的深色logo用浅灰底；白底图标用深灰底衬托白方块
  if (transp > 0.3) return ['hsl(220 14% 46%)', 'hsl(220 12% 34%)'] // 中灰底：黑logo与白标题都可读（原浅灰88%白标题看不清）
  return ['hsl(220 12% 20%)', 'hsl(220 12% 14%)']
}

let sharedCanvas: HTMLCanvasElement | null = null
function extractFrom(img: HTMLImageElement): ColorPair {
  try {
    const size = 24
    if (!sharedCanvas) sharedCanvas = document.createElement('canvas')
    sharedCanvas.width = size; sharedCanvas.height = size
    const ctx = sharedCanvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.clearRect(0, 0, size, size)
    ctx.drawImage(img, 0, 0, size, size)
    const data = ctx.getImageData(0, 0, size, size).data // 跨域污染时抛错 -> 兜底
    return computeBg(data, size)
  } catch { return null }
}
function scheduleExtract(img: HTMLImageElement) {
  if (colorDone) return
  colorDone = true
  const run = () => {
    let pair = extractFrom(img)
    if (pair) { logoBg.value = pair; writeColorCache(cacheKey.value, pair); return }
    // 跨域图标画布被污染：尝试带CORS再加载一份提取，失败就兜底现底色
    try {
      const u = new URL(img.src, location.href)
      if (u.origin === location.origin) { writeColorCache(cacheKey.value, null); return }
      const probe = new Image()
      probe.crossOrigin = 'anonymous'
      probe.onload = () => {
        pair = extractFrom(probe)
        if (pair) logoBg.value = pair
        writeColorCache(cacheKey.value, pair)
      }
      probe.onerror = () => writeColorCache(cacheKey.value, null)
      probe.src = img.src
    } catch { writeColorCache(cacheKey.value, null) }
  }
  const ric = (window as any).requestIdleCallback as ((cb: () => void, o?: object) => void) | undefined
  if (ric) ric(run, { timeout: 2000 })
  else setTimeout(run, 0)
}

function onLoad(e: Event) {
  const img = e.target as HTMLImageElement
  if (img.naturalWidth <= 1 || img.naturalHeight <= 1) { imgOk.value = false; return } // 接口1x1透明占位图 -> 首字兜底，不留空白卡
  try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); if (x) { x.drawImage(img, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let alpha = 0; for (let i = 3; i < d.length; i += 4) alpha += d[i]; if (alpha === 0) { imgOk.value = false; return } } } catch {} // 全透明图 -> 首字兜底
  scheduleExtract(img)
  if (!domain.value || !img.src) return
  try {
    let map: Record<string, string> = {}
    const raw = localStorage.getItem('nav_icon_cache')
    if (raw) { const d = JSON.parse(raw); if (d.timestamp && Date.now() - d.timestamp < 7 * 864e5) map = d.map || {} }
    map[domain.value] = img.src
    const keys = Object.keys(map)
    if (keys.length > 200) keys.slice(0, keys.length - 200).forEach(k => delete map[k])
    localStorage.setItem('nav_icon_cache', JSON.stringify({ map, timestamp: Date.now() }))
  } catch {}
}
</script>
<template>
<a class="site-card" :class="{ invalid, 'just-viewed': justViewed }" :href="site.url" target="_blank" rel="noopener noreferrer" :title="site.title" :aria-label="site.title" @click="$emit('click', $event)">
  <span class="site-logo-wrap" :style="wrapStyle">
    <img v-if="imgSrc && imgOk" class="site-logo" :src="imgSrc" :alt="site.title" :loading="eager ? 'eager' : 'lazy'" decoding="async" @load="onLoad" @error="imgOk = false">
    <span v-else class="site-logo-fallback">{{ site.title.charAt(0) }}</span>
    <span class="card-info" ref="infoRef">
      <span class="site-title-measure" :class="{ long: titleLong }" ref="measureRef" aria-hidden="true">{{ site.title }}</span>
      <svg class="site-title-svg" :width="titleW" :height="titleH" :viewBox="`0 0 ${titleW} ${titleH}`" aria-hidden="true" focusable="false">
        <defs>
          <mask :id="maskId" maskUnits="userSpaceOnUse" x="0" y="0" :width="titleW" :height="titleH">
            <rect x="0" y="0" :width="titleW" :height="titleH" fill="#fff"/>
            <text class="site-title-text" :x="titleW / 2" :y="titleH / 2" text-anchor="middle" dominant-baseline="central" fill="#000" :font-size="titleFont">{{ displayTitle }}</text>
          </mask>
        </defs>
        <rect class="site-title-capsule" x="0" y="0" :width="titleW" :height="titleH" :rx="titleH / 2" :mask="`url(#${maskId})`"/>
        <line v-if="invalid" x1="5" :x2="titleW - 5" :y1="titleH / 2" :y2="titleH / 2" stroke="#ff4d4f" stroke-width="2"/>
      </svg>
    </span>
  </span>
  <span v-if="(site.views || 0) > 0" class="card-top-bar"><span class="view-count num" :class="{ 'high-views': (site.views || 0) >= 100 }">{{ formatViews(site.views || 0) }}</span></span>
</a>
</template>
<style scoped>
@property --beam-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.site-card{position:relative;display:flex;flex-direction:column;aspect-ratio:1/1;container-type:inline-size;background:var(--bg-card);border:0;box-shadow:inset 0 0 0 1px var(--border);border-radius:6px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .35s cubic-bezier(.25,1,.5,1),box-shadow .35s cubic-bezier(.25,1,.5,1),border-color .35s;padding:0;min-width:0;will-change:transform,box-shadow}
.site-card:hover{transform:translateY(-6px) scale(1.02);box-shadow:0 4px 6px -1px rgba(0,0,0,.05),0 12px 20px -5px rgba(0,0,0,.1),0 0 15px rgba(255,122,0,.15)}
.site-card:active{transform:translateY(-2px) scale(.99);transition:transform .1s}
.site-card::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:2px;background:conic-gradient(from var(--beam-angle),transparent 0%,rgba(255,122,0,.25) 6%,#ff7a00 12%,#ffcc00 17%,transparent 25%,transparent 50%,rgba(56,189,248,.25) 56%,#38bdf8 62%,#5578f2 67%,transparent 75%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;z-index:10;opacity:0;transition:opacity .3s}
.site-card:hover::before,.site-card:focus-visible::before,.site-card.just-viewed::before{opacity:1;animation:beam-spin 4.5s linear infinite}
@keyframes beam-spin{100%{--beam-angle:360deg}}
:global(.dark .site-card:hover){box-shadow:0 4px 10px -2px rgba(0,0,0,.5),0 15px 25px -5px rgba(0,0,0,.6),0 0 18px rgba(255,122,0,.2)}
:global(.dark .site-card::before){background:conic-gradient(from var(--beam-angle),transparent 0%,rgba(204,92,0,.25) 6%,#cc5c00 12%,#ffaa00 17%,transparent 25%,transparent 50%,rgba(14,165,233,.25) 56%,#0ea5e9 62%,#4361ee 67%,transparent 75%)}
.site-logo-wrap{--gap:7cqw;--title-h:24cqw;position:absolute;inset:0;background:var(--logo-bg,hsl(220 14% 42%));transition:background-color .35s ease;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:hidden;padding:var(--gap) 3cqw;gap:var(--gap);box-sizing:border-box}
:global(.dark .site-logo-wrap){background:var(--logo-bg-dark,hsl(220 14% 30%))}
.site-logo{width:86cqw;height:55cqw;flex:none;object-fit:contain;display:block;padding:4cqw;box-sizing:border-box;filter:drop-shadow(0 1px 3px rgba(0,0,0,.35));animation:logo-fade .35s ease both}
@keyframes logo-fade{from{opacity:0}to{opacity:1}}
.site-logo-wrap:has(.site-logo-fallback){background:var(--logo-bg,hsl(220 14% 38%))}
:global(.dark .site-logo-wrap:has(.site-logo-fallback)){background:var(--logo-bg-dark,hsl(220 14% 26%))}
.site-logo-fallback{width:86cqw;height:55cqw;flex:none;display:flex;align-items:center;justify-content:center;font-size:30cqw;font-weight:700;color:transparent;-webkit-text-stroke:1.2px rgba(255,255,255,.92);paint-order:stroke fill;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}
.card-top-bar{position:absolute;top:4px;left:4px;right:4px;display:flex;justify-content:flex-end;align-items:center;z-index:3;pointer-events:none}
.view-count{pointer-events:auto;font-size:10px;color:#fff;background:rgba(0,0,0,.5);padding:1px 6px;border-radius:10px;font-variant-numeric:tabular-nums}
.view-count.high-views{background:rgba(255,77,79,.85)}
.card-info{position:relative;height:var(--title-h);width:100%;flex:none;display:flex;align-items:center;justify-content:center;z-index:3}
.site-title-measure{position:absolute;visibility:hidden;white-space:nowrap;font-size:clamp(16px,21cqw,18px);line-height:1.25;letter-spacing:0;font-weight:700;pointer-events:none}
.site-title-svg{display:block;flex:none;filter:drop-shadow(0 1px 3px rgba(0,0,0,.28))}
.site-title-text{font-weight:700;letter-spacing:0;font-family:inherit}
.site-title-capsule{fill:#fff}
:global(.dark .site-title-capsule){fill:#f4f6fa}
.site-card.invalid{opacity:.75}
.site-card.invalid .site-logo-wrap{filter:grayscale(1);opacity:.55}
.site-card.invalid::after{content:'已失效';position:absolute;top:39.5%;left:50%;transform:translate(-50%,-50%);z-index:4;font-size:16px;font-weight:700;letter-spacing:2px;text-indent:2px;color:#ff2d2d;-webkit-text-stroke:1px #fff;paint-order:stroke fill;text-shadow:0 1px 4px rgba(255,255,255,.9),0 0 8px rgba(255,255,255,.7);pointer-events:none;white-space:nowrap}
@media(min-width:640px){.site-card.invalid::after{font-size:18px}}
@media(min-width:1024px){.site-card.invalid::after{font-size:20px}}
@media(min-width:1440px){.site-card.invalid::after{font-size:22px}}
@media(hover:none) and (pointer:coarse){.site-card:active{transform:scale(.98)}}
@media(prefers-reduced-motion:reduce){.site-card,.site-card:hover,.site-card:active{transition:none;transform:none}.site-card::before{animation:none;background:#ff7a00}.site-logo-wrap{transition:none}}
</style>
