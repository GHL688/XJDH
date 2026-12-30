<script setup lang="ts">
// 飞行棋本地版（原创简化实现）：36 格环形赛道 + 5 格归航道，每方 4 架飞机。
// 掷 6 起飞并可再掷一次；落点撞上对方飞机将其送回基地（起飞格为安全格）；
// 须恰好到达终点，超出则折返；4 架全部到达者获胜。支持电脑对手 / 同机多人。
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useHead } from '@unhead/vue'

useHead({ title: '飞行棋 - 星聚导航', meta: [{ name: 'description', content: '飞行棋本地版，可与电脑对战或同机多人' }] })

const RING = 36          // 环形赛道格数
const FINISH = 41        // 进度：-1 基地，0..35 环道，36..40 归航道，41 到达
const PLAYERS = [
  { name: '红方', color: '#e53935', light: '#ffcdd2', corner: [14, 86] },
  { name: '黄方', color: '#f9a825', light: '#fff3c4', corner: [14, 14] },
  { name: '蓝方', color: '#1e88e5', light: '#bbdefb', corner: [86, 14] },
  { name: '绿方', color: '#43a047', light: '#c8e6c9', corner: [86, 86] },
] as const
const startOf = (p: number) => p * 9
const SAFE = new Set([0, 9, 18, 27])
const DICE_FACE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

const playerCount = ref(2)
const mode = ref<'ai' | 'local'>('ai')
const planes = ref<number[][]>(PLAYERS.map(() => [-1, -1, -1, -1]))
const current = ref(0)
const dice = ref<number | null>(null)
const phase = ref<'roll' | 'move' | 'anim' | 'over'>('roll')
const movable = ref<number[]>([])
const message = ref('')
const winner = ref<number | null>(null)

const activePlayers = computed(() => (playerCount.value === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, playerCount.value)))
const isHuman = (p: number) => mode.value === 'local' || p === 0
const labelOf = (p: number) =>
  mode.value === 'ai' ? (p === 0 ? '你' : `电脑·${PLAYERS[p].name}`) : `玩家${activePlayers.value.indexOf(p) + 1}·${PLAYERS[p].name}`
const finishedCount = (p: number) => planes.value[p].filter(v => v === FINISH).length

let gen = 0
const timers: number[] = []
function later(fn: () => void, ms: number) {
  const g = gen
  timers.push(window.setTimeout(() => { if (g === gen) fn() }, ms))
}
function clearTimers() { timers.forEach(t => window.clearTimeout(t)); timers.length = 0 }

function restart() {
  gen++
  clearTimers()
  planes.value = PLAYERS.map(() => [-1, -1, -1, -1])
  current.value = activePlayers.value[0]
  dice.value = null
  movable.value = []
  winner.value = null
  phase.value = 'roll'
  message.value = `${labelOf(current.value)}先掷骰子，掷到 6 才能起飞`
  maybeAiRoll()
}

function movableFor(p: number, d: number): number[] {
  return planes.value[p]
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => v !== FINISH && (v >= 0 || d === 6))
    .map(({ i }) => i)
}

function roll() {
  if (phase.value !== 'roll') return
  phase.value = 'anim'
  let ticks = 0
  const g = gen
  const iv = window.setInterval(() => {
    if (g !== gen) { window.clearInterval(iv); return }
    dice.value = 1 + Math.floor(Math.random() * 6)
    if (++ticks >= 8) {
      window.clearInterval(iv)
      const d = dice.value!
      movable.value = movableFor(current.value, d)
      if (!movable.value.length) {
        message.value = `${labelOf(current.value)}掷出 ${d}，没有飞机能动`
        later(() => nextTurn(false), 950)
      } else if (isHuman(current.value)) {
        phase.value = 'move'
        message.value = `${labelOf(current.value)}掷出 ${d}，点一架发光的飞机`
      } else {
        message.value = `${labelOf(current.value)}掷出 ${d}`
        later(() => movePlane(current.value, aiChoose(current.value, d)), 620)
      }
    }
  }, 70)
  timers.push(iv)
}

function landingOf(p: number, idx: number, d: number): number {
  const v = planes.value[p][idx]
  if (v < 0) return 0
  const raw = v + d
  return raw > FINISH ? FINISH * 2 - raw : raw
}

function aiChoose(p: number, d: number): number {
  let best = movable.value[0], bestScore = -Infinity
  for (const idx of movable.value) {
    const land = landingOf(p, idx, d)
    let s = Math.random() * 4 + land
    if (planes.value[p][idx] < 0) s += 42                 // 起飞优先
    if (land === FINISH) s += 110                        // 到达终点
    if (land >= RING && land < FINISH) s += 26           // 进入归航道（安全）
    if (land >= 0 && land < RING) {
      const g = (startOf(p) + land) % RING
      if (SAFE.has(g)) s += 16
      for (const q of activePlayers.value) if (q !== p)
        s += planes.value[q].filter(v => v >= 0 && v < RING && (startOf(q) + v) % RING === g).length * 65 // 吃子
    }
    if (s > bestScore) { bestScore = s; best = idx }
  }
  return best
}

function movePlane(p: number, idx: number) {
  if (phase.value === 'over' || dice.value === null) return
  phase.value = 'anim'
  movable.value = []
  const d = dice.value
  const from = planes.value[p][idx]
  // 生成逐格路径（含超终点折返）
  const path: number[] = []
  if (from < 0) path.push(0)
  else {
    let v = from, dir = 1
    for (let s = 0; s < d; s++) {
      v += dir
      if (v > FINISH) { v = FINISH - 1; dir = -1 }
      path.push(v)
    }
  }
  let step = 0
  const tick = () => {
    planes.value[p][idx] = path[step++]
    if (step < path.length) { later(tick, 210); return }
    settleMove(p, idx, d)
  }
  tick()
}

function settleMove(p: number, idx: number, d: number) {
  const land = planes.value[p][idx]
  let note = ''
  if (land >= 0 && land < RING) {
    const g = (startOf(p) + land) % RING
    if (!SAFE.has(g)) {
      let eaten = 0
      for (const q of activePlayers.value) if (q !== p)
        planes.value[q] = planes.value[q].map(v => {
          if (v >= 0 && v < RING && (startOf(q) + v) % RING === g) { eaten++; return -1 }
          return v
        })
      if (eaten) note = `，吃掉 ${eaten} 架对方飞机！`
    }
  }
  if (land === FINISH) note += '，一架飞机到达终点 🏁'
  if (finishedCount(p) === 4) {
    winner.value = p
    phase.value = 'over'
    message.value = `${labelOf(p)}的飞机全部到达，获胜！`
    return
  }
  message.value = `${labelOf(p)}移动完成${note}`
  later(() => nextTurn(d === 6), 650)
}

function nextTurn(extra: boolean) {
  if (phase.value === 'over') return
  if (!extra) {
    const list = activePlayers.value
    current.value = list[(list.indexOf(current.value) + 1) % list.length]
  }
  dice.value = null
  phase.value = 'roll'
  message.value = extra
    ? `${labelOf(current.value)}掷到 6，再掷一次`
    : `轮到${labelOf(current.value)}掷骰子`
  maybeAiRoll()
}

function maybeAiRoll() {
  if (phase.value === 'roll' && !isHuman(current.value)) later(roll, 750)
}

function onPlaneClick(p: number, idx: number) {
  if (phase.value !== 'move' || p !== current.value || !movable.value.includes(idx)) return
  movePlane(p, idx)
}

// ---- 棋盘坐标（百分比）----
function ringPos(global: number): [number, number] {
  const a = ((135 + global * 10) * Math.PI) / 180
  return [50 + 43 * Math.cos(a), 50 + 43 * Math.sin(a)]
}
function planePos(p: number, idx: number): [number, number] {
  const v = planes.value[p][idx]
  if (v < 0) {
    const [cx, cy] = PLAYERS[p].corner
    return [cx + (idx % 2 === 0 ? -4.6 : 4.6), cy + (idx < 2 ? -4.6 : 4.6)]
  }
  if (v < RING) return ringPos((startOf(p) + v) % RING)
  if (v < FINISH) {
    const a = ((135 + startOf(p) * 10) * Math.PI) / 180
    const r = 34 - (v - RING) * 6.4
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]
  }
  return [50 + (p % 2 === 0 ? -3.4 : 3.4) + (idx % 2) * 1.6, 50 + (p < 2 ? 3.4 : -3.4)]
}
// 同格多架飞机错开显示
const renderPlanes = computed(() => {
  const seen = new Map<string, number>()
  const out: { p: number; idx: number; x: number; y: number }[] = []
  for (const p of activePlayers.value) for (let idx = 0; idx < 4; idx++) {
    const [x, y] = planePos(p, idx)
    const key = `${Math.round(x)},${Math.round(y)}`
    const n = seen.get(key) ?? 0
    seen.set(key, n + 1)
    out.push({ p, idx, x: x + (n % 2) * 2.4 - (n > 1 ? 1.2 : 0), y: y + Math.floor(n / 2) * 2.4 })
  }
  return out
})

onMounted(restart)
onBeforeUnmount(() => { gen++; clearTimers() })
</script>

<template>
  <main class="page">
    <header class="topbar">
      <RouterLink class="back" to="/">‹ 返回</RouterLink>
      <h1>✈️ 飞行棋</h1>
      <a class="online" href="https://fxq.xjdh688.ccwu.cc" target="_blank" rel="noopener noreferrer">联机版 ↗</a>
    </header>

    <div class="controls">
      <div class="seg" role="group" aria-label="人数">
        <button v-for="n in [2, 3, 4]" :key="n" :class="{ on: playerCount === n }"
          @click="playerCount = n; restart()">{{ n }} 人</button>
      </div>
      <div class="seg" role="group" aria-label="模式">
        <button :class="{ on: mode === 'ai' }" @click="mode = 'ai'; restart()">电脑模式</button>
        <button :class="{ on: mode === 'local' }" @click="mode = 'local'; restart()">多人轮流</button>
      </div>
      <button class="restart" @click="restart">重新开始</button>
    </div>

    <div class="chips">
      <span v-for="p in activePlayers" :key="p" class="chip" :class="{ active: current === p && phase !== 'over' }">
        <i class="dot" :style="{ background: PLAYERS[p].color }" />{{ labelOf(p) }}
        <small>到达 {{ finishedCount(p) }}/4</small>
      </span>
    </div>

    <section class="board" aria-label="飞行棋棋盘">
      <div v-for="p in activePlayers" :key="'base' + p" class="base"
        :style="{ left: PLAYERS[p].corner[0] + '%', top: PLAYERS[p].corner[1] + '%', background: PLAYERS[p].light, borderColor: PLAYERS[p].color }" />
      <div v-for="g in RING" :key="'cell' + g" class="cell"
        :class="{ safe: SAFE.has(g - 1) }"
        :style="{
          left: ringPos(g - 1)[0] + '%', top: ringPos(g - 1)[1] + '%',
          background: SAFE.has(g - 1) ? PLAYERS[(g - 1) / 9].light : '#fff',
          borderColor: SAFE.has(g - 1) ? PLAYERS[(g - 1) / 9].color : '#cfd8dc',
        }" />
      <template v-for="p in activePlayers" :key="'home' + p">
        <div v-for="k in 5" :key="k" class="cell home-cell"
          :style="{
            left: (50 + (34 - (k - 1) * 6.4) * Math.cos(((135 + startOf(p) * 10) * Math.PI) / 180)) + '%',
            top: (50 + (34 - (k - 1) * 6.4) * Math.sin(((135 + startOf(p) * 10) * Math.PI) / 180)) + '%',
            background: PLAYERS[p].light, borderColor: PLAYERS[p].color,
          }" />
      </template>
      <div class="center">🏁</div>

      <button v-for="rp in renderPlanes" :key="rp.p + '-' + rp.idx" class="plane"
        :class="{ movable: phase === 'move' && rp.p === current && movable.includes(rp.idx) }"
        :style="{ left: rp.x + '%', top: rp.y + '%', background: PLAYERS[rp.p].color, zIndex: 10 + rp.p }"
        :disabled="!(phase === 'move' && rp.p === current && movable.includes(rp.idx))"
        :aria-label="`${labelOf(rp.p)}的飞机${rp.idx + 1}`"
        @click="onPlaneClick(rp.p, rp.idx)">✈</button>

      <div v-if="phase === 'over'" class="overlay">
        <p class="result">🏆 {{ winner !== null ? labelOf(winner) : '' }} 获胜！</p>
        <button class="primary" @click="restart">再来一局</button>
      </div>
    </section>

    <div class="dice-row">
      <button class="dice" :disabled="phase !== 'roll' || !isHuman(current)" @click="roll"
        :aria-label="phase === 'roll' && isHuman(current) ? '掷骰子' : '骰子'">
        {{ dice ? DICE_FACE[dice - 1] : '🎲' }}
      </button>
      <p class="message">{{ message }}</p>
    </div>
    <p class="hint">掷到 6 起飞并再掷一次；落点撞上对方飞机送其回基地（彩色起飞格安全）；须恰好到达中心，超出折返。想和朋友联机玩，点右上角「联机版」。</p>
  </main>
</template>

<style scoped>
.page { max-width: 560px; margin: 0 auto; padding: 10px 12px 24px; box-sizing: border-box; }
.topbar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-bottom: 10px; }
.topbar h1 { font-size: 19px; text-align: center; }
.back { justify-self: start; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-2); color: var(--text-1); text-decoration: none; font-size: 13px; }
.online { justify-self: end; padding: 6px 14px; border-radius: 999px; background: var(--capsule); color: #fff; text-decoration: none; font-size: 13px; }
.controls { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
.seg { display: flex; border: 1px solid var(--border); border-radius: 999px; overflow: hidden; }
.seg button { border: 0; background: var(--bg-2); color: var(--text-2); padding: 7px 12px; font-size: 13px; cursor: pointer; }
.seg button.on { background: var(--capsule); color: #fff; }
.restart { margin-left: auto; padding: 7px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-card); color: var(--text-1); cursor: pointer; font-size: 13px; }
.chips { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-2); font-size: 13px; color: var(--text-2); }
.chip.active { border-color: var(--capsule); color: var(--text-1); font-weight: 600; box-shadow: 0 0 0 2px color-mix(in srgb, var(--capsule) 30%, transparent); }
.chip small { opacity: .75; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.board {
  position: relative; width: min(100%, 500px); aspect-ratio: 1; margin: 0 auto;
  background: linear-gradient(150deg, #e8f6fd, #fdf6e3); border-radius: 18px;
  box-shadow: var(--shadow); overflow: hidden;
}
.base { position: absolute; width: 19%; height: 19%; transform: translate(-50%, -50%); border: 2px dashed; border-radius: 16px; opacity: .85; }
.cell { position: absolute; width: 5.6%; height: 5.6%; transform: translate(-50%, -50%); border: 1.5px solid; border-radius: 50%; }
.home-cell { width: 5%; height: 5%; border-radius: 30%; }
.center {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 13%; height: 13%; display: grid; place-items: center; font-size: clamp(16px, 5vw, 26px);
  background: #fff; border: 2px solid #ffd54f; border-radius: 50%;
}
.plane {
  position: absolute; width: 7.4%; height: 7.4%; transform: translate(-50%, -50%);
  border: 2px solid #fff; border-radius: 50%; color: #fff; font-size: clamp(13px, 4vw, 20px);
  display: grid; place-items: center; padding: 0; cursor: default;
  box-shadow: 0 2px 6px rgba(0,0,0,.28); transition: left .19s var(--ease), top .19s var(--ease);
}
.plane.movable { cursor: pointer; animation: pulse .7s ease-in-out infinite alternate; }
@keyframes pulse {
  from { box-shadow: 0 0 0 2px #fff, 0 0 0 5px rgba(85,120,242,.55); }
  to { box-shadow: 0 0 0 2px #fff, 0 0 0 10px rgba(85,120,242,.15); }
}
.overlay {
  position: absolute; inset: 0; z-index: 99; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 12px;
  background: rgba(24, 32, 44, .52); color: #fff; text-align: center; padding: 16px;
}
.result { font-size: 23px; font-weight: 700; }
.primary { padding: 10px 26px; border: 0; border-radius: 999px; background: var(--capsule); color: #fff; font-size: 15px; cursor: pointer; }
.dice-row { display: flex; align-items: center; gap: 14px; margin-top: 12px; }
.dice {
  width: 62px; height: 62px; flex: none; font-size: 44px; line-height: 1;
  border: 1px solid var(--border); border-radius: 16px; background: var(--bg-card);
  color: var(--text-1); cursor: pointer; box-shadow: var(--shadow);
}
.dice:disabled { opacity: .55; cursor: default; }
.message { font-size: 14px; color: var(--text-1); }
.hint { margin-top: 10px; font-size: 12px; color: var(--text-2); text-align: center; }
</style>
