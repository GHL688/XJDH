<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import Capsule from './Capsule.vue'
import NavCard from './NavCard.vue'
import ReportModal from './ReportModal.vue'
import { apiBase, formatViews, type Cat, type Site } from '../api/client'
import { useUiStore, type Recent } from '../stores/ui'
import navLite from '../data/nav-lite.json'
// 分类导航：对照旧站 navigation.js/css + motion.css 逐项复刻
// 一级/二级液体胶囊、子分类计数徽标、站内搜索、分页无限加载、
// 卡片详情弹窗（FLIP 原位展开）、访问计数、最近访问、滑动切子分类
const emit = defineEmits<{ stats: [{ total: number; invalid: number; cats: number }]; recentChange: [Recent[]]; sitesChange: [Site[]] }>()
const ui = useUiStore()
const PAGE_SIZE = 20
const structure = ref<Record<string, Cat>>({})
const catNames = computed(() => Object.keys(structure.value))
const activeCat = ref('')
const activeSub = ref<number | null>(null)
const subs = computed(() => structure.value[activeCat.value]?.subcategories || [])
const subCounts = ref<Record<string, number>>({})
const sites = ref<Site[]>([])
const loading = ref(true)
const showSkeleton = ref(false)
let skeletonTimer: any = null
watch(loading, v => { clearTimeout(skeletonTimer); if (v) { skeletonTimer = setTimeout(() => { if (loading.value) showSkeleton.value = true }, 300) } else showSkeleton.value = false }, { immediate: true })
const loadError = ref('')
const total = ref(0); const invalid = ref(0)
const page = ref(1); const hasMore = ref(true); const loadingMore = ref(false); const loadMoreError = ref(false)
const query = ref(''); const searching = ref(false); const searchHint = ref('')
const justViewedId = ref<number | null>(null)
const reportSite = ref<Site | null>(null)
let renderSeq = 0, level2Seq = 0, statsSeq = 0, searchTimer: any = null, searchAbort: AbortController | null = null
let dataVersion = ''
const siteCache = new Map<string, Site[]>()
// 本地缓存秒开：接口数据仅1-2KB，慢在海外链路延迟；上次数据先渲染，后台刷新更新
const NAV_CACHE_KEY = 'starlink_nav_cache_v1'
type NavCache = { ts: number; structure?: Record<string, Cat>; cat?: string; sub?: number; pages?: Record<string, Site[]>; counts?: Record<string, number>; total?: number; invalid?: number }
function readNavCache(): NavCache { try { const c = JSON.parse(localStorage.getItem(NAV_CACHE_KEY) || '{}'); return c && typeof c === 'object' ? c : {} } catch { return {} } }
function saveNavCache(patch: Partial<NavCache>) {
  try {
    const c = { ...readNavCache(), ...patch, ts: Date.now() }
    const pages = c.pages || {}; const keys = Object.keys(pages)
    if (keys.length > 80) keys.slice(0, keys.length - 80).forEach(k => delete pages[k])
    localStorage.setItem(NAV_CACHE_KEY, JSON.stringify(c))
  } catch {}
}
function cachePage(subId: number, list: Site[]) { const c = readNavCache(); saveNavCache({ pages: { ...(c.pages || {}), [subId]: list } }) }
// 内置快照兜底：首屏 lite 数据随包内嵌秒开，全量快照静态 JSON 随站发布（SW 预缓存），接口成功后静默更新
let snapshotPages: Record<string, Site[]> | null = null
async function loadSnapshot() {
  if (snapshotPages) return snapshotPages
  try { const d = await fetchJson('/nav-snapshot.json', 8000); snapshotPages = d.pages || {}; return snapshotPages } catch { return null }
}
const clickThrottle = new Map<number, number>(); const clickSeqMap = new Map<number, number>()
const level1Nav = ref<HTMLElement | null>(null); const level2Nav = ref<HTMLElement | null>(null)
const gridEl = ref<HTMLElement | null>(null); const triggerEl = ref<HTMLElement | null>(null)
let loadObserver: IntersectionObserver | null = null
let cardAnims: Animation[] = []

function freshUrl(path: string) { const sep = path.includes('?') ? '&' : '?'; return `${apiBase()}${path}${sep}_r=${encodeURIComponent(dataVersion)}` }
async function fetchJson(url: string, timeout = 15000, signal?: AbortSignal) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), timeout)
  const onAbort = () => ctrl.abort(); signal?.addEventListener('abort', onAbort)
  try { const r = await fetch(url, { signal: ctrl.signal }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.json() }
  finally { clearTimeout(t); signal?.removeEventListener('abort', onAbort) }
}
function emitStats() { emit('stats', { total: total.value, invalid: invalid.value, cats: catNames.value.length }) }
async function updateStats() {
  const seq = ++statsSeq
  try { const d = await fetchJson(freshUrl('/total-sites-count'), 5000); if (seq !== statsSeq) return; if (d.total !== undefined) { total.value = d.total; if (d.invalid !== undefined) invalid.value = d.invalid; saveNavCache({ total: total.value, invalid: invalid.value }); emitStats() } } catch {}
}
// 液体拉伸胶囊：先拉长覆盖新旧位置再缩回目标（旧站 __liquidPill，连点取消旧动画）
function liquidPill(el: HTMLElement, tx: number, ty: number, w: number, h: number, animate: boolean) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const parent = el.offsetParent as HTMLElement | null
  let cur: any = null
  if (animate && !reduced && el.animate && parent && el.style.opacity === '1') {
    const r = el.getBoundingClientRect(), pr = parent.getBoundingClientRect()
    cur = { x: r.left - pr.left + (parent.scrollLeft || 0) - el.offsetLeft, y: r.top - pr.top + (parent.scrollTop || 0) - el.offsetTop, w: r.width, h: r.height }
    if (!cur.w || Math.abs(cur.x - tx) < 2) cur = null
  }
  el.getAnimations?.().forEach(a => a.cancel())
  el.style.width = w + 'px'; if (h) el.style.height = h + 'px'
  el.style.transform = `translate(${tx}px,${ty}px)`; el.style.opacity = '1'
  if (!cur) return
  const left = Math.min(cur.x, tx), right = Math.max(cur.x + cur.w, tx + w), hh = h || cur.h, dist = Math.abs(tx - cur.x)
  el.animate([
    { transform: `translate(${cur.x}px,${cur.y}px)`, width: cur.w + 'px', height: cur.h + 'px' },
    { transform: `translate(${left}px,${ty + hh * 0.1}px)`, width: (right - left) + 'px', height: (hh * 0.8) + 'px', offset: 0.45, easing: 'cubic-bezier(0.22,1,0.36,1)' },
    { transform: `translate(${tx}px,${ty}px)`, width: w + 'px', height: hh + 'px' },
  ], { duration: Math.min(720, Math.max(520, 420 + dist * 0.6)), easing: 'cubic-bezier(0.34,1.25,0.64,1)' })
}
function updateIndicator(navEl: HTMLElement | null) {
  if (!navEl) return
  let ind = navEl.querySelector<HTMLElement>('.nav-indicator')
  if (!ind) { ind = document.createElement('div'); ind.className = 'nav-indicator'; navEl.appendChild(ind) }
  const btn = navEl.querySelector<HTMLElement>('.level-btn.active')
  if (btn) liquidPill(ind, btn.offsetLeft, btn.offsetTop, btn.offsetWidth, btn.offsetHeight, ind.style.opacity === '1')
  else ind.style.opacity = '0'
}
function refreshIndicators() { nextTick(() => { updateIndicator(level1Nav.value); updateIndicator(level2Nav.value) }) }
function onResize() { updateIndicator(level1Nav.value); updateIndicator(level2Nav.value) }

function beginRender(q = '') {
  const seq = ++renderSeq
  cardAnims.forEach(a => a.cancel()); cardAnims = []
  loadingMore.value = false
  if (searchAbort) { searchAbort.abort(); searchAbort = null }
  query.value = q; searching.value = !!q
  if (!q) searchHint.value = ''
  return seq
}
async function loadSubSites(subId: number, p: number): Promise<Site[]> {
  const path = `/navigation/sites?subcategory_id=${subId}&page=${p}&limit=${PAGE_SIZE}`
  try { const d = await fetchJson(freshUrl(path), 10000); return d.sites || [] }
  catch { const d = await fetchJson(`https://xjdh688.ccwu.cc/api${path}`, 10000); return d.sites || [] }
}
function animateCardsIn(fromIndex = 0) {
  nextTick(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !gridEl.value) return
    const vh = innerHeight || 800
    const cards = Array.from(gridEl.value.querySelectorAll<HTMLElement>('.site-card')).slice(fromIndex).filter(c => c.getBoundingClientRect().top < vh + 200).slice(0, 12)
    cardAnims = cards.map((c, i) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 420, delay: i * 9, easing: 'cubic-bezier(0.215,0.61,0.355,1)', fill: 'backwards' }))
  })
}
async function selectSub(subId: number, force = false) {
  if (activeSub.value === subId && !force && !searching.value) return
  const seq = beginRender()
  activeSub.value = subId; page.value = 1; hasMore.value = true; loadError.value = ''; loadMoreError.value = false
  refreshIndicators()
  if (force) [...siteCache.keys()].filter(k => k.startsWith(`${subId}_`)).forEach(k => siteCache.delete(k))
  const key = `${subId}_1`
  if (!force && !siteCache.has(key)) { const cached = readNavCache().pages?.[subId]; if (cached?.length) siteCache.set(key, cached) }
  if (!force && siteCache.has(key)) {
    sites.value = siteCache.get(key)!; hasMore.value = sites.value.length >= PAGE_SIZE; loading.value = false
    saveNavCache({ cat: activeCat.value, sub: subId })
    emit('sitesChange', sites.value); animateCardsIn(); setupLoadObserver()
    loadSubSites(subId, 1).then(list => { siteCache.set(key, list); cachePage(subId, list); if (seq === renderSeq && activeSub.value === subId && !searching.value && page.value === 1) { sites.value = list; hasMore.value = list.length >= PAGE_SIZE; emit('sitesChange', sites.value) } }).catch(() => {})
    return
  }
  const snap = snapshotPages?.[subId]?.slice(0, PAGE_SIZE)
  if (snap?.length) {
    sites.value = snap; hasMore.value = (snapshotPages![subId].length) >= PAGE_SIZE; loading.value = false
    emit('sitesChange', sites.value); animateCardsIn(); setupLoadObserver()
    loadSubSites(subId, 1).then(list => { siteCache.set(key, list); cachePage(subId, list); if (seq === renderSeq && activeSub.value === subId && !searching.value && page.value === 1) { sites.value = list; hasMore.value = list.length >= PAGE_SIZE; emit('sitesChange', sites.value) } }).catch(() => {})
    return
  }
  loading.value = true; sites.value = []
  try {
    const list = await loadSubSites(subId, 1)
    if (seq !== renderSeq) return
    siteCache.set(key, list); cachePage(subId, list); saveNavCache({ cat: activeCat.value, sub: subId }); sites.value = list; hasMore.value = list.length >= PAGE_SIZE
    emit('sitesChange', sites.value); animateCardsIn(); setupLoadObserver()
  } catch {
    const sp = (await loadSnapshot())?.[subId]?.slice(0, PAGE_SIZE)
    if (seq === renderSeq && sp?.length) { sites.value = sp; hasMore.value = false; emit('sitesChange', sites.value); animateCardsIn() }
    else if (seq === renderSeq) loadError.value = '加载失败，请点击重试'
  }
  finally { if (seq === renderSeq) loading.value = false }
}
async function loadMore() {
  if (loadingMore.value || !hasMore.value || !activeSub.value || searching.value) return
  loadingMore.value = true; loadMoreError.value = false
  const seq = renderSeq, subAtStart = activeSub.value, nextPage = page.value + 1, key = `${subAtStart}_${nextPage}`
  try {
    let list = siteCache.get(key)
    if (!list) { list = await loadSubSites(subAtStart, nextPage); if (seq !== renderSeq || activeSub.value !== subAtStart || page.value !== nextPage - 1) return; siteCache.set(key, list) }
    const before = sites.value.length
    sites.value = [...sites.value, ...list]; page.value = nextPage; hasMore.value = list.length >= PAGE_SIZE
    emit('sitesChange', sites.value); animateCardsIn(before)
  } catch {
    const sp = snapshotPages?.[subAtStart]?.slice((nextPage - 1) * PAGE_SIZE, nextPage * PAGE_SIZE)
    if (seq === renderSeq && sp?.length) { const before = sites.value.length; sites.value = [...sites.value, ...sp]; page.value = nextPage; hasMore.value = sp.length >= PAGE_SIZE; emit('sitesChange', sites.value); animateCardsIn(before) }
    else if (seq === renderSeq) loadMoreError.value = true
  }
  finally { if (seq === renderSeq) loadingMore.value = false; setupLoadObserver() }
}
function setupLoadObserver() {
  nextTick(() => nextTick(() => {
    clearTimeout(skeletonTimer); loadObserver?.disconnect(); loadObserver = null
    if (!triggerEl.value || searching.value || !hasMore.value) return
    const seq = renderSeq
    loadObserver = new IntersectionObserver(entries => { if (seq !== renderSeq) return; entries.forEach(e => { if (e.isIntersecting) loadMore() }) }, { rootMargin: '0px 0px 200px 0px', threshold: 0.1 })
    loadObserver.observe(triggerEl.value)
  }))
}
async function fetchCounts(cat: string) {
  const seq = ++level2Seq
  const ids = (structure.value[cat]?.subcategories || []).map(s => s.id)
  if (!ids.length) return
  try {
    const counts = await fetchJson(freshUrl(`/subcategory/counts?ids=${ids.join(',')}`), 5000)
    if (seq !== level2Seq || activeCat.value !== cat) return
    subCounts.value = counts; saveNavCache({ counts }); refreshIndicators()
  } catch {}
}
async function selectCat(name: string) {
  const seq = beginRender()
  activeCat.value = name; activeSub.value = null; page.value = 1; hasMore.value = true
  refreshIndicators(); fetchCounts(name)
  const list = subs.value
  if (list.length) { await selectSub(list[0].id) }
  else { loading.value = false; sites.value = [] }
  if (seq === renderSeq || activeCat.value === name) updateStats()
}
// 站内搜索（旧站分类导航搜索框，与顶栏搜索引擎弹窗是两个功能）
function onSearchInput(e: Event) {
  const q = (e.target as HTMLInputElement).value.trim()
  clearTimeout(searchTimer)
  if (!q) { clearSearch(); return }
  searchTimer = setTimeout(() => performSearch(q), 300)
}
// 拼音首字母：用浏览器内置拼音排序推导（哔哩哔哩→blbl），索引构建时生成、输入字母时才懒加载
let pinyinIndex: Site[] | null = null
const pyCollator = typeof Intl !== 'undefined' ? new Intl.Collator('zh-u-co-pinyin') : null
const PY_BOUNDS = '啊八嚓搭蛾发噶哈击喀垃妈拿哦啪期然撒塌挖夕压匝'
const PY_LETTERS = 'abcdefghjklmnopqrstwxyz'
function pinyinInitials(text: string): string {
  if (!pyCollator) return ''
  let out = ''
  for (const ch of text) {
    if (/[a-z0-9]/i.test(ch)) { out += ch.toLowerCase(); continue }
    if (!/[\u4e00-\u9fff]/.test(ch)) continue
    let letter = ''
    for (let i = 0; i < PY_BOUNDS.length; i++) if (pyCollator.compare(ch, PY_BOUNDS[i]) >= 0) letter = PY_LETTERS[i]
    out += letter
  }
  return out
}
async function pinyinMatches(q: string): Promise<Site[]> {
  if (!/^[a-z0-9]+$/i.test(q) || q.length < 2) return []
  try {
    if (!pinyinIndex) pinyinIndex = (await import('../data/site-index.json')).default as unknown as Site[]
    const needle = q.toLowerCase()
    return pinyinIndex.map(site => ({ site, ini: pinyinInitials(site.title) })).filter(x => x.ini.includes(needle)).sort((a, b) => Number(b.ini.startsWith(needle)) - Number(a.ini.startsWith(needle))).map(x => x.site).slice(0, 30)
  } catch { return [] }
}
async function performSearch(q: string) {
  if (!q.trim()) return
  const seq = beginRender(q)
  searchAbort = new AbortController()
  loading.value = true; loadError.value = ''
  try {
    const [results, py] = await Promise.all([
      fetchJson(`${apiBase()}/search?q=${encodeURIComponent(q)}`, 10000, searchAbort.signal).catch(() => []),
      pinyinMatches(q.trim()),
    ])
    if (seq !== renderSeq) return
    const merged = [...py]
    for (const r of (Array.isArray(results) ? results : [])) if (!merged.some(m => m.id === r.id)) merged.push(r)
    sites.value = merged
    searchHint.value = `找到 ${sites.value.length} 个结果`
    emit('sitesChange', sites.value); animateCardsIn()
  } catch { if (seq === renderSeq) { sites.value = []; loadError.value = '搜索失败，请重试' } }
  finally { if (seq === renderSeq) { loading.value = false; searchAbort = null } }
}
function clearSearch() {
  clearTimeout(searchTimer); query.value = ''
  if (!searching.value) return
  if (activeSub.value) selectSub(activeSub.value, true)
  else if (subs.value.length) selectSub(subs.value[0].id)
}
// 滑动切子分类（旧站：横滑 >60px 循环切换）
let touchX = 0, touchY = 0, swiping = false
function onTouchStart(e: TouchEvent) { if (searching.value || !activeSub.value) return; touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; swiping = false }
function onTouchMove(e: TouchEvent) { if (searching.value || !activeSub.value) return; const dx = e.touches[0].clientX - touchX, dy = e.touches[0].clientY - touchY; if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) swiping = true }
function onTouchEnd(e: TouchEvent) {
  if (searching.value || !activeSub.value || !swiping) return
  const dx = e.changedTouches[0].clientX - touchX
  if (Math.abs(dx) < 60 || subs.value.length <= 1) return
  const idx = subs.value.findIndex(s => s.id === activeSub.value); if (idx === -1) return
  const next = dx < 0 ? (idx + 1) % subs.value.length : (idx - 1 + subs.value.length) % subs.value.length
  if (gridEl.value) gridEl.value.style.opacity = '0.5'
  setTimeout(() => {
    selectSub(subs.value[next].id, true)
    level2Nav.value?.querySelectorAll('.level-btn')[next]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    setTimeout(() => { if (gridEl.value) gridEl.value.style.opacity = '1' }, 100)
  }, 100)
}
// 点击记录：最近访问（上限 20）+ 访问计数（3 秒节流、乐观更新、失败回滚）
function recordOpen(site: Site) {
  try {
    let recent: any[] = JSON.parse(localStorage.getItem('starlink_recent_sites') || '[]')
    if (!Array.isArray(recent)) recent = []
    recent = recent.filter(x => x && x.url !== site.url)
    let icon = site.icon?.startsWith('http') ? site.icon : ''
    if (!icon) { try { icon = `${apiBase()}/icon?domain=${encodeURIComponent(new URL(site.url).hostname)}` } catch {} }
    recent.unshift({ id: site.id || null, title: String(site.title), url: String(site.url), icon, ts: Date.now() })
    recent = recent.slice(0, 20)
    localStorage.setItem('starlink_recent_sites', JSON.stringify(recent))
    emit('recentChange', recent)
  } catch {}
  const now = Date.now()
  if (now - (clickThrottle.get(site.id) || 0) < 3000) return
  clickThrottle.set(site.id, now)
  const seq = (clickSeqMap.get(site.id) || 0) + 1; clickSeqMap.set(site.id, seq)
  const oldViews = site.views || 0
  site.views = oldViews + 1
  if (clickThrottle.size > 500) clickThrottle.delete(clickThrottle.keys().next().value)
  if (clickSeqMap.size > 500) { const k = clickSeqMap.keys().next().value; if (k !== site.id) clickSeqMap.delete(k) }
  fetch(`${apiBase()}/click`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: site.id, url: site.url }), keepalive: true })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(d => { if (d.views !== undefined && clickSeqMap.get(site.id) === seq) site.views = d.views })
    .catch(() => { if (clickSeqMap.get(site.id) === seq) site.views = oldViews })
}
// 卡片详情弹窗（旧站 FLIP 原位展开/缩回）
const detail = ref<Site | null>(null)
const detailActive = ref(false)
const detailContent = ref<HTMLElement | null>(null)
let detailCardEl: HTMLElement | null = null, detailClosing = false
const detailInvalid = computed(() => !!detail.value && (detail.value.valid === false || detail.value.is_valid === 0))
const detailCat = computed(() => {
  if (searching.value || !activeCat.value) return ''
  const sub = subs.value.find(s => s.id === activeSub.value)
  return activeCat.value + (sub ? ' / ' + sub.name : '')
})
const detailIcon = computed(() => {
  const s = detail.value; if (!s) return ''
  if (s.icon?.startsWith('http')) return s.icon
  try { return `${apiBase()}/icon?domain=${encodeURIComponent(new URL(s.url).hostname)}` } catch { return '' }
})
const detailIconOk = ref(true)
function flipOf(content: HTMLElement) {
  const r = content.getBoundingClientRect()
  const cr = detailCardEl?.isConnected ? detailCardEl.getBoundingClientRect() : r
  return { dx: (cr.left + cr.width / 2) - (r.left + r.width / 2), dy: (cr.top + r.height / 2) - (r.top + r.height / 2), sx: Math.max(0.1, cr.width / r.width), sy: Math.max(0.1, cr.height / r.height) }
}
function openDetail(site: Site, e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) { recordOpen(site); return }
  e.preventDefault()
  justViewedId.value = null
  detailCardEl = e.currentTarget as HTMLElement
  detailIconOk.value = true; detailClosing = false
  detail.value = site
  nextTick(() => requestAnimationFrame(() => {
    detailActive.value = true
    const c = detailContent.value
    if (c && !matchMedia('(prefers-reduced-motion: reduce)').matches && c.animate) {
      const f = flipOf(c)
      c.animate([{ transform: `translate(${f.dx}px,${f.dy}px) scale(${f.sx},${f.sy})`, opacity: 0.5, borderRadius: '16px' }, { transform: 'translate(0,0) scale(1,1)', opacity: 1 }], { duration: 350, easing: 'cubic-bezier(0.34,1.15,0.64,1)' })
    }
  }))
}
function closeDetail(markViewed = true) {
  if (!detail.value || detailClosing) return
  detailClosing = true
  if (markViewed) justViewedId.value = detail.value.id
  detailActive.value = false
  const c = detailContent.value, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const done = () => { detail.value = null; detailClosing = false }
  if (c && !reduced && c.animate && detailCardEl?.isConnected) {
    const f = flipOf(c)
    const anim = c.animate([{ transform: 'translate(0,0) scale(1,1)', opacity: 1 }, { transform: `translate(${f.dx}px,${f.dy}px) scale(${f.sx},${f.sy})`, opacity: 0.4 }], { duration: 180, easing: 'cubic-bezier(0.55,0,1,0.45)', fill: 'forwards' })
    anim.onfinish = done; setTimeout(done, 400)
  } else setTimeout(done, reduced ? 0 : 200)
}
function onDetailKey(e: KeyboardEvent) { if (e.key === 'Escape' && detail.value) closeDetail() }
async function copyLink() {
  if (!detail.value) return
  try { await navigator.clipboard.writeText(detail.value.url) }
  catch { const ta = document.createElement('textarea'); ta.value = detail.value.url; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy') } catch {} ta.remove() }
  ui.showToast('链接已复制')
}
function openFromDetail() { if (!detail.value) return; justViewedId.value = null; recordOpen(detail.value); closeDetail(false) }
function reportFromDetail() { const s = detail.value; closeDetail(); if (s) reportSite.value = s }
function onReported(s: Site) { s.valid = false; s.is_valid = 0; invalid.value++; emitStats() }

async function init() {
  dataVersion = localStorage.getItem('nav_refresh_required') || '173'
  const cached = readNavCache()
  if (cached.structure && Object.keys(cached.structure).length) {
    structure.value = cached.structure
    if (cached.counts) subCounts.value = cached.counts
    if (cached.total !== undefined) { total.value = cached.total; invalid.value = cached.invalid || 0 }
    const cat = cached.cat && cached.structure[cached.cat] ? cached.cat : catNames.value[0]
    activeCat.value = cat
    const subList = cached.structure[cat]?.subcategories || []
    const sub = cached.sub && subList.some(x => x.id === cached.sub) ? cached.sub : subList[0]?.id
    if (sub) { activeSub.value = sub; const list = cached.pages?.[sub] || []; if (list.length) { siteCache.set(`${sub}_1`, list); sites.value = list; hasMore.value = list.length >= PAGE_SIZE } }
    loading.value = false; emitStats(); emit('sitesChange', sites.value); refreshIndicators(); setupLoadObserver()
  }
  loadSnapshot()
  if (!sites.value.length && (navLite as any).structure) {
    const lite: any = navLite
    structure.value = lite.structure; subCounts.value = lite.counts || {}
    total.value = lite.total || 0; invalid.value = lite.invalid || 0
    activeCat.value = lite.cat; activeSub.value = lite.sub
    sites.value = lite.sites || []; hasMore.value = sites.value.length >= PAGE_SIZE
    loading.value = false; emitStats(); emit('sitesChange', sites.value); refreshIndicators(); setupLoadObserver()
  }
  let lastErr: any = null
  // 真机曾出现结构接口连败（同页 stats 正常）：加重试，并依次换无缓存参数/直连主站 API 兜底
  const urls = [freshUrl('/navigation/structure'), `${apiBase()}/navigation/structure`, 'https://xjdh688.ccwu.cc/api/navigation/structure']
  for (let attempt = 0; attempt < urls.length; attempt++) {
    try {
      const st = await fetchJson(urls[attempt], 8000)
      if (!st || typeof st !== 'object' || !Object.keys(st).length) throw new Error('No categories')
      structure.value = st; saveNavCache({ structure: st })
      emitStats()
      const keepCat = catNames.value.includes(activeCat.value) ? activeCat.value : catNames.value[0]
      const keepSub = activeSub.value
      await selectCat(keepCat)
      if (keepSub && subs.value.some(x => x.id === keepSub) && activeSub.value !== keepSub) await selectSub(keepSub)
      if (loadError.value) throw new Error(loadError.value)
      await updateStats()
      return
    } catch (e) { lastErr = e; loadError.value = ''; if (attempt < urls.length - 1) await new Promise(r => setTimeout(r, 800 * (attempt + 1))) }
  }
  loading.value = false; if (!sites.value.length) loadError.value = '加载失败，请刷新页面'
  console.warn('分类导航初始化失败', lastErr)
}
async function refreshAll() {
  const seqAtStart = renderSeq
  dataVersion = localStorage.getItem('nav_refresh_required') || String(Date.now())
  siteCache.clear(); subCounts.value = {}
  try { Object.keys(localStorage).filter(k => k.startsWith('starlink_nav_data_')).forEach(k => localStorage.removeItem(k)); localStorage.removeItem(NAV_CACHE_KEY) } catch {}
  try {
    const st = await fetchJson(freshUrl('/navigation/structure'), 15000)
    if (!Object.keys(st).length) return
    structure.value = st; saveNavCache({ structure: st }); emitStats()
    if (seqAtStart !== renderSeq) { await updateStats(); return }
    const keepCat = catNames.value.includes(activeCat.value) ? activeCat.value : catNames.value[0]
    const keepSub = activeSub.value
    await selectCat(keepCat)
    if (keepSub && subs.value.some(s => s.id === keepSub) && activeSub.value !== keepSub) await selectSub(keepSub, true)
    await updateStats()
  } catch {}
}
function onRefreshSignal(e: Event) {
  if (e.type === 'storage' && (e as StorageEvent).key !== 'nav_refresh_required') return
  refreshAll()
}
watch([activeCat, activeSub, subCounts], refreshIndicators)
onMounted(async () => {
  await init()
  const q = new URLSearchParams(location.search).get('q')?.trim()
  if (q) performSearch(q)
  window.addEventListener('resize', onResize)
  document.addEventListener('keydown', onDetailKey)
  window.addEventListener('storage', onRefreshSignal)
  document.addEventListener('navRefreshRequested', onRefreshSignal)
})
onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  document.removeEventListener('keydown', onDetailKey)
  window.removeEventListener('storage', onRefreshSignal)
  document.removeEventListener('navRefreshRequested', onRefreshSignal)
  loadObserver?.disconnect(); clearTimeout(searchTimer); searchAbort?.abort()
  cardAnims.forEach(a => a.cancel())
})
</script>
<template>
<section class="navigation-section"><div class="container">
  <div class="navigation-header">
    <div class="header-content">
      <div class="nav-header-left"><h2 class="navigation-title">分类导航</h2></div>
      <div class="navigation-stats">
        <span class="stat-item"><span class="stat-number num green">{{ total }}+</span><span class="stat-label">网址</span></span>
        <span class="stat-divider">•</span>
        <span class="stat-item"><span class="stat-number num red">{{ invalid }}</span><span class="stat-label">无效</span></span>
        <a href="./pages/others/ck.html" class="repo-btn" title="查看仓库" target="_blank" rel="noopener noreferrer"><i class="fas fa-archive"></i><span>仓库</span></a>
      </div>
    </div>
    <div class="nav-search-box">
      <div class="search-input-wrapper">
        <i class="fas fa-search search-icon-prefix"></i>
        <input aria-label="搜索本站链接" type="text" placeholder="搜索本站链接（支持拼音首字母，如 bl）..." autocomplete="off" :value="query" @input="onSearchInput">
        <button v-show="query" class="search-clear-btn" aria-label="清除搜索" @click="clearSearch"><i class="fas fa-times"></i></button>
      </div>
      <span v-show="searchHint" class="search-result-hint">{{ searchHint }}</span>
    </div>
  </div>
  <div class="navigation-body">
    <div class="navigation-left"><div ref="level1Nav" class="level1-nav">
      <Capsule v-for="c in catNames" :key="c" :label="c" :active="activeCat === c" @select="selectCat(c)" />
    </div></div>
    <div class="navigation-middle"><div ref="level2Nav" class="level2-nav">
      <template v-if="subs.length">
        <Capsule v-for="s in subs" :key="s.id" :label="s.name" :count="subCounts[s.id] || 0" :active="activeSub === s.id" @select="selectSub(s.id)" />
      </template>
      <div v-else class="no-subs">暂无子分类</div>
    </div></div>
    <div class="navigation-right">
      <div ref="gridEl" class="level3-content" @touchstart.passive="onTouchStart" @touchmove.passive="onTouchMove" @touchend.passive="onTouchEnd">
        <template v-if="loading"><template v-if="showSkeleton"><div v-for="i in 8" :key="i" class="skeleton-card"></div></template></template>
        <template v-else-if="loadError">
          <div class="empty-state"><div class="empty-icon"><i class="fas fa-exclamation-triangle"></i></div><h3 class="empty-title">{{ loadError }}</h3><button class="retry-btn" @click="searching ? performSearch(query) : (activeSub ? selectSub(activeSub, true) : init())">重试</button></div>
        </template>
        <template v-else-if="!sites.length">
          <div class="empty-state"><div class="empty-icon"><i :class="searching ? 'fas fa-search' : 'fas fa-folder-open'"></i></div><h3 class="empty-title">{{ searching ? '未找到相关链接' : (subs.length ? '暂无站点' : '该分类下暂无子分类') }}</h3></div>
        </template>
        <template v-else>
          <NavCard v-for="(s, i) in sites" :key="s.id" :site="s" :eager="i < 12" :just-viewed="justViewedId === s.id" @click="openDetail(s, $event)" />
          <div v-if="!searching && hasMore" ref="triggerEl" class="load-more-trigger">
            <button v-if="loadMoreError" class="retry-btn" @click="loadMore">重试加载更多</button>
          </div>
          <div v-else-if="!searching" class="load-more-trigger is-end">就这些啦，发现好站欢迎投稿🎉</div>
        </template>
      </div>
    </div>
  </div>
</div></section>

<div v-if="detail" class="site-detail-modal" :class="{ active: detailActive }" @click.self="closeDetail()">
  <div ref="detailContent" class="site-detail-content" role="dialog" aria-modal="true" :aria-label="detail.title">
    <button class="site-detail-close" aria-label="关闭" @click="closeDetail()">&times;</button>
    <div class="site-detail-head">
      <img v-if="detailIcon && detailIconOk" class="site-detail-icon" :src="detailIcon" alt="" @error="detailIconOk = false">
      <div v-else class="site-detail-icon site-detail-fallback">{{ detail.title.charAt(0) }}</div>
      <div class="site-detail-titles">
        <h3>{{ detail.title }}<span v-if="detailInvalid" class="site-detail-invalid"> 已失效</span></h3>
        <div class="site-detail-actions">
          <button v-if="detailInvalid" class="site-detail-open" disabled>链接已失效</button>
          <a v-else class="site-detail-open" :href="detail.url" target="_blank" rel="noopener noreferrer" @click="openFromDetail">打开网站</a>
          <button class="site-detail-copy" @click="copyLink">复制链接</button>
          <button class="site-detail-report" @click="reportFromDetail">报告死链</button>
        </div>
      </div>
    </div>
    <p class="site-detail-desc">{{ detail.description || '暂无描述' }}</p>
    <div class="site-detail-footer">
      <div v-if="detailCat" class="site-detail-meta"><span>{{ detailCat }}</span></div><span v-else></span>
      <div class="site-detail-views"><span class="views-num num" :class="(detail.views || 0) >= 100 ? 'views-hot' : (detail.views || 0) >= 50 ? 'views-warm' : (detail.views || 0) >= 10 ? 'views-mid' : 'views-low'">{{ formatViews(detail.views || 0) }}</span> 次访问</div>
    </div>
  </div>
</div>
<ReportModal :site="reportSite" @close="reportSite = null" @reported="onReported" />
</template>
<style scoped>
.container{width:100%;max-width:1000px;margin:0 auto;padding:0 12px;box-sizing:border-box}
@media(min-width:576px){.container{padding:0 16px}}
@media(min-width:768px){.container{padding:0 20px}}
@media(min-width:992px){.container{padding:0 24px}}
@media(min-width:1200px){.container{padding:0 28px}}
.navigation-section{width:100%;margin-bottom:12px}
.navigation-header{margin-bottom:10px}
.header-content{position:relative;display:flex;justify-content:space-between;align-items:center;gap:10px;padding-left:6px}
.header-content::before{content:'';position:absolute;left:0;width:2px;height:14px;background:var(--primary)}
.navigation-title{font-size:13px;font-weight:700;margin:0}
.navigation-stats{display:flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums}
.stat-item{display:flex;align-items:center;gap:1px;font-size:11px;color:var(--text-2)}
.navigation-stats .stat-number{font-size:13px;font-weight:700}
.green{color:#52c41a}.red{color:#ff4d4f}
.repo-btn{display:inline-flex;align-items:center;justify-content:center;gap:3px;padding:1px 6px;font-size:11px;height:20px;border-radius:5px;border:1px solid var(--border);background:var(--bg-card);color:var(--text-2);text-decoration:none;transition:all .2s;box-sizing:border-box}
.repo-btn:hover{background:var(--bg-2);color:var(--primary);border-color:var(--primary)}
.nav-search-box{display:block;width:100%;margin-top:8px}
.search-input-wrapper{position:relative;display:flex;align-items:center;width:100%}
.search-input-wrapper .search-icon-prefix{position:absolute;left:10px;font-size:12px;color:var(--text-2)}
.search-input-wrapper input{width:100%;height:32px;padding:4px 28px 4px 30px;border:1px solid var(--border);border-radius:6px;font-size:12px;background:var(--bg-card);color:var(--text-1);outline:none;box-sizing:border-box;font-family:inherit}
.search-clear-btn{position:absolute;right:6px;width:20px;height:20px;font-size:10px;border:none;background:transparent;color:var(--text-2);cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0}
.search-clear-btn::after{content:'';position:absolute;inset:-10px}
.search-result-hint{font-size:10px;color:var(--text-2);margin-top:4px;display:block}
.navigation-body{display:flex;flex-direction:column;width:100%;background:var(--glass-bg-soft);border:1px solid var(--glass-border);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);border-radius:6px;overflow:hidden;box-sizing:border-box}
.navigation-left,.navigation-middle{width:100%;border-bottom:1px solid var(--border);position:relative}
.level1-nav,.level2-nav{display:flex;flex-direction:row;overflow-x:auto;overflow-y:hidden;white-space:nowrap;padding:4px 6px 6px;position:relative;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-x pan-y;gap:10px;align-items:center;scrollbar-width:none;-ms-overflow-style:none}
.level1-nav::-webkit-scrollbar,.level2-nav::-webkit-scrollbar{display:none;width:0;height:0}
.level1-nav :deep(.nav-indicator),.level2-nav :deep(.nav-indicator){position:absolute;top:0;left:0;height:28px;background:#5578f2;border-radius:999px;box-shadow:0 2px 8px rgba(85,120,242,.32);z-index:1;pointer-events:none;opacity:0;transition:opacity .2s;will-change:transform,width}
.no-subs{padding:16px;color:var(--text-2);font-size:11px;text-align:center;width:100%}
.level3-content{display:grid;grid-auto-rows:auto;gap:8px;padding:10px;grid-template-columns:repeat(4,1fr);touch-action:pan-y;transition:opacity .2s}
@media(min-width:640px){.level3-content{gap:10px;padding:12px;grid-template-columns:repeat(7,1fr)}}
@media(min-width:1024px){.level3-content{gap:12px;padding:14px;grid-template-columns:repeat(9,1fr)}}
@media(min-width:1440px){.level3-content{gap:14px;padding:14px;grid-template-columns:repeat(10,1fr)}}
.skeleton-card{aspect-ratio:1/1;background:linear-gradient(100deg,var(--bg-2) 40%,rgba(255,255,255,.55) 50%,var(--bg-2) 60%);background-size:200% 100%;border-radius:6px;animation:uiverse-shimmer 1.4s ease-in-out infinite}
@keyframes uiverse-shimmer{0%{background-position:120% 0}100%{background-position:-80% 0}}
.empty-state{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 0;color:var(--text-2)}
.empty-icon{font-size:24px;margin-bottom:8px}
.empty-title{font-size:13px;font-weight:500;margin:0}
.retry-btn{margin-top:8px;padding:4px 12px;font-size:12px;border-radius:4px;border:1px solid var(--border);background:var(--bg-card);cursor:pointer;color:var(--primary);font-family:inherit}
.load-more-trigger{grid-column:1/-1;text-align:center;padding:10px;font-size:12px;color:var(--text-2)}
.load-more-trigger.is-end{display:flex;align-items:center;justify-content:center;padding:6px 10px;gap:12px}
.load-more-trigger.is-end::before,.load-more-trigger.is-end::after{content:'';flex:1;height:1px;background:var(--border)}
/* 详情弹窗（旧站 motion.css 最终态） */
@property --beam-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.site-detail-modal{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:14px 12px;background:rgba(8,10,18,0);transition:background var(--modal-out) var(--modal-ease-in);box-sizing:border-box}
.site-detail-modal.active{background:rgba(8,10,18,.45);transition:background var(--modal-in) var(--modal-ease-out)}
.site-detail-content{position:relative;width:min(400px,100%);background:linear-gradient(to bottom,color-mix(in srgb,var(--bg-card) 100%,transparent),color-mix(in srgb,var(--bg-card) 98%,transparent));border:1px solid rgba(12,14,22,.07);border-radius:20px;box-shadow:0 18px 48px rgba(12,14,22,.18);padding:16px;color:var(--text-1);will-change:transform,opacity;box-sizing:border-box}
:global(.dark .site-detail-content){border-color:rgba(255,255,255,.07);box-shadow:0 18px 48px rgba(0,0,0,.45)}
.site-detail-content::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:2px;background:conic-gradient(from var(--beam-angle),transparent 0%,rgba(255,122,0,.25) 6%,#ff7a00 12%,#ffcc00 17%,transparent 25%,transparent 50%,rgba(56,189,248,.25) 56%,#38bdf8 62%,#5578f2 67%,transparent 75%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:beam-spin 7s linear infinite;pointer-events:none}
:global(.dark .site-detail-content::before){background:conic-gradient(from var(--beam-angle),transparent 0%,rgba(204,92,0,.25) 6%,#cc5c00 12%,#ffaa00 17%,transparent 25%,transparent 50%,rgba(14,165,233,.25) 56%,#0ea5e9 62%,#4361ee 67%,transparent 75%)}
@keyframes beam-spin{100%{--beam-angle:360deg}}
.site-detail-close::after{content:'';position:absolute;inset:-6px}
.site-detail-close{position:absolute;top:10px;right:12px;width:30px;height:30px;border:none;border-radius:50%;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;opacity:.6;padding:0;z-index:2}
.site-detail-close:hover{opacity:1}
.site-detail-head{display:flex;align-items:center;gap:14px;padding-right:28px}
.site-detail-icon{width:58px;height:58px;flex:none;align-self:center;aspect-ratio:1;object-fit:contain;padding:3px;border-radius:14px;box-sizing:border-box;border:1px solid rgba(12,14,22,.14);background:color-mix(in srgb,var(--bg-card) 72%,transparent);box-shadow:0 2px 8px rgba(12,14,22,.08)}
:global(.dark .site-detail-icon){border-color:rgba(255,255,255,.16)}
.site-detail-fallback{display:flex;align-items:center;justify-content:center;background:#5578f2;color:#fff;font-size:24px;font-weight:600}
.site-detail-titles{min-width:0;display:flex;flex-direction:column;justify-content:center}
.site-detail-titles h3{margin:0;font-size:19px;line-height:1.3;word-break:break-all}
.site-detail-invalid{color:#e5484d}
.site-detail-actions{display:flex;flex-wrap:nowrap;gap:6px;margin-top:8px}
.site-detail-open,.site-detail-copy,.site-detail-report{flex:none;display:inline-flex;align-items:center;justify-content:center;height:28px;line-height:1;box-sizing:border-box;font-size:12px;font-weight:600;padding:0 12px;border-radius:999px;border:none;white-space:nowrap;transition:transform .16s cubic-bezier(.22,1.2,.36,1),box-shadow .16s,filter .16s;-webkit-tap-highlight-color:transparent;cursor:pointer;font-family:inherit;text-decoration:none;text-align:center}
.site-detail-open{background:#5578f2;color:#fff;box-shadow:0 4px 12px rgba(85,120,242,.35)}
.site-detail-copy{background:rgba(16,185,129,.14);color:#0a9d6e}
.site-detail-report{background:rgba(229,72,77,.12);color:#e5484d}
.site-detail-open:hover,.site-detail-copy:hover,.site-detail-report:hover{transform:translateY(-2px);filter:brightness(1.06)}
.site-detail-open:hover{box-shadow:0 8px 18px rgba(85,120,242,.42)}
.site-detail-copy:hover{box-shadow:0 6px 14px rgba(16,185,129,.28)}
.site-detail-report:hover{box-shadow:0 6px 14px rgba(229,72,77,.26)}
.site-detail-open:active,.site-detail-copy:active,.site-detail-report:active{transform:translateY(0) scale(.94);filter:brightness(.97)}
.site-detail-open:focus-visible,.site-detail-copy:focus-visible,.site-detail-report:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.site-detail-open:disabled{background:rgba(120,128,145,.5);cursor:not-allowed;box-shadow:none;transform:none;filter:none}
:global(.dark .site-detail-copy){color:#34d399}
:global(.dark .site-detail-report){color:#ff8589}
.site-detail-desc{margin:12px 0 0;padding:10px 4px;border-top:1px solid rgba(120,128,145,.18);border-bottom:1px solid rgba(120,128,145,.18);text-align:center;font-size:14px;line-height:1.65;opacity:.85}
.site-detail-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:12px}
.site-detail-meta{display:flex;flex-wrap:wrap;gap:8px}
.site-detail-meta span{font-size:12px;padding:3px 10px;border-radius:999px;background:rgba(85,120,242,.12);color:#5578f2}
.site-detail-views{flex:none;font-size:12px;opacity:.55;text-align:right}
.views-num{font-weight:800;font-variant-numeric:tabular-nums}
.views-low{color:#8a93a6}.views-mid{color:#5578f2}.views-warm{color:#f59e0b}.views-hot{color:#e5484d}
@media(max-width:639px){.site-detail-modal{padding:10px 12px}.site-detail-content{padding:14px;border-radius:18px}.site-detail-head{gap:10px;padding-right:24px}.site-detail-titles h3{font-size:17px}.site-detail-desc{font-size:13px}}
@media(max-width:420px){.site-detail-icon{width:54px;height:54px}.site-detail-open,.site-detail-copy,.site-detail-report{padding:5px 8px;font-size:11px}}
@media(min-width:640px) and (max-width:1023px){.site-detail-modal{padding:18px}.site-detail-content{padding:18px;width:min(440px,100%)}}
@media(min-width:1024px){.site-detail-modal{padding:24px}.site-detail-content{padding:20px;width:min(460px,100%)}.site-detail-titles h3{font-size:20px}}
@media(prefers-reduced-motion:reduce){.skeleton-card{aspect-ratio:1/1;animation:none}.site-detail-modal{transition:none}.site-detail-content::before{animation:none}.site-detail-open,.site-detail-copy,.site-detail-report{transition:none}.site-detail-open:hover,.site-detail-copy:hover,.site-detail-report:hover,.site-detail-open:active,.site-detail-copy:active,.site-detail-report:active{transform:none}}
</style>
