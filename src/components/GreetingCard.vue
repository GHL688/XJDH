<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
// 旧站 greeting.js 复刻：时段问候+emoji、节日倒计时（xiaodi 接口+公历兜底+24h 缓存）、
// 时钟日期、摸鱼四按钮（starlink_woodenFish 键、木鱼音效、+1 飘字、震动、Alt+1~4）、后台管理入口
interface Holiday { name: string; days: number | null; icon: string; is_today: boolean; date?: string }
const now = ref(new Date())
const todayHolidays = ref<Holiday[]>([])
const nextHoliday = ref<Holiday | null>(null)
const expanded = ref(false)
const loaded = ref(false)
let clockTimer: any, holidayTimer: any, audioCtx: AudioContext | null = null

const greeting = computed(() => {
  const h = now.value.getHours()
  if (h >= 5 && h < 9) return { emoji: '🍞', text: '早上好，朋友！' }
  if (h >= 9 && h < 12) return { emoji: '☀️', text: '上午好，朋友！' }
  if (h >= 12 && h < 14) return { emoji: '🍱', text: '中午好，朋友！' }
  if (h >= 14 && h < 18) return { emoji: '🌤️', text: '下午好，朋友！' }
  if (h >= 18 && h < 22) return { emoji: '🍻', text: '晚上好，朋友！' }
  return { emoji: '🌌', text: '夜深啦，朋友早点休息！' }
})
const timeText = computed(() => now.value.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }))
const dateText = computed(() => now.value.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }))
const mainHoliday = computed(() => todayHolidays.value[0] || nextHoliday.value)
const extraHolidays = computed(() => todayHolidays.value.slice(1))

function holidayIcon(name: string) {
  const map: [string, string][] = [['春节','🧧'],['圣诞','🎄'],['中秋','🌕'],['端午','🎏'],['国庆','🇨🇳'],['元宵','🏮'],['清明','🌸'],['元旦','🎆'],['劳动','👷'],['儿童','🎈'],['情人','❤️'],['七夕','❤️'],['母亲','👨‍👩‍👧‍👦'],['父亲','👨‍👩‍👧‍👦'],['教师','👨‍🏫'],['妇女','👩'],['青年','👦'],['重阳','🌼'],['腊八','🥣'],['冬至','🥟'],['高考','📚'],['纪念日','🕯️'],['京东','🛒'],['618','🛒'],['献血','🩸'],['奥林匹克','🏅']]
  return map.find(([k]) => name.includes(k))?.[1] || '🎉'
}
function defaultHolidays(): Holiday[] {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const festivals = [
    { name: '元旦', month: 0, day: 1, icon: '🎆' }, { name: '劳动节', month: 4, day: 1, icon: '👷' },
    { name: '儿童节', month: 5, day: 1, icon: '🎈' }, { name: '教师节', month: 8, day: 10, icon: '👨‍🏫' },
    { name: '国庆节', month: 9, day: 1, icon: '🇨🇳' }, { name: '圣诞节', month: 11, day: 25, icon: '🎄' }]
  const out: Holiday[] = []
  for (const f of festivals) for (const y of [today.getFullYear(), today.getFullYear() + 1]) {
    const d = new Date(y, f.month, f.day)
    const days = Math.round((d.getTime() - today.getTime()) / 86400000)
    if (days >= 0) out.push({ name: f.name, days, icon: f.icon, is_today: days === 0, date: `${y}-${String(f.month + 1).padStart(2, '0')}-${String(f.day).padStart(2, '0')}` })
  }
  out.sort((a, b) => (a.days ?? 0) - (b.days ?? 0))
  return out.length ? out : [{ name: '元旦', days: null, icon: '🎆', is_today: false }]
}
async function loadHolidayData(): Promise<Holiday[]> {
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 5000)
    const r = await fetch('https://xiaodi.ykxbl.top/Api/dsr.php?n=30', { signal: ctrl.signal })
    clearTimeout(t)
    const data = await r.json()
    if (data?.code === 0 && data.data?.length) return data.data.map((item: any) => ({
      name: item.title, days: item.countdown, icon: holidayIcon(item.title),
      is_today: item.is_today || false, date: item.date }))
    return defaultHolidays()
  } catch { return defaultHolidays() }
}
async function setupHoliday() {
  const holidays = await loadHolidayData()
  const todayStr = new Date().toISOString().slice(0, 10)
  todayHolidays.value = holidays.filter(h => h.is_today || (h.date === todayStr && h.days === 0))
  nextHoliday.value = todayHolidays.value.length ? null
    : holidays.filter(h => (h.days ?? 0) > 0).sort((a, b) => (a.days ?? 0) - (b.days ?? 0))[0] || null
  expanded.value = false; loaded.value = true
  try { localStorage.setItem('holidayDataCache', JSON.stringify({ todayHolidays: todayHolidays.value, nextHoliday: nextHoliday.value, timestamp: Date.now(), expiresAt: Date.now() + 86400000 })) } catch {}
}

// 摸鱼计数：键名与旧站一致 starlink_woodenFish；预览期 fish_counts 有值则迁入
type FishType = 'merit' | 'luck' | 'wealth' | 'health'
const fish = ref<Record<FishType, number>>({ merit: 0, luck: 0, wealth: 0, health: 0 })
function loadFish() {
  try {
    let raw = localStorage.getItem('starlink_woodenFish')
    if (!raw) {
      const legacy = localStorage.getItem('fish_counts')
      if (legacy) { const v = JSON.parse(legacy); raw = JSON.stringify({ merit: v.merit || 0, luck: v.luck || 0, wealth: v.wealth || 0, health: v.health || 0, lastUpdate: new Date().toDateString() }); localStorage.setItem('starlink_woodenFish', raw) }
    }
    const data = raw ? JSON.parse(raw) : { merit: 0, luck: 0, wealth: 0, health: 0, lastUpdate: new Date().toDateString() }
    if (data.lastUpdate !== new Date().toDateString()) { data.lastUpdate = new Date().toDateString(); localStorage.setItem('starlink_woodenFish', JSON.stringify(data)) }
    fish.value = { merit: data.merit || 0, luck: data.luck || 0, wealth: data.wealth || 0, health: data.health || 0 }
  } catch {}
}
function playSound() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
    if (audioCtx.state === 'suspended') audioCtx.resume()
    const t = audioCtx.currentTime
    const gain = audioCtx.createGain(); gain.connect(audioCtx.destination)
    gain.gain.setValueAtTime(0.3, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1)
    const o1 = audioCtx.createOscillator(); o1.type = 'sine'
    o1.frequency.setValueAtTime(800, t); o1.frequency.exponentialRampToValueAtTime(400, t + 0.02); o1.connect(gain)
    const o2 = audioCtx.createOscillator(); o2.type = 'triangle'
    o2.frequency.setValueAtTime(1200, t); o2.frequency.exponentialRampToValueAtTime(600, t + 0.03); o2.connect(gain)
    o1.start(t); o2.start(t); o1.stop(t + 0.1); o2.stop(t + 0.1)
  } catch {}
}
const fishMeta: { type: FishType; label: string; icon: string; color: string }[] = [
  { type: 'merit', label: '功德', icon: 'fas fa-hands-praying', color: '#70c1ff' },
  { type: 'luck', label: '幸运', icon: 'fas fa-clover', color: '#ff9e9e' },
  { type: 'wealth', label: '财富', icon: 'fas fa-coins', color: '#ffd670' },
  { type: 'health', label: '健康', icon: 'fas fa-heart', color: '#8ddf8d' }]
function tapFish(type: FishType, el?: HTMLElement) {
  playSound()
  fish.value[type]++
  try {
    const data = JSON.parse(localStorage.getItem('starlink_woodenFish') || '{}')
    data[type] = fish.value[type]; localStorage.setItem('starlink_woodenFish', JSON.stringify(data))
  } catch {}
  if (navigator.vibrate) navigator.vibrate(20)
  if (el) showEffect(type, el)
}
function showEffect(type: FishType, el: HTMLElement) {
  const meta = fishMeta.find(m => m.type === type)!
  const rect = el.getBoundingClientRect()
  const div = document.createElement('div')
  div.textContent = `${meta.label}+1`; div.className = 'fish-effect'
  div.style.cssText = `position:fixed;color:${meta.color};font-weight:800;pointer-events:none;z-index:1000;animation:floatUp 1.2s ease-out forwards;font-size:16px;top:${rect.top + rect.height / 2 + (Math.random() - 0.5) * 10}px;left:${rect.left + rect.width / 2 + (Math.random() - 0.5) * 30}px;transform:translate(-50%,-50%);text-shadow:0 0 8px rgba(255,255,255,.8),0 0 16px ${meta.color}80,0 0 24px ${meta.color}40;opacity:0;white-space:nowrap;background:rgba(255,255,255,.9);padding:4px 8px;border-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,.2)`
  document.body.appendChild(div); div.offsetHeight; div.style.opacity = '1'
  setTimeout(() => div.remove(), 1200)
}
function onKey(e: KeyboardEvent) {
  if (!e.altKey) return
  const type = ({ '1': 'merit', '2': 'luck', '3': 'wealth', '4': 'health' } as Record<string, FishType>)[e.key]
  if (!type) return
  const btn = document.querySelector<HTMLElement>(`.fish-btn[data-type="${type}"]`)
  tapFish(type, btn || undefined)
}
onMounted(() => {
  loadFish(); setupHoliday()
  clockTimer = setInterval(() => now.value = new Date(), 1000)
  holidayTimer = setInterval(() => {
    try {
      const cache = JSON.parse(localStorage.getItem('holidayDataCache') || 'null')
      const today = new Date(); today.setHours(0, 0, 0, 0)
      if (!cache || (cache.timestamp && today.getTime() > new Date(cache.timestamp).setHours(0, 0, 0, 0)) || cache.expiresAt - Date.now() < 600000) setupHoliday()
    } catch { setupHoliday() }
  }, 5 * 60 * 1000)
  document.addEventListener('keydown', onKey)
})
onUnmounted(() => { clearInterval(clockTimer); clearInterval(holidayTimer); document.removeEventListener('keydown', onKey); audioCtx?.close().catch(() => {}) })
</script>
<template>
<section class="greeting-section"><div class="container">
  <div class="greeting-main-card">
    <div class="greeting-top-row">
      <div class="greeting-left-card">
        <div class="greeting-text"><p id="greeting"><span class="greeting-emoji">{{ greeting.emoji }}</span> <span class="greeting-text-content">{{ greeting.text }}</span></p></div>
        <div class="primary-holiday-container">
          <div id="primaryHolidayContainer" class="primary-holiday">
            <template v-if="mainHoliday">
              <span class="holiday-icon">{{ mainHoliday.icon }}</span>
              <span class="holiday-name">{{ mainHoliday.name }}</span>
              <span class="holiday-countdown num" :class="{ 'active-countdown': mainHoliday.days === 0 }">{{ mainHoliday.days === 0 ? '今日' : mainHoliday.days !== null ? `${mainHoliday.days}天` : '计算中...' }}</span>
            </template>
            <template v-else-if="loaded"><span class="holiday-icon">🎉</span> 暂无节日信息</template>
          </div>
        </div>
      </div>
      <div class="datetime" id="datetime">
        <div class="datetime-row">
          <button v-if="extraHolidays.length" id="expandHolidayBtn" class="expand-holiday-btn" @click.stop="expanded = !expanded">{{ expanded ? '收起' : '展开' }}</button>
          <div id="currentTime" class="num">{{ timeText }}</div>
        </div>
        <div id="currentDate">{{ dateText }}</div>
      </div>
    </div>
    <div v-if="extraHolidays.length && expanded" id="secondaryHolidaysList" class="secondary-holidays-list">
      <div v-for="h in extraHolidays" :key="h.name" class="secondary-holiday-item"><span class="secondary-name">{{ h.name }}</span></div>
    </div>
    <div class="fish-section">
      <button v-for="m in fishMeta" :key="m.type" class="fish-btn" :data-type="m.type" :aria-label="m.label"
        @click="tapFish(m.type, $event.currentTarget as HTMLElement)">
        <i :class="m.icon"></i><span class="fish-count num">{{ fish[m.type] }}</span>
      </button>
    </div>
  </div>
  <a href="https://xjdh688.ccwu.cc/admin" class="bookmark-btn" aria-label="后台管理" target="_blank" rel="noopener noreferrer">
    <i class="fas fa-cog"></i><span>后台管理</span>
  </a>
</div></section>
</template>
<style scoped>
.container{width:100%;max-width:1000px;margin:0 auto;padding:0 12px;box-sizing:border-box}
@media(min-width:576px){.container{padding:0 16px}}
@media(min-width:768px){.container{padding:0 20px}}
@media(min-width:992px){.container{padding:0 24px}}
@media(min-width:1200px){.container{padding:0 28px}}
.greeting-section{margin-bottom:12px}
.greeting-main-card{background:var(--glass-bg-soft);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);border-radius:12px;border:1px solid var(--border);padding:12px;display:flex;flex-direction:column;gap:12px;overflow:hidden}
.greeting-top-row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:nowrap}
.greeting-left-card{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.greeting-text #greeting{font-size:1.5rem;font-weight:700;color:var(--text-1);margin:0;letter-spacing:.02em;display:inline-block}
.greeting-emoji{display:inline-block;margin-right:6px;color:var(--primary)}
.greeting-text-content{color:var(--text-1);font-weight:700}
.primary-holiday-container{display:flex;align-items:center;min-width:0;width:100%}
.primary-holiday{display:inline-flex;align-items:center;gap:6px;font-size:1.5rem;min-width:0;max-width:100%;flex-wrap:nowrap}
.holiday-icon{font-size:1em;flex-shrink:0}
.holiday-name{font-weight:600;color:var(--text-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
.holiday-countdown{background:rgba(67,97,238,.15);padding:2px 8px;border-radius:20px;font-size:.7em;font-weight:600;color:var(--primary);display:inline-block;white-space:nowrap;flex-shrink:0}
.holiday-countdown.active-countdown{background:#10b981;color:#fff}
.secondary-holidays-list{display:flex;flex-wrap:wrap;gap:8px;width:100%}
.secondary-holiday-item{display:inline-flex;align-items:center;gap:4px;background:rgba(67,97,238,.08);padding:4px 10px;border-radius:20px;font-size:11px;color:var(--text-1);max-width:100%;flex-shrink:0}
.datetime{background:var(--bg-card);padding:16px 20px;border-radius:8px;border:1px solid var(--border);box-shadow:0 2px 4px rgba(0,0,0,.05);display:flex;flex-direction:column;gap:8px;min-width:160px;flex-shrink:0}
:global(.dark .datetime){background:var(--bg-2)}
.datetime-row{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:nowrap;gap:8px}
.expand-holiday-btn{background:transparent;border:1px solid var(--border);padding:2px 8px;border-radius:10px;font-size:10px;cursor:pointer;color:var(--primary);transition:all .2s;white-space:nowrap;flex-shrink:0;line-height:1.5}
.expand-holiday-btn:hover{background:rgba(67,97,238,.1);border-color:var(--primary)}
#currentTime{font-size:1.4rem;font-weight:700;color:var(--primary);font-variant-numeric:tabular-nums;white-space:nowrap;margin-left:auto;text-align:right}
#currentDate{font-size:.9rem;color:var(--text-2);display:flex;align-items:center;gap:4px;text-align:right;font-weight:500;justify-content:flex-end}
.fish-section{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:4px}
.fish-btn{position:relative;display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:var(--bg-card);border:1px solid var(--border);border-radius:8px;cursor:pointer;transition:transform .2s ease,box-shadow .2s ease;min-height:44px;overflow:visible;user-select:none;box-shadow:0 2px 4px rgba(0,0,0,.05)}
.fish-btn:active{transform:scale(.95)}
.fish-btn:hover{transform:translateY(-2px);box-shadow:0 4px 8px rgba(0,0,0,.1)}
.fish-btn[data-type="merit"]{color:#70c1ff;border-color:rgba(112,193,255,.3)}
.fish-btn[data-type="luck"]{color:#ff9e9e;border-color:rgba(255,158,158,.3)}
.fish-btn[data-type="wealth"]{color:#FFB600;border-color:rgba(255,214,112,.3)}
.fish-btn[data-type="health"]{color:#8ddf8d;border-color:rgba(141,223,141,.3)}
.fish-btn i{font-size:16px;transition:transform .2s ease;filter:drop-shadow(0 1px 2px rgba(0,0,0,.1))}
.fish-btn:hover i{transform:scale(1.05) translateY(-1px);filter:drop-shadow(0 2px 4px rgba(0,0,0,.2))}
.fish-count{font-size:.9rem;font-weight:700;background:rgba(0,0,0,.05);padding:2px 6px;border-radius:6px;min-width:26px;text-align:center;transition:all .2s ease;color:var(--text-1)}
:global(.dark .fish-btn){background:var(--bg-2)}
:global(.dark .fish-count){background:rgba(255,255,255,.1)}
:global(.dark .holiday-countdown){background:rgba(123,156,255,.2);color:#7b9cff}
:global(.dark .holiday-countdown.active-countdown){background:#10b981;color:#fff}
:global(.dark .expand-holiday-btn){color:#7b9cff}
:global(.dark .secondary-holiday-item){background:rgba(123,156,255,.15)}
.bookmark-btn{display:flex;align-items:center;justify-content:center;gap:8px;background:var(--bg-card);border:1px solid var(--border);border-radius:8px;padding:12px 16px;text-decoration:none;color:#9575CD;width:100%;font-size:13px;font-weight:500;margin-top:12px;transition:all .2s ease;box-sizing:border-box}
.bookmark-btn:hover{background:var(--bg-2)}
.bookmark-btn i{font-size:16px}
:global(.dark .bookmark-btn){background:var(--bg-2);color:#a78bfa}
@media(max-width:768px){.greeting-main-card{padding:10px;gap:10px}.greeting-top-row{gap:8px}.greeting-text #greeting{font-size:1.2rem}.primary-holiday{font-size:1.2rem}.datetime{padding:10px 14px;gap:6px;min-width:135px}#currentTime{font-size:1.15rem}#currentDate{font-size:.8rem}.expand-holiday-btn{font-size:9px;padding:2px 6px}.fish-section{gap:8px}.fish-btn{padding:6px 8px;min-height:40px}.fish-btn i{font-size:14px}.fish-count{font-size:.8rem}}
@media(max-width:480px){.greeting-main-card{padding:8px;gap:8px}.greeting-text #greeting{font-size:1.1rem}.primary-holiday{font-size:1.1rem}.datetime{padding:8px 10px;gap:5px;min-width:120px}#currentTime{font-size:1.05rem}#currentDate{font-size:.75rem}.expand-holiday-btn{font-size:8px;padding:2px 4px}.fish-section{gap:6px}.fish-btn{padding:4px 6px;min-height:36px}.fish-btn i{font-size:13px}.fish-count{font-size:.75rem;min-width:22px}.bookmark-btn{padding:10px;font-size:12px}}
</style>
<style>
@keyframes floatUp{from{opacity:1;transform:translate(-50%,-50%) scale(1)}to{opacity:0;transform:translate(-50%,-100px) scale(1.3)}}
.fish-effect{animation:floatUp 1.2s ease-out forwards;z-index:1000;pointer-events:none}
</style>
