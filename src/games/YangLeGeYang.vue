<script setup lang="ts">
// 羊了个羊（原创实现）：多层叠牌 + 7 格槽三消 + 关卡系统。
// 可解性构造：先定位置与层级，再按层级从高到低把牌每 3 张分为一组赋同一图案。
// 依此顺序取牌时，上层已清空、组内三张同图案入槽即消除，故必然存在解。
// 关卡：共 100 关，牌数/层数/图案种类随关卡递进；过关自动进入下一关，
// 失败重开本关；100 关通关结算后可再来一轮。进度与奖杯存本机 localStorage，刷新续玩当前关。
import { computed, onBeforeUnmount, ref } from 'vue'
import { useHead } from '@unhead/vue'

useHead({ title: '羊了个羊 - 星聚导航', meta: [{ name: 'description', content: '多层叠牌三消闯关小游戏' }] })

interface Card { id: number; pattern: string; x: number; y: number; layer: number; gone: boolean }

const PATTERNS = ['🐑', '🌿', '🍎', '⭐', '🌸', '🍇', '🔔', '🧶', '🍄', '🌙', '🍓', '🐝']
const SLOT_MAX = 7
const SAVE_KEY = 'starlink_yang_progress'

const MAX_LEVEL = 100
// 100 关难度曲线：总牌数 36 → 108（约每 4 关 +3），层数 3 → 6（11/26/46 关升层），
// 图案 6 → 12 种（约每 14 关 +1）；各层牌数按自下而上递减权重分配，均为 3 的倍数。
function levelConfig(l: number) {
  const total = 36 + Math.round(((l - 1) / (MAX_LEVEL - 1)) * 24) * 3
  const layerCount = l <= 10 ? 3 : l <= 25 ? 4 : l <= 45 ? 5 : 6
  const units = total / 3
  const weights = Array.from({ length: layerCount }, (_, i) => 1 - i * 0.07)
  const wSum = weights.reduce((a, b) => a + b, 0)
  const raw = weights.map(w => (units * w) / wSum)
  const alloc = raw.map(r => Math.floor(r))
  let rest = units - alloc.reduce((a, b) => a + b, 0)
  const byFrac = raw.map((r, i) => ({ i, f: r - Math.floor(r) })).sort((a, b) => b.f - a.f)
  for (const { i } of byFrac) { if (rest <= 0) break; alloc[i]++; rest-- }
  const layers = alloc.map(u => u * 3)
  const patternCount = Math.min(6 + Math.floor((l - 1) / 14), PATTERNS.length)
  // 道具每关重置：第 30 关起移出 +1
  const props = { undo: 3, moveOut: l >= 30 ? 2 : 1, shuffle: 2, hint: 1 }
  return { layers, patternCount, props }
}

function loadSave(): { level: number; trophies: number; bestLevel: number } {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')
    return {
      level: Math.min(MAX_LEVEL, Math.max(1, Math.floor(s.level) || 1)),
      trophies: Math.max(0, Math.floor(s.trophies) || 0),
      bestLevel: Math.min(MAX_LEVEL, Math.max(1, Math.floor(s.bestLevel) || 1)),
    }
  } catch { return { level: 1, trophies: 0, bestLevel: 1 } }
}
const save = loadSave()
const level = ref(save.level)
const trophies = ref(save.trophies)
const bestLevel = ref(Math.max(save.bestLevel, save.level))
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: level.value, trophies: trophies.value, bestLevel: bestLevel.value })) } catch { /* 隐私模式等忽略 */ }
}

const cards = ref<Card[]>([])
const slot = ref<Card[]>([])
const stash = ref<Card[]>([])
const state = ref<'playing' | 'won' | 'lost'>('playing')
const propsLeft = ref({ moveOut: 1, undo: 3, shuffle: 2, hint: 1 })
const steps = ref(0)
const eliminated = ref(0)
const hintId = ref<number | null>(null)
const seconds = ref(0)
const countdown = ref(0) // 过关后自动进下一关倒计时（秒）
const eliminating = ref<Set<number>>(new Set())
const entered = ref(false) // 入场动画播完后摘除 animation，防后续 class 变化重播淡入闪烁
let timer: number | undefined
let nextTimer: number | undefined
let elimTimer: number | undefined
let enterTimer: number | undefined
let nextId = 1
// 撤回快照：只记录取牌动作前的局面（道具次数不回退）
interface Snap { goneIds: number[]; slotIds: number[]; stashIds: number[] }
const history = ref<Snap[]>([])

function shuffleArr<T>(a: T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

// 位置：6 列 × 7 行网格，奇偶层错开半格形成遮挡；同层不重叠
function layerPositions(count: number, layer: number): { x: number; y: number }[] {
  const cells: { x: number; y: number }[] = []
  const off = layer % 2 === 0 ? 0 : 7.6
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 6; col++)
      cells.push({ x: 1.5 + col * 15.2 + off * 0.55, y: 1 + row * 13.2 + (layer % 2) * 4 })
  return shuffleArr(cells).slice(0, count).map(p => ({
    x: Math.min(83, Math.max(0.5, p.x + (Math.random() * 2 - 1))),
    y: Math.min(86, Math.max(0.5, p.y + (Math.random() * 0.8 - 0.4))),
  }))
}

// 按层从高到低每 3 张同图案赋值（开局与洗牌共用，保证可解）
function assignPatterns(list: Card[]) {
  const alive = list.filter(c => !c.gone).sort((a, b) => b.layer - a.layer || a.id - b.id)
  const order = shuffleArr(PATTERNS.slice(0, levelConfig(level.value).patternCount))
  alive.forEach((c, i) => { c.pattern = order[Math.floor(i / 3) % order.length] })
}

function startLevel(l: number) {
  l = Math.min(MAX_LEVEL, Math.max(1, l))
  level.value = l
  bestLevel.value = Math.max(bestLevel.value, l)
  persist()
  const cfg = levelConfig(l)
  const list: Card[] = []
  cfg.layers.forEach((count, layer) => {
    for (const p of layerPositions(count, layer))
      list.push({ id: nextId++, pattern: '', x: p.x, y: p.y, layer, gone: false })
  })
  assignPatterns(list)
  cards.value = list
  slot.value = []
  stash.value = []
  history.value = []
  propsLeft.value = { ...cfg.props }
  steps.value = 0
  eliminated.value = 0
  hintId.value = null
  eliminating.value = new Set()
  state.value = 'playing'
  seconds.value = 0
  countdown.value = 0
  window.clearInterval(timer)
  window.clearInterval(nextTimer)
  window.clearTimeout(elimTimer)
  window.clearTimeout(enterTimer)
  entered.value = false
  enterTimer = window.setTimeout(() => { entered.value = true }, 650)
  timer = window.setInterval(() => { if (state.value === 'playing') seconds.value++ }, 1000)
}

function nextLevel() { startLevel(level.value + 1) }
function resetProgress() {
  trophies.value = 0
  bestLevel.value = 1
  startLevel(1)
}

const remaining = computed(() => cards.value.filter(c => !c.gone).length)
const CARD_W = 14.8, CARD_H = 12.5 // 与样式中牌面百分比尺寸对应（board 为近方形）
function isBlocked(c: Card): boolean {
  return cards.value.some(o => !o.gone && o.layer > c.layer &&
    Math.abs(o.x - c.x) < CARD_W - 2.5 && Math.abs(o.y - c.y) < CARD_H - 2.5)
}
const blockedIds = computed(() => new Set(cards.value.filter(c => !c.gone && isBlocked(c)).map(c => c.id)))
const locked = computed(() => state.value !== 'playing' || eliminating.value.size > 0)

function snapshot() {
  history.value.push({
    goneIds: cards.value.filter(c => c.gone).map(c => c.id),
    slotIds: slot.value.map(c => c.id),
    stashIds: stash.value.map(c => c.id),
  })
  if (history.value.length > 30) history.value.shift()
}

function onWon() {
  state.value = 'won'
  trophies.value++
  if (level.value >= MAX_LEVEL) {
    // 100 关通关：停在结算，不自动下一关；进度存 100 关可重玩
    bestLevel.value = MAX_LEVEL
    persist()
    return
  }
  // 进度存下一关：刷新/重进直接续打下一关
  const resume = level.value + 1
  bestLevel.value = Math.max(bestLevel.value, resume)
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: resume, trophies: trophies.value, bestLevel: bestLevel.value })) } catch { /* 忽略 */ }
  countdown.value = 3
  window.clearInterval(nextTimer)
  nextTimer = window.setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) nextLevel()
  }, 1000)
}

function settle() {
  // 三张相同消除：先播消除动画再移除（期间锁定操作，避免状态竞态）
  const cnt = new Map<string, Card[]>()
  slot.value.forEach(c => { const a = cnt.get(c.pattern) ?? []; a.push(c); cnt.set(c.pattern, a) })
  for (const [, group] of cnt) {
    if (group.length >= 3) {
      const ids = new Set(group.slice(0, 3).map(c => c.id))
      eliminating.value = ids
      elimTimer = window.setTimeout(() => {
        slot.value = slot.value.filter(c => !ids.has(c.id))
        eliminated.value++
        eliminating.value = new Set()
        settle()
      }, 240)
      return
    }
  }
  if (remaining.value === 0 && slot.value.length === 0 && stash.value.length === 0) onWon()
  else if (slot.value.length >= SLOT_MAX) state.value = 'lost'
}

function pick(c: Card) {
  if (locked.value || c.gone || blockedIds.value.has(c.id)) return
  snapshot()
  steps.value++
  hintId.value = null
  c.gone = true
  // 入槽时挨着同图案放，方便看清凑对
  const idx = slot.value.map(s => s.pattern).lastIndexOf(c.pattern)
  if (idx >= 0) slot.value.splice(idx + 1, 0, c)
  else slot.value.push(c)
  settle()
}

function useMoveOut() {
  if (locked.value || propsLeft.value.moveOut <= 0 || slot.value.length === 0 || stash.value.length > 0) return
  propsLeft.value.moveOut--
  stash.value = slot.value.splice(0, 3)
  history.value = []
}
function backFromStash(c: Card) {
  if (locked.value || slot.value.length >= SLOT_MAX) return
  stash.value = stash.value.filter(s => s.id !== c.id)
  const idx = slot.value.map(s => s.pattern).lastIndexOf(c.pattern)
  if (idx >= 0) slot.value.splice(idx + 1, 0, c)
  else slot.value.push(c)
  settle()
}
function useUndo() {
  const snap = history.value.pop()
  if (locked.value || !snap || propsLeft.value.undo <= 0) return
  propsLeft.value.undo--
  const byId = new Map(cards.value.map(c => [c.id, c]))
  const gone = new Set(snap.goneIds)
  cards.value.forEach(c => { c.gone = gone.has(c.id) })
  slot.value = snap.slotIds.map(id => byId.get(id)!).filter(Boolean)
  stash.value = snap.stashIds.map(id => byId.get(id)!).filter(Boolean)
}
function useHint() {
  if (locked.value || propsLeft.value.hint <= 0) return
  const free = cards.value.filter(c => !c.gone && !blockedIds.value.has(c.id))
  const inSlot = new Map<string, number>()
  slot.value.forEach(c => inSlot.set(c.pattern, (inSlot.get(c.pattern) ?? 0) + 1))
  const target = free.find(c => (inSlot.get(c.pattern) ?? 0) === 2) || free.find(c => (inSlot.get(c.pattern) ?? 0) === 1) || free[0]
  if (!target) return
  propsLeft.value.hint--
  hintId.value = target.id
}
function useShuffle() {
  if (locked.value || propsLeft.value.shuffle <= 0) return
  propsLeft.value.shuffle--
  assignPatterns(cards.value)
  history.value = []
}

const timeText = computed(() => `${Math.floor(seconds.value / 60)}:${String(seconds.value % 60).padStart(2, '0')}`)
startLevel(level.value)
onBeforeUnmount(() => { window.clearInterval(timer); window.clearInterval(nextTimer); window.clearTimeout(elimTimer); window.clearTimeout(enterTimer) })
</script>

<template>
  <main class="page">
    <header class="topbar">
      <RouterLink class="back" to="/">‹ 返回</RouterLink>
      <h1>🐑 羊了个羊</h1>
      <span class="spacer" />
    </header>

    <p class="sub">共 {{ MAX_LEVEL }} 关 · 过关自动进下一关</p>
    <div class="stats">
      <span><b class="num">第 {{ level }} 关</b>关卡</span>
      <span><b class="num">🏆 {{ trophies }}</b>奖杯</span>
      <span><b class="num">{{ remaining }}</b>剩余牌</span>
      <span><b class="num">{{ eliminated }}</b>已消除组</span>
      <span><b class="num">{{ timeText }}</b>用时</span>
    </div>

    <section class="board" aria-label="牌面">
      <button
        v-for="c in cards" v-show="!c.gone" :key="c.id" class="card"
        :class="{ blocked: blockedIds.has(c.id), hinted: hintId === c.id, entering: !entered }"
        :style="{ left: c.x + '%', top: c.y + '%', zIndex: c.layer * 10 + c.id % 10, animationDelay: Math.min(c.layer * 45, 270) + 'ms' }"
        :disabled="blockedIds.has(c.id)"
        :data-id="c.id" :data-layer="c.layer" :data-pattern="c.pattern"
        :aria-label="blockedIds.has(c.id) ? '被遮挡的牌' : c.pattern"
        @click="pick(c)"
      >{{ c.pattern }}</button>

      <div v-if="state !== 'playing'" class="overlay">
        <template v-if="state === 'won' && level >= MAX_LEVEL">
          <p class="trophy">🎉</p>
          <p class="result">{{ MAX_LEVEL }} 关全部通关！</p>
          <p class="sub light">最后一关用时 {{ timeText }} · {{ steps }} 步 · 奖杯 {{ trophies }}</p>
          <button class="primary" @click="startLevel(1)">再来一轮</button>
          <button class="ghost" @click="startLevel(MAX_LEVEL)">重玩第 {{ MAX_LEVEL }} 关</button>
        </template>
        <template v-else-if="state === 'won'">
          <p class="trophy">🏆</p>
          <p class="result">第 {{ level }} 关通过！</p>
          <p class="sub light">用时 {{ timeText }} · {{ steps }} 步 · 奖杯 {{ trophies }}</p>
          <button class="primary" @click="nextLevel">下一关（{{ countdown }} 秒后自动）</button>
        </template>
        <template v-else>
          <p class="result">槽位满了，就差一点…</p>
          <p class="sub light">第 {{ level }} 关 · 用时 {{ timeText }} · {{ steps }} 步</p>
          <button class="primary" @click="startLevel(level)">重开本关</button>
        </template>
      </div>
    </section>

    <div v-if="stash.length" class="stash">
      <span class="stash-label">暂存</span>
      <button v-for="c in stash" :key="c.id" class="slot-card stash-card" @click="backFromStash(c)">{{ c.pattern }}</button>
    </div>

    <section class="slot" aria-label="槽位">
      <div v-for="i in SLOT_MAX" :key="i" class="slot-cell">
        <span v-if="slot[i - 1]" class="slot-card" :class="{ eliminating: eliminating.has(slot[i - 1].id) }">{{ slot[i - 1].pattern }}</span>
      </div>
    </section>

    <div class="tools">
      <button :disabled="propsLeft.undo <= 0 || !history.length || locked" @click="useUndo">
        ↩ 撤回 {{ propsLeft.undo }}
      </button>
      <button :disabled="propsLeft.moveOut <= 0 || !slot.length || stash.length > 0 || locked" @click="useMoveOut">
        ↑ 移出 {{ propsLeft.moveOut }}
      </button>
      <button :disabled="propsLeft.shuffle <= 0 || locked" @click="useShuffle">
        🔀 洗牌 {{ propsLeft.shuffle }}
      </button>
      <button :disabled="propsLeft.hint <= 0 || locked" @click="useHint">
        💡 提示 {{ propsLeft.hint }}
      </button>
      <button @click="startLevel(level)">重开</button>
    </div>
    <p class="hint">🐑 点亮着的牌，把三张一样的凑齐。<button class="reset" @click="resetProgress">重置</button></p>
  </main>
</template>

<style scoped>
.page {
  max-width: 430px; margin: 0 auto; padding: 10px 12px 24px; box-sizing: border-box;
  color: var(--text-1);
}
.topbar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-bottom: 10px; }
.topbar h1 { font-size: 19px; text-align: center; margin: 0; }
.back { justify-self: start; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-2); color: var(--text-1); text-decoration: none; font-size: 13px; }
.sub { text-align: center; color: var(--text-2); font-size: 12px; margin: 0 0 8px; }
.sub.light { color: rgba(255,255,255,.85); }
.stats {
  display: grid; grid-template-columns: repeat(5, 1fr); margin-bottom: 10px;
  font-size: 11px; color: var(--text-2); text-align: center;
  background: var(--bg-2); border-radius: 14px; padding: 8px 4px;
}
.stats b { display: block; font-size: 16px; color: var(--text-1); line-height: 1.35; white-space: nowrap; }
.ghost {
  padding: 8px 22px; border-radius: 999px; border: 1px solid rgba(255,255,255,.6);
  background: transparent; color: #fff; font-size: 14px; cursor: pointer;
}
.board {
  position: relative; width: 100%; aspect-ratio: 1 / 1.18;
  background: var(--bg-2); border: 1px solid var(--border);
  border-radius: 16px; overflow: hidden; box-shadow: var(--shadow);
}
.card {
  position: absolute; width: 14.8%; aspect-ratio: 1;
  display: grid; place-items: center; font-size: clamp(20px, 6.4vw, 30px); line-height: 1;
  background: #fffdf5; border: 1px solid #d8cfb8; border-radius: 9px;
  box-shadow: 0 2px 0 #cbbfa3, 0 4px 8px rgba(0,0,0,.18); cursor: pointer; padding: 0;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  transition: filter .12s linear;
}
.card.entering { animation: card-in .32s var(--ease) both; }
@keyframes card-in { from { opacity: 0; transform: translateY(10px) scale(.85); } to { opacity: 1; transform: none; } }
.card:not(:disabled):hover { transform: translateY(-3px); }
.card:not(:disabled):active { transform: scale(.93); }
.card.blocked { filter: brightness(.62) saturate(.6); cursor: not-allowed; }
.card.hinted { outline: 3px solid #f59e0b; outline-offset: 1px; animation: hint-pulse .5s ease-in-out 3; }
@keyframes hint-pulse { 50% { transform: translateY(-5px) scale(1.08); } }
.overlay {
  position: absolute; inset: 0; z-index: 999; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 8px;
  background: rgba(20, 32, 24, .55); color: #fff; text-align: center; padding: 16px;
  animation: overlay-in .25s var(--ease) both;
}
@keyframes overlay-in { from { opacity: 0; } to { opacity: 1; } }
.trophy { font-size: 52px; margin: 0; animation: trophy-pop .5s var(--ease) both; }
@keyframes trophy-pop { from { transform: scale(.3) rotate(-14deg); } 60% { transform: scale(1.18) rotate(5deg); } to { transform: none; } }
.result { font-size: 21px; font-weight: 700; margin: 0; }
.primary { margin-top: 6px; padding: 10px 26px; border: 0; border-radius: 999px; background: var(--capsule); color: #fff; font-size: 15px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.primary:active { transform: scale(.96); }
.stash { display: flex; align-items: center; gap: 6px; margin-top: 10px; }
.stash-label { font-size: 12px; color: var(--text-2); }
.slot {
  display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-top: 10px;
  padding: 8px; background: #8a5a33; border-radius: 14px;
}
.slot-cell { aspect-ratio: 0.92; background: rgba(0,0,0,.22); border-radius: 8px; display: grid; place-items: center; }
.slot-card {
  width: 100%; height: 100%; display: grid; place-items: center;
  font-size: clamp(20px, 6vw, 28px); line-height: 1; background: #fffdf5; border: 1px solid #d8cfb8;
  border-radius: 8px; animation: pop .18s var(--ease);
}
.slot-card.eliminating { animation: eliminate .24s var(--ease) both; background: #d9f99d; }
@keyframes eliminate { 40% { transform: scale(1.22); } to { transform: scale(.2) translateY(-14px); opacity: 0; } }
button.slot-card { cursor: pointer; width: 46px; height: 50px; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
@keyframes pop { from { transform: scale(.6); } to { transform: scale(1); } }
.tools { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-top: 12px; }
.tools button {
  padding: 11px 2px; white-space: nowrap; border-radius: 999px; border: 1px solid var(--border);
  background: var(--bg-card); color: var(--text-1); font-size: 13px; cursor: pointer;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation;
}
.tools button:not(:disabled):active { transform: scale(.96); }
.tools button:disabled { opacity: .42; cursor: not-allowed; }
.hint { margin-top: 10px; font-size: 12px; color: var(--text-2); text-align: center; }
.reset { border: 0; background: none; color: var(--text-2); font-size: 12px; text-decoration: underline; cursor: pointer; padding: 2px 4px; }
@media (prefers-reduced-motion: reduce) {
  .card, .overlay, .trophy, .slot-card { animation: none; }
}
</style>
