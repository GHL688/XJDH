<script setup lang="ts">
// 跳棋（中国跳棋）：原创实现。轴向坐标生成六角星 121 孔棋盘：
// 中心六边形半径 4（61 孔）+ 六个三角营地（各 10 孔）。
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'

useHead({ title: '跳棋 - 星聚导航', meta: [{ name: 'description', content: '中国跳棋小游戏：人机对战与 2-6 人轮流游玩' }] })

// ---------- 棋盘生成 ----------
interface Cell { q: number; r: number; key: string; x: number; y: number; camp: number | null }
const DIRS: [number, number][] = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]
const SCALE = 34
const keyOf = (q: number, r: number) => q + ',' + r
const posOf = (q: number, r: number) => ({ x: ((q - r) / 2) * SCALE, y: 0.8660254 * (q + r) * SCALE })

const cellMap = new Map<string, Cell>()
function addCell(q: number, r: number, camp: number | null) {
  const key = keyOf(q, r)
  if (!cellMap.has(key)) cellMap.set(key, { q, r, key, ...posOf(q, r), camp })
}
// 中心六边形
for (let q = -4; q <= 4; q++) {
  for (let r = -4; r <= 4; r++) {
    if (Math.abs(-q - r) <= 4) addCell(q, r, null)
  }
}
// 营地 0：q=5..8 的三角（4+3+2+1=10 孔），其余营地由立方坐标 60° 旋转得到
const campCells: string[][] = Array.from({ length: 6 }, () => [])
{
  let base: [number, number][] = []
  for (let q = 5; q <= 8; q++) for (let r = -4; r <= 4 - q; r++) base.push([q, r])
  for (let camp = 0; camp < 6; camp++) {
    for (const [q, r] of base) {
      addCell(q, r, camp)
      campCells[camp].push(keyOf(q, r))
    }
    base = base.map(([q, r]) => [q + r, -q] as [number, number]) // (q,r,s)->(-s,-q,-r)
  }
}
const cells = [...cellMap.values()]
// 营地 5 在正下方（玩家），营地 2 在正上方（对家），其余按顺时针排布
const CAMP_META = [
  { name: '橙方', color: '#f08c1e' },
  { name: '紫方', color: '#8b5cf6' },
  { name: '蓝方', color: '#2f6fed' },
  { name: '绿方', color: '#22a06b' },
  { name: '青方', color: '#0ea5b7' },
  { name: '红方', color: '#e0483e' },
]
const targetOf = (camp: number) => (camp + 3) % 6
const campCenter = campCells.map((keys) => {
  const pts = keys.map((k) => cellMap.get(k)!)
  return { x: pts.reduce((s, c) => s + c.x, 0) / pts.length, y: pts.reduce((s, c) => s + c.y, 0) / pts.length }
})
// 星形底板轮廓：营地尖角与营地间凹口交替
const starPoints = (() => {
  const apexAngle: Record<number, number> = { 3: -150, 2: -90, 1: -30, 0: 30, 5: 90, 4: 150 }
  const pts: string[] = []
  for (const camp of [3, 2, 1, 0, 5, 4]) {
    const a = (apexAngle[camp] * Math.PI) / 180
    pts.push(`${(Math.cos(a) * 262).toFixed(1)},${(Math.sin(a) * 262).toFixed(1)}`)
    const b = a + Math.PI / 6
    pts.push(`${(Math.cos(b) * 168).toFixed(1)},${(Math.sin(b) * 168).toFixed(1)}`)
  }
  return pts.join(' ')
})()

// ---------- 状态 ----------
type Mode = 'ai' | 'multi'
const mode = ref<Mode>('ai')
const playerCount = ref(2)
const players = ref<number[]>([5, 2]) // 营地编号，轮流顺序
const pieces = ref<Record<string, number>>({})
const turnIdx = ref(0)
const selected = ref<string | null>(null)
const chaining = ref(false) // 已跳跃、可连跳中
const chainVisited = ref<string[]>([])
const movedThisTurn = ref(false)
const winner = ref<number | null>(null)
const thinking = ref(false)
const lastMove = ref<{ from: string; to: string } | null>(null)
interface Snapshot { pieces: Record<string, number>; turnIdx: number }
const history = ref<Snapshot[]>([])
let aiToken = 0

const currentCamp = computed(() => players.value[turnIdx.value])
const isAiTurn = computed(() => mode.value === 'ai' && currentCamp.value === 2)
const status = computed(() => {
  if (winner.value !== null) return CAMP_META[winner.value].name + '获胜'
  if (thinking.value) return '电脑思考中…'
  if (mode.value === 'ai') return currentCamp.value === 5 ? '轮到你走（红方，往对面蓝营地进发）' : '电脑走棋（蓝方）'
  return '轮到' + CAMP_META[currentCamp.value].name + '走棋'
})

function playersFor(m: Mode, n: number): number[] {
  if (m === 'ai') return [5, 2]
  return { 2: [5, 2], 3: [5, 1, 3], 4: [5, 0, 2, 3], 5: [5, 0, 1, 2, 3], 6: [5, 0, 1, 2, 3, 4] }[n] ?? [5, 2]
}
function restart() {
  aiToken++
  players.value = playersFor(mode.value, playerCount.value)
  const p: Record<string, number> = {}
  for (const camp of players.value) for (const k of campCells[camp]) p[k] = camp
  pieces.value = p
  turnIdx.value = 0
  selected.value = null
  chaining.value = false
  chainVisited.value = []
  movedThisTurn.value = false
  winner.value = null
  thinking.value = false
  lastMove.value = null
  history.value = [{ pieces: { ...p }, turnIdx: 0 }]
}
function setMode(m: Mode) {
  if (mode.value === m) return
  mode.value = m
  restart()
}
function setCount(n: number) {
  if (playerCount.value === n) return
  playerCount.value = n
  restart()
}
restart()

// ---------- 走法 ----------
/** 从 key 出发可到达的落点：相邻步行 + 隔子跳跃（BFS 连跳）。jumpsOnly 时只算跳跃 */
function movesFor(key: string, board: Record<string, number>, jumpsOnly: boolean, exclude: Set<string>) {
  const out = new Map<string, { jump: boolean; depth: number }>()
  const start = cellMap.get(key)!
  if (!jumpsOnly) {
    for (const [dq, dr] of DIRS) {
      const k = keyOf(start.q + dq, start.r + dr)
      if (cellMap.has(k) && board[k] === undefined) out.set(k, { jump: false, depth: 0 })
    }
  }
  const visited = new Set<string>([key, ...exclude])
  let frontier = [key]
  let depth = 0
  while (frontier.length) {
    depth++
    const next: string[] = []
    for (const cur of frontier) {
      const c = cellMap.get(cur)!
      for (const [dq, dr] of DIRS) {
        const mid = keyOf(c.q + dq, c.r + dr)
        const land = keyOf(c.q + dq * 2, c.r + dr * 2)
        if (board[mid] !== undefined && cellMap.has(land) && board[land] === undefined && !visited.has(land)) {
          visited.add(land)
          out.set(land, { jump: true, depth })
          next.push(land)
        }
      }
    }
    frontier = next
  }
  return out
}
const targets = computed(() => {
  if (!selected.value || winner.value !== null) return new Map<string, { jump: boolean; depth: number }>()
  return movesFor(selected.value, pieces.value, chaining.value, new Set(chainVisited.value))
})

function hasWon(camp: number): boolean {
  return campCells[targetOf(camp)].every((k) => pieces.value[k] === camp)
}
function applyMove(from: string, to: string) {
  const camp = pieces.value[from]
  const next = { ...pieces.value }
  delete next[from]
  next[to] = camp
  pieces.value = next
  lastMove.value = { from, to }
}
function endTurn() {
  selected.value = null
  chaining.value = false
  chainVisited.value = []
  movedThisTurn.value = false
  // 推进到下一位（无棋可走者自动跳过，极少发生）
  for (let i = 0; i < players.value.length; i++) {
    turnIdx.value = (turnIdx.value + 1) % players.value.length
    const camp = currentCamp.value
    const any = Object.keys(pieces.value).some(
      (k) => pieces.value[k] === camp && movesFor(k, pieces.value, false, new Set()).size > 0,
    )
    if (any) break
  }
  history.value.push({ pieces: { ...pieces.value }, turnIdx: turnIdx.value })
  if (isAiTurn.value && winner.value === null) scheduleAi()
}
function finishIfWon(camp: number): boolean {
  if (!hasWon(camp)) return false
  winner.value = camp
  selected.value = null
  chaining.value = false
  return true
}

function onTap(key: string) {
  if (winner.value !== null || thinking.value || isAiTurn.value) return
  const camp = currentCamp.value
  if (chaining.value) {
    if (key === selected.value) return endTurn()
    const t = targets.value.get(key)
    if (!t) return
    chainVisited.value = [...chainVisited.value, selected.value!]
    applyMove(selected.value!, key)
    selected.value = key
    if (finishIfWon(camp)) return
    if (!targets.value.size) endTurn() // 无处可连跳，自动结束
    return
  }
  if (pieces.value[key] === camp) {
    selected.value = selected.value === key ? null : key
    return
  }
  if (!selected.value) return
  const t = targets.value.get(key)
  if (!t) {
    selected.value = null
    return
  }
  const from = selected.value
  applyMove(from, key)
  movedThisTurn.value = true
  if (finishIfWon(camp)) return
  if (t.jump) {
    // 进入连跳：可继续跳，也可点「结束回合」或点棋子本身停下
    selected.value = key
    chaining.value = true
    chainVisited.value = [from]
    if (!targets.value.size) endTurn()
  } else {
    endTurn()
  }
}
function endChain() {
  if (chaining.value) endTurn()
}

// ---------- 电脑 AI：贪心推进（向目标营地中心靠近 + 入营奖励） ----------
function aiBestMove(): { from: string; to: string } | null {
  const camp = 2
  const tc = campCenter[targetOf(camp)]
  const inTarget = new Set(campCells[targetOf(camp)])
  let best: { from: string; to: string } | null = null
  let bestScore = -Infinity
  for (const from of Object.keys(pieces.value)) {
    if (pieces.value[from] !== camp) continue
    const fc = cellMap.get(from)!
    const distFrom = Math.hypot(fc.x - tc.x, fc.y - tc.y) / SCALE
    for (const [to, info] of movesFor(from, pieces.value, false, new Set())) {
      const c = cellMap.get(to)!
      const distTo = Math.hypot(c.x - tc.x, c.y - tc.y) / SCALE
      let score = (distFrom - distTo) * 2 + info.depth * 0.35 + Math.random() * 0.12
      if (inTarget.has(to) && !inTarget.has(from)) score += 3
      if (inTarget.has(from) && !inTarget.has(to)) score -= 9
      if (inTarget.has(from) && inTarget.has(to)) score -= 0.4
      if (score > bestScore) {
        bestScore = score
        best = { from, to }
      }
    }
  }
  return best
}
function scheduleAi() {
  thinking.value = true
  const token = ++aiToken
  setTimeout(() => {
    if (token !== aiToken) return
    const mv = aiBestMove()
    thinking.value = false
    if (!mv) return endTurn()
    applyMove(mv.from, mv.to)
    if (finishIfWon(2)) return
    endTurn()
  }, 480)
}

// ---------- 悔棋 ----------
function restore(snap: Snapshot) {
  pieces.value = { ...snap.pieces }
  turnIdx.value = snap.turnIdx
  selected.value = null
  chaining.value = false
  chainVisited.value = []
  movedThisTurn.value = false
  winner.value = null
  lastMove.value = null
}
function undo() {
  if (!history.value.length) return
  aiToken++
  thinking.value = false
  if (movedThisTurn.value) {
    // 本回合已走（含获胜那步）：退回本回合开始
    restore(history.value[history.value.length - 1])
    return
  }
  if (mode.value === 'multi') {
    if (history.value.length < 2) return
    history.value.pop()
    restore(history.value[history.value.length - 1])
    return
  }
  // 电脑模式：退回到玩家上一回合开始
  if (winner.value === 2 || isAiTurn.value) {
    if (history.value.length < 2) return
    history.value.pop()
    restore(history.value[history.value.length - 1])
  } else {
    if (history.value.length < 3) return
    history.value.pop()
    history.value.pop()
    restore(history.value[history.value.length - 1])
  }
}
const canUndo = computed(() => history.value.length > 1 || movedThisTurn.value)
</script>

<template>
  <div class="page">
    <div class="wrap">
      <div class="top">
        <RouterLink class="back" to="/">‹ 返回</RouterLink>
        <h1>跳棋</h1>
        <span></span>
      </div>
      <p class="sub">红方先行 · 先把 10 子全部送入对方营地获胜</p>

      <div class="chips">
        <button :class="{ on: mode === 'ai' }" @click="setMode('ai')">电脑模式</button>
        <button :class="{ on: mode === 'multi' }" @click="setMode('multi')">多人游玩</button>
      </div>
      <div v-if="mode === 'multi'" class="chips small">
        <span class="chips-label">人数</span><button v-for="n in [2, 3, 4, 5, 6]" :key="n" :class="{ on: playerCount === n }" @click="setCount(n)">{{ n }}人</button>
      </div>

      <div class="legend">
        <span
          v-for="camp in players" :key="camp"
          class="legend-item" :class="{ active: camp === currentCamp && winner === null }"
        >
          <i :style="{ background: CAMP_META[camp].color }"></i>{{ CAMP_META[camp].name }}{{ mode === 'ai' ? (camp === 5 ? '（你）' : '（电脑）') : '' }}
        </span>
      </div>
      <div class="status">战绩 暂无 · {{ status }}<span v-if="chaining" class="chain-tip">可继续连跳，或结束回合</span></div>

      <div class="board-box">
        <svg class="board" viewBox="-232 -268 464 536" role="img" aria-label="跳棋棋盘">
          <polygon :points="starPoints" fill="#fdf8ee" stroke="#e0d0ae" stroke-width="2" stroke-linejoin="round" />
          <!-- 孔位 -->
          <circle
            v-for="c in cells" :key="'h' + c.key"
            :cx="c.x" :cy="c.y" r="10.5"
            :fill="c.camp !== null ? CAMP_META[c.camp].color : '#ffffff'"
            :fill-opacity="c.camp !== null ? 0.16 : 1"
            :stroke="c.camp !== null ? CAMP_META[c.camp].color : '#d9cdb4'"
            :stroke-opacity="c.camp !== null ? 0.55 : 1"
            stroke-width="1.4"
          />
          <!-- 上一步标记 -->
          <circle v-if="lastMove" :cx="cellMap.get(lastMove.from)!.x" :cy="cellMap.get(lastMove.from)!.y" r="13" fill="none" stroke="#b0894f" stroke-width="1.6" stroke-dasharray="3 3" />
          <circle v-if="lastMove" :cx="cellMap.get(lastMove.to)!.x" :cy="cellMap.get(lastMove.to)!.y" r="16.5" fill="none" stroke="#b0894f" stroke-width="1.8" />
          <!-- 可落点 -->
          <g v-for="[k, t] in [...targets]" :key="'t' + k">
            <circle :cx="cellMap.get(k)!.x" :cy="cellMap.get(k)!.y" r="15" fill="none" :stroke="t.jump ? '#f59e0b' : '#22a06b'" stroke-width="2" class="pulse" />
            <circle :cx="cellMap.get(k)!.x" :cy="cellMap.get(k)!.y" r="5" :fill="t.jump ? '#f59e0b' : '#22a06b'" opacity="0.85" />
          </g>
          <!-- 棋子 -->
          <g v-for="(camp, k) in pieces" :key="'p' + k">
            <circle :cx="cellMap.get(k)!.x" :cy="cellMap.get(k)!.y + 1.5" r="13" fill="rgba(80,60,20,.22)" />
            <circle
              :cx="cellMap.get(k)!.x" :cy="cellMap.get(k)!.y" r="13"
              :fill="CAMP_META[camp].color" stroke="rgba(0,0,0,.28)" stroke-width="1.2"
            />
            <circle :cx="cellMap.get(k)!.x - 4" :cy="cellMap.get(k)!.y - 4.5" r="4.2" fill="#fff" opacity="0.38" />
          </g>
          <circle
            v-if="selected" :cx="cellMap.get(selected)!.x" :cy="cellMap.get(selected)!.y" r="16.5"
            fill="none" stroke="#1f2328" stroke-width="2.4"
          />
          <!-- 点击层 -->
          <circle
            v-for="c in cells" :key="'tap' + c.key"
            :cx="c.x" :cy="c.y" r="16.5" fill="transparent" class="tap" @click="onTap(c.key)"
          />
        </svg>

        <div v-if="winner !== null" class="overlay">
          <div class="panel">
            <div class="panel-title">
              {{ mode === 'ai' ? (winner === 5 ? '你赢了 🎉' : '电脑获胜') : CAMP_META[winner].name + '获胜 🎉' }}
            </div>
            <p class="panel-sub">10 颗棋子全部到达对面营地</p>
            <button class="primary" @click="restart">再来一局</button>
          </div>
        </div>
      </div>

      <div class="controls">
        <button :disabled="!chaining" @click="endChain">结束回合</button>
        <button :disabled="!canUndo" @click="undo">悔棋</button>
        <button @click="restart">重新开始</button>
      </div>
      <p class="hint">点击一枚红子，再点高亮处移动；隔一子可跳跃连跳。绿圈为步行落点，橙圈为跳跃落点；连跳中可点「结束回合」或任意其他处停下。多人游玩为同设备轮流操作，每人把 10 子全部送入正对面的营地获胜。</p>
    </div>
  </div>
</template>

<style scoped>
.page { min-height: 100dvh; background: #f6f4ef; color: #1f2328; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif; padding: calc(8px + min(env(safe-area-inset-top),24px)) 12px calc(20px + env(safe-area-inset-bottom)); overflow-x: clip; box-sizing: border-box; }
.wrap { max-width: 560px; margin: 0 auto; }
.top { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin: 2px 0 4px; }
.back { justify-self: start; padding: 6px 14px; border-radius: 999px; border: 1px solid rgba(127,127,127,.28); background: rgba(255,255,255,.6); color: inherit; text-decoration: none; font-size: 13px; white-space: nowrap; }
h1 { font-size: 19px; text-align: center; margin: 0; }
.sub { text-align: center; color: #6b7280; margin: 0 0 10px; font-size: 11.5px; }
.chips { display: flex; gap: 6px; justify-content: center; margin-bottom: 8px; flex-wrap: wrap; }
.chips button { min-height: 34px; padding: 6px 18px; border-radius: 999px; border: 1px solid rgba(127,127,127,.3); background: #fff; color: inherit; font: inherit; font-size: 13px; cursor: pointer; touch-action: manipulation; }
.chips.small button { min-height: 30px; padding: 4px 14px; font-size: 12.5px; }
.chips button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
.legend { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; margin-bottom: 6px; }
.legend-item { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; padding: 3px 10px; border-radius: 999px; border: 1px solid transparent; color: #6b7280; }
.legend-item i { width: 11px; height: 11px; border-radius: 50%; display: inline-block; box-shadow: inset -1px -2px 3px rgba(0,0,0,.25); }
.legend-item.active { border-color: rgba(127,127,127,.4); background: rgba(255,255,255,.75); color: inherit; font-weight: 600; }
.status { text-align: center; font-size: 14px; margin-bottom: 8px; min-height: 22px; }
.chain-tip { color: #22a06b; font-size: 12.5px; margin-left: 8px; }
.board-box { position: relative; width: min(94vw, 460px, 58dvh); margin: 0 auto; }
.board { display: block; width: 100%; height: auto; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.tap { cursor: pointer; }
.pulse { animation: pulse 1.1s ease-in-out infinite; transform-origin: center; transform-box: fill-box; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(50,40,15,.32); border-radius: 18px; }
.panel { background: rgba(255,255,255,.96); border-radius: 16px; padding: 22px 34px; text-align: center; box-shadow: 0 12px 36px rgba(0,0,0,.25); }
.panel-title { font-size: 22px; font-weight: 700; }
.panel-sub { color: #6b7280; font-size: 13px; margin: 6px 0 14px; }
.primary { min-height: 40px; padding: 8px 26px; border: 0; border-radius: 999px; background: #2563eb; color: #fff; font: inherit; font-size: 14px; cursor: pointer; }
.controls { display: flex; gap: 8px; justify-content: center; margin-top: 12px; flex-wrap: wrap; }
.controls button { min-height: 38px; padding: 7px 20px; border-radius: 999px; border: 1px solid rgba(127,127,127,.3); background: #fff; color: inherit; font: inherit; font-size: 13.5px; cursor: pointer; touch-action: manipulation; }
.controls button:disabled { opacity: .45; cursor: default; }
.hint { text-align: center; color: #6b7280; font-size: 11.5px; margin-top: 10px; }

  html.dark .page{ background: #17181a; color: #eee; }
  html.dark .back{ background: rgba(36,37,40,.7); }
  html.dark .chips button,html.dark .controls button{ background: #242528; }
  html.dark .chips button.on{ background: #2563eb; }
  html.dark .legend-item.active{ background: rgba(36,37,40,.85); }
  html.dark .panel{ background: rgba(36,37,40,.97); color: #eee; }

</style>
