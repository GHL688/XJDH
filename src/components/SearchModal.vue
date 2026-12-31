<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { apiBase } from '../api/client'

// 对照旧站 js/modules/search.js + css/modules/search.css 一模一样迁移
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()

// 国内直连有效的引擎组合；谷歌国内打不开旧站已移除
const engines = [
  { key: 'bing', label: '必应', url: 'https://cn.bing.com/search?q=', icon: 'fab fa-microsoft' },
  { key: 'baidu', label: '百度', url: 'https://www.baidu.com/s?wd=', icon: 'fas fa-paw' },
  { key: 'sogou', label: '搜狗', url: 'https://www.sogou.com/web?query=', icon: 'fas fa-magnifying-glass' },
  { key: '360', label: '360', url: 'https://www.so.com/s?q=', icon: 'fas fa-shield-alt' },
  { key: 'douyin', label: '抖音', url: 'https://www.douyin.com/search/', icon: 'fas fa-music' },
  { key: 'bilibili', label: 'B站', url: 'https://search.bilibili.com/all?keyword=', icon: 'fab fa-bilibili' },
]
const MAX_HISTORY = 20

// 旧站 Storage 前缀 starlink_；兼容旧版无前缀 key 与 Vue 早期 search_history
function loadSetting<T>(key: string, def: T): T {
  if (typeof localStorage === 'undefined') return def
  try {
    const raw = localStorage.getItem('starlink_' + key)
    if (raw !== null) return JSON.parse(raw)
    const legacy = localStorage.getItem(key)
    if (legacy !== null) { const v = JSON.parse(legacy); saveSetting(key, v); return v }
  } catch {}
  return def
}
function saveSetting(key: string, value: unknown) {
  try { localStorage.setItem('starlink_' + key, JSON.stringify(value)) } catch {}
}
function loadHistory(): string[] {
  const h = loadSetting<string[]>('searchHistory2', [])
  if (Array.isArray(h) && h.length) return h.slice(0, MAX_HISTORY)
  // Vue 早期版本写的是 search_history，迁入旧站键名不丢记录
  try {
    const old = JSON.parse(localStorage.getItem('search_history') || '[]')
    if (Array.isArray(old) && old.length) { const v = old.slice(0, MAX_HISTORY); saveSetting('searchHistory2', v); return v }
  } catch {}
  return Array.isArray(h) ? h : []
}
function loadEngine(): string {
  let e = loadSetting<string>('currentEngine2', 'bing')
  // 老用户存的引擎可能已下线（如 google），兜底迁移到必应
  if (!engines.some(x => x.key === e)) { e = 'bing'; saveSetting('currentEngine2', 'bing') }
  return e
}

const query = ref('')
const engine = ref(loadEngine())
const history = ref<string[]>(loadHistory())
const suggest = ref<string[]>([])
const related = ref<string[]>([])
const dropdownOpen = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)
const currentEngine = computed(() => engines.find(e => e.key === engine.value) || engines[0])

let suggestTimer: any = null
let suggestAbort: AbortController | null = null
let suggestSeq = 0

function clearSuggestions() {
  suggestSeq++
  if (suggestTimer) { clearTimeout(suggestTimer); suggestTimer = null }
  if (suggestAbort) { suggestAbort.abort(); suggestAbort = null }
  suggest.value = []; related.value = []
}
function close() { clearSuggestions(); dropdownOpen.value = false; emit('close') }

watch(() => props.open, async (open) => {
  if (open) {
    query.value = ''
    history.value = loadHistory()
    engine.value = loadEngine()
    clearSuggestions(); dropdownOpen.value = false
    await nextTick()
    // 等弹窗 visibility 过渡开始后再聚焦，否则浏览器拒绝聚焦隐藏元素
    setTimeout(() => { if (props.open) inputEl.value?.focus() }, 60)
  } else {
    clearSuggestions(); dropdownOpen.value = false
  }
}, { immediate: true })

function setEngine(key: string) {
  engine.value = key
  saveSetting('currentEngine2', key)
  dropdownOpen.value = false
  inputEl.value?.focus()
}
function removeHistory(q: string) {
  history.value = history.value.filter(x => x !== q)
  saveSetting('searchHistory2', history.value)
}
function clearHistory() {
  history.value = []
  saveSetting('searchHistory2', [])
}
function submitSearch(q = query.value) {
  const text = q.trim()
  if (!text) return
  window.open(currentEngine.value.url + encodeURIComponent(text), '_blank')
  history.value = [text, ...history.value.filter(x => x !== text)].slice(0, MAX_HISTORY)
  saveSetting('searchHistory2', history.value)
  close()
}

async function fetchSuggestions(type: string, q: string, signal: AbortSignal): Promise<string[]> {
  try {
    const resp = await fetch(`${apiBase()}/search/${type}?q=${encodeURIComponent(q)}`, { signal })
    const data = await resp.json()
    return data.code === 200 && Array.isArray(data.data) ? data.data : []
  } catch (e: any) {
    if (e?.name === 'AbortError') throw e
    return []
  }
}
// 百度联想 JSONP：国内直连快；后端 apihz 上游常需3-8秒只作兜底
function fetchBaiduSuggestions(q: string): Promise<string[]> {
  return new Promise(resolve => {
    const cb = '__xjdhSuggest' + Date.now() + Math.floor(Math.random() * 1e6)
    const script = document.createElement('script')
    let done = false
    const finish = (words: any) => {
      if (done) return; done = true
      delete (window as any)[cb]; script.remove()
      resolve(Array.isArray(words) ? words.filter(w => typeof w === 'string' && w.trim()).slice(0, 10) : [])
    }
    ;(window as any)[cb] = (data: any) => finish(data && data.s)
    script.charset = 'gb2312'
    script.src = 'https://suggestion.baidu.com/su?wd=' + encodeURIComponent(q) + '&cb=' + cb
    script.onerror = () => finish([])
    setTimeout(() => finish([]), 3000)
    document.head.appendChild(script)
  })
}
function onQuery() {
  const q = query.value.trim()
  if (!q) { clearSuggestions(); return }
  // 输入即作废上一轮：旧响应（尤其不可取消的百度 JSONP）不得串话渲染
  const seq = ++suggestSeq
  clearTimeout(suggestTimer)
  if (suggestAbort) { suggestAbort.abort(); suggestAbort = null }
  const isStale = (signal?: AbortSignal) => seq !== suggestSeq || !props.open
    || (signal && signal.aborted) || query.value.trim() !== q
  suggestTimer = setTimeout(async () => {
    if (seq !== suggestSeq) return
    const controller = new AbortController()
    suggestAbort = controller
    const signal = controller.signal
    try {
      // 联想先到先显示，相关搜索慢就后补，不再等两个都回来
      let words = await fetchBaiduSuggestions(q)
      if (!words.length && !isStale(signal)) words = await fetchSuggestions('suggest', q, signal)
      if (isStale(signal)) return
      if (words.length) { suggest.value = words; related.value = [] }
      const rel = await fetchSuggestions('related', q, signal)
      if (isStale(signal)) return
      if (words.length || rel.length) { suggest.value = words; related.value = rel }
    } catch {
      // 取消/过期静默，不渲染、不提示
    } finally {
      if (suggestAbort === controller) suggestAbort = null
    }
  }, 200)
}

function onKeydown(e: KeyboardEvent) { if (e.key === 'Escape' && props.open) close() }
function onDocClick() { if (dropdownOpen.value) dropdownOpen.value = false }
onMounted(() => { document.addEventListener('keydown', onKeydown); document.addEventListener('click', onDocClick) })
onUnmounted(() => { document.removeEventListener('keydown', onKeydown); document.removeEventListener('click', onDocClick); clearSuggestions() })
</script>
<template>
<div class="search-modal" :class="{ active: open }" @click.self="close">
  <div class="modal-content" role="dialog" aria-modal="true" aria-label="搜索">
    <div class="search-bar">
      <button class="engine-trigger-btn" title="选择搜索引擎" @click.stop="dropdownOpen = !dropdownOpen"><i :class="currentEngine.icon"></i></button>
      <input aria-label="搜索内容" ref="inputEl" v-model="query" type="text" class="search-input" placeholder="输入搜索内容..." autocomplete="off" @input="onQuery" @keydown.enter="submitSearch()">
      <button class="search-submit-btn" @click="submitSearch()">搜索</button>
    </div>
    <div class="engine-dropdown" :class="{ active: dropdownOpen }">
      <div v-for="eng in engines" :key="eng.key" class="engine-dropdown-item" :class="{ active: eng.key === engine }" @click.stop="setEngine(eng.key)"><i :class="eng.icon"></i> {{ eng.label }}</div>
    </div>
    <div class="suggestions" :class="{ active: suggest.length || related.length }">
      <div v-for="s in suggest" :key="'s-' + s" class="suggestion-item" @click="submitSearch(s)">{{ s }}</div>
      <template v-if="related.length">
        <div class="related-title">— 相关搜索 —</div>
        <div v-for="r in related" :key="'r-' + r" class="suggestion-item related-item" @click="submitSearch(r)">{{ r }}</div>
      </template>
    </div>
    <div v-show="!query.trim()" class="history-panel">
      <div class="history-title"><span>历史记录</span><span class="clear-history-btn" @click="clearHistory">清除</span></div>
      <div v-if="!history.length" class="history-empty">暂无搜索记录</div>
      <div v-for="h in history" :key="h" class="history-item">
        <span class="history-text" @click="submitSearch(h)">{{ h }}</span>
        <i class="fas fa-times delete-history" @click.stop="removeHistory(h)"></i>
      </div>
    </div>
  </div>
</div>
</template>
<style scoped>
/* 旧站 css/modules/search.css 原样，变量名映射到 Vue tokens */
.search-modal{position:fixed;top:0;left:0;width:100%;height:100%;z-index:10002;background:rgba(0,0,0,.4);visibility:hidden;opacity:0;pointer-events:none;transition:opacity var(--pop-in) var(--modal-ease-out),visibility var(--pop-in);display:flex;align-items:flex-start;justify-content:center;padding:calc(50px + 8vh) 12px 12px;box-sizing:border-box}
.search-modal.active{visibility:visible;opacity:1;pointer-events:auto}
.modal-content{width:100%;max-width:500px;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:10px;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.15);transform:scale(.96);opacity:0;transition:transform .12s var(--modal-ease-in),opacity .12s var(--modal-ease-in);will-change:transform;box-sizing:border-box;position:relative}
.search-modal.active .modal-content{transform:scale(1);opacity:1;transition:transform var(--pop-in) var(--modal-ease-out),opacity var(--pop-in) var(--modal-ease-out)}
.search-bar{display:flex;align-items:center;gap:6px;margin-bottom:10px;position:relative}
.engine-trigger-btn{width:34px;height:34px;border:1px solid var(--border);border-radius:6px;background:var(--bg-2);color:var(--text-2);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .2s;flex-shrink:0;padding:0}
.engine-trigger-btn:hover{border-color:var(--primary);color:var(--primary)}
.engine-trigger-btn i{font-size:14px}
.search-input{flex:1;min-width:0;border:1px solid var(--border);border-radius:6px;padding:0 12px;font-size:13px;background:var(--bg-card);color:var(--text-1);outline:none;transition:border .2s;height:34px;box-sizing:border-box}
.search-input:focus{border-color:var(--primary);box-shadow:0 0 0 2px rgba(67,97,238,.1)}
.search-submit-btn{padding:0 16px;background:var(--primary);color:#fff;border:none;border-radius:6px;font-size:13px;font-weight:500;cursor:pointer;transition:background .2s;white-space:nowrap;height:34px}
.search-submit-btn:hover{background:#3a0ca3}
.engine-dropdown{position:absolute;top:52px;left:12px;width:160px;background:var(--glass-bg);border:1px solid var(--glass-border);transform-origin:top left;border-radius:6px;box-shadow:0 6px 16px rgba(0,0,0,.1);z-index:100;max-height:200px;overflow-y:auto;visibility:hidden;opacity:0;transform:translateY(-6px) scale(.95);transition:opacity var(--pop-in) var(--modal-ease-out),transform var(--pop-in) var(--modal-ease-out),visibility var(--pop-in);pointer-events:none}
.engine-dropdown.active{visibility:visible;opacity:1;pointer-events:auto;transform:translateY(0) scale(1)}
.engine-dropdown-item{display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:12px;color:var(--text-1);cursor:pointer;transition:background .15s}
.engine-dropdown-item:hover{background:var(--bg-2)}
.engine-dropdown-item.active{background:rgba(67,97,238,.08);color:var(--primary);font-weight:500}
.engine-dropdown-item i{width:16px;text-align:center;color:var(--text-2);font-size:12px}
.suggestions{max-height:180px;overflow-y:auto;border:1px solid var(--border);border-radius:6px;margin:6px 0;visibility:hidden;opacity:0;transition:all .2s;background:var(--bg-card)}
.suggestions.active{visibility:visible;opacity:1}
.suggestion-item{padding:8px 12px;font-size:12px;color:var(--text-1);cursor:pointer;border-bottom:1px solid var(--border);transition:background .15s;animation:suggestion-in .25s ease both}
@keyframes suggestion-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.suggestion-item:nth-child(2){animation-delay:.03s}.suggestion-item:nth-child(3){animation-delay:.06s}.suggestion-item:nth-child(4){animation-delay:.09s}.suggestion-item:nth-child(5){animation-delay:.12s}.suggestion-item:nth-child(6){animation-delay:.15s}.suggestion-item:nth-child(n+7){animation-delay:.18s}
@media(prefers-reduced-motion:reduce){.suggestion-item{animation:none}}
.suggestion-item:last-child{border-bottom:none}
.suggestion-item:hover{background:var(--bg-2)}
.related-title{text-align:center;color:var(--text-2);font-size:11px;padding:10px 0 6px;letter-spacing:1px;opacity:.8}
.history-panel{margin-top:6px;padding:10px;background:var(--bg-2);border-radius:6px;max-height:180px;overflow-y:auto}
.history-title{display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:600;color:var(--text-2);margin-bottom:6px}
.clear-history-btn{cursor:pointer;color:var(--primary);font-size:11px}
.history-item{display:flex;justify-content:space-between;align-items:center;padding:6px;border-radius:4px;cursor:pointer;font-size:12px;color:var(--text-1);transition:background .1s}
.history-item:hover{background:var(--bg-card)}
.history-text{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.delete-history{color:var(--text-2);padding:4px;border-radius:4px;transition:all .15s;font-size:11px}
.delete-history:hover{color:#ef4444;background:rgba(239,68,68,.1)}
.history-empty{text-align:center;color:var(--text-2);font-size:12px;padding:10px 0;margin:0}
</style>
