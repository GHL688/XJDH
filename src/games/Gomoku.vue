<script setup lang="ts">
// 五子棋：原创实现。15×15 棋盘，电脑模式为攻防评分 AI，双人模式轮流落子。
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'

useHead({ title: '五子棋 - 星聚导航', meta: [{ name: 'description', content: '五子棋小游戏：人机对战与双人游玩' }] })

const N = 15
const PAD = 30
const CELL = 36
const SIZE = PAD * 2 + CELL * (N - 1) // 564
const DIRS: [number, number][] = [[1, 0], [0, 1], [1, 1], [1, -1]]
const STARS = [3, 7, 11]

type Mode = 'ai' | 'pvp'
const mode = ref<Mode>('ai')
const board = ref<number[][]>(emptyBoard())
const turn = ref(1) // 1 黑 2 白
const history = ref<{ x: number; y: number; p: number }[]>([])
const winner = ref(0)
const winLine = ref<{ x: number; y: number }[]>([])
const thinking = ref(false)
const stats = ref({ w: 0, l: 0, d: 0 })
try { const s = JSON.parse(localStorage.getItem('xjdh_gomoku_stats') || 'null'); if (s) stats.value = { w: s.w|0, l: s.l|0, d: s.d|0 } } catch {}
let recorded = false
function recordStats() {
  if (recorded || mode.value !== 'ai') return
  if (winner.value === 1) stats.value.w++; else if (winner.value === 2) stats.value.l++; else if (isDraw.value) stats.value.d++; else return
  recorded = true
  try { localStorage.setItem('xjdh_gomoku_stats', JSON.stringify(stats.value)) } catch {}
}
let aiToken = 0

function emptyBoard(): number[][] {
  return Array.from({ length: N }, () => Array(N).fill(0))
}
const last = computed(() => history.value[history.value.length - 1] ?? null)
const isDraw = computed(() => !winner.value && history.value.length === N * N)
const status = computed(() => {
  if (winner.value) return winner.value === 1 ? '黑棋获胜' : '白棋获胜'
  if (isDraw.value) return '棋盘下满，平局'
  if (thinking.value) return '电脑思考中…'
  if (mode.value === 'ai') return turn.value === 1 ? '轮到你落子（黑棋）' : '电脑落子（白棋）'
  return turn.value === 1 ? '黑棋落子' : '白棋落子'
})
const winSet = computed(() => new Set(winLine.value.map((c) => c.x + ',' + c.y)))

function restart() {
  aiToken++
  board.value = emptyBoard()
  turn.value = 1
  history.value = []
  winner.value = 0
  winLine.value = []
  thinking.value = false
  recorded = false
}
function setMode(m: Mode) {
  if (mode.value === m) return
  mode.value = m
  restart()
}

/** 落子后检查四方向五连，返回获胜连线（取最长一段） */
function checkWin(x: number, y: number, p: number): { x: number; y: number }[] | null {
  for (const [dx, dy] of DIRS) {
    const line = [{ x, y }]
    for (const s of [1, -1]) {
      let nx = x + dx * s
      let ny = y + dy * s
      while (nx >= 0 && nx < N && ny >= 0 && ny < N && board.value[ny][nx] === p) {
        line.push({ x: nx, y: ny })
        nx += dx * s
        ny += dy * s
      }
    }
    if (line.length >= 5) return line
  }
  return null
}

function place(x: number, y: number) {
  board.value[y][x] = turn.value
  history.value.push({ x, y, p: turn.value })
  const line = checkWin(x, y, turn.value)
  if (line) {
    winner.value = turn.value
    winLine.value = line
    recordStats()
    return
  }
  turn.value = turn.value === 1 ? 2 : 1
}

function onTap(x: number, y: number) {
  if (winner.value || isDraw.value || thinking.value) return
  if (mode.value === 'ai' && turn.value !== 1) return
  if (board.value[y][x]) return
  place(x, y)
  if (mode.value === 'ai' && !winner.value && !isDraw.value) {
    thinking.value = true
    const token = ++aiToken
    setTimeout(() => {
      if (token !== aiToken) return
      const mv = aiMove()
      thinking.value = false
      if (mv) place(mv.x, mv.y)
    }, 320)
  }
}

function undo() {
  if (!history.value.length) return
  aiToken++
  thinking.value = false
  const steps = mode.value === 'ai' ? Math.min(2, history.value.length) : 1
  for (let i = 0; i < steps; i++) {
    const h = history.value.pop()!
    board.value[h.y][h.x] = 0
  }
  winner.value = 0
  winLine.value = []
  turn.value = history.value.length % 2 === 0 ? 1 : 2
  // 人机模式悔棋后若轮到电脑（只剩一步可悔的极端情况），交还黑棋
  if (mode.value === 'ai' && turn.value === 2) turn.value = 1
}

/** 在 (x,y) 落 p 子时单方向的棋型分：连子数 + 两端开放情况 */
function dirScore(x: number, y: number, dx: number, dy: number, p: number): number {
  let count = 1
  let open = 0
  for (const s of [1, -1]) {
    let nx = x + dx * s
    let ny = y + dy * s
    while (nx >= 0 && nx < N && ny >= 0 && ny < N && board.value[ny][nx] === p) {
      count++
      nx += dx * s
      ny += dy * s
    }
    if (nx >= 0 && nx < N && ny >= 0 && ny < N && board.value[ny][nx] === 0) open++
  }
  if (count >= 5) return 1000000
  if (count === 4) return open === 2 ? 120000 : open === 1 ? 12000 : 0
  if (count === 3) return open === 2 ? 6000 : open === 1 ? 600 : 0
  if (count === 2) return open === 2 ? 400 : open === 1 ? 60 : 0
  return open === 2 ? 20 : open === 1 ? 4 : 0
}
function pointScore(x: number, y: number, p: number): number {
  let sum = 0
  let best = 0
  for (const [dx, dy] of DIRS) {
    const s = dirScore(x, y, dx, dy, p)
    sum += s
    if (s > best) best = s
  }
  // 双三/双四等复合威胁额外加权
  return sum + best * 0.5
}

/** 电脑（白棋）：只评估已有棋子周围两格内的空点，进攻分 + 防守分 */
function aiMove(): { x: number; y: number } | null {
  if (!history.value.length) return { x: 7, y: 7 }
  const cand = new Set<string>()
  for (const h of history.value) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const x = h.x + dx
        const y = h.y + dy
        if (x >= 0 && x < N && y >= 0 && y < N && !board.value[y][x]) cand.add(x + ',' + y)
      }
    }
  }
  let bestScore = -1
  let best: { x: number; y: number }[] = []
  for (const key of cand) {
    const [x, y] = key.split(',').map(Number)
    const atk = pointScore(x, y, 2)
    const def = pointScore(x, y, 1)
    const center = 14 - (Math.abs(x - 7) + Math.abs(y - 7))
    const score = atk + def * 0.92 + center
    if (score > bestScore + 1) {
      bestScore = score
      best = [{ x, y }]
    } else if (score >= bestScore - 1) {
      best.push({ x, y })
    }
  }
  if (!best.length) return null
  return best[Math.floor(Math.random() * best.length)]
}

const px = (i: number) => PAD + i * CELL
</script>

<template>
  <div class="page">
    <div class="wrap">
      <div class="top">
        <RouterLink class="back" to="/">‹ 返回</RouterLink>
        <h1>五子棋</h1>
        <span></span>
      </div>
      <p class="sub">率先在横、竖、斜任意方向连成五子者获胜</p>

      <div class="chips">
        <button :class="{ on: mode === 'ai' }" @click="setMode('ai')">电脑模式</button>
        <button :class="{ on: mode === 'pvp' }" @click="setMode('pvp')">双人游玩</button>
      </div>

      <div class="stats num">{{ stats.w }} 胜 {{ stats.l }} 负 {{ stats.d }} 和</div>
      <div class="status">
        <span class="dot" :class="turn === 1 ? 'black' : 'white'"></span>
        <span>{{ status }}</span>
        <span class="count">第 {{ history.length + (winner || isDraw ? 0 : 1) }} 手</span>
      </div>

      <div class="board-box">
        <svg class="board" :viewBox="`0 0 ${SIZE} ${SIZE}`" role="img" aria-label="五子棋棋盘">
          <defs>
            <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#e8c890" />
              <stop offset="0.5" stop-color="#dcb478" />
              <stop offset="1" stop-color="#d2a866" />
            </linearGradient>
            <radialGradient id="stoneB" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0" stop-color="#6b6b72" />
              <stop offset="0.45" stop-color="#26262b" />
              <stop offset="1" stop-color="#0c0c0f" />
            </radialGradient>
            <radialGradient id="stoneW" cx="0.35" cy="0.3" r="0.9">
              <stop offset="0" stop-color="#ffffff" />
              <stop offset="0.7" stop-color="#f1ede4" />
              <stop offset="1" stop-color="#cfc8b8" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" :width="SIZE" :height="SIZE" rx="14" fill="url(#wood)" />
          <!-- 木纹 -->
          <g stroke="#b98d4f" stroke-width="1.4" fill="none" opacity="0.35">
            <path d="M0 70 C 150 58, 380 84, 564 64" />
            <path d="M0 170 C 170 186, 360 156, 564 178" />
            <path d="M0 285 C 140 270, 400 300, 564 278" />
            <path d="M0 395 C 180 410, 350 384, 564 402" />
            <path d="M0 500 C 160 488, 390 514, 564 496" />
          </g>
          <g stroke="#5d4322" stroke-width="1.3">
            <line v-for="i in N" :key="'h' + i" :x1="px(0)" :y1="px(i - 1)" :x2="px(N - 1)" :y2="px(i - 1)" />
            <line v-for="i in N" :key="'v' + i" :x1="px(i - 1)" :y1="px(0)" :x2="px(i - 1)" :y2="px(N - 1)" />
          </g>
          <rect :x="px(0) - 5" :y="px(0) - 5" :width="CELL * (N - 1) + 10" :height="CELL * (N - 1) + 10" fill="none" stroke="#5d4322" stroke-width="2.4" />
          <g fill="#5d4322">
            <template v-for="sx in STARS" :key="'s' + sx">
              <circle v-for="sy in STARS" :key="sx + '-' + sy" :cx="px(sx)" :cy="px(sy)" r="4.2" />
            </template>
          </g>
          <!-- 棋子 -->
          <g v-for="h in history" :key="h.x + ',' + h.y">
            <circle :cx="px(h.x)" :cy="px(h.y) + 1.6" r="16" fill="rgba(60,40,10,.28)" />
            <circle
              :cx="px(h.x)" :cy="px(h.y)" r="16"
              :fill="h.p === 1 ? 'url(#stoneB)' : 'url(#stoneW)'"
              :stroke="winSet.has(h.x + ',' + h.y) ? '#e23b3b' : 'rgba(0,0,0,.25)'"
              :stroke-width="winSet.has(h.x + ',' + h.y) ? 3 : 1"
            />
          </g>
          <!-- 最后一手标记 -->
          <circle v-if="last && !winner" :cx="px(last.x)" :cy="px(last.y)" r="4.6" fill="#e23b3b" />
          <!-- 点击层 -->
          <g fill="transparent">
            <template v-for="y in N" :key="'r' + y">
              <circle
                v-for="x in N" :key="x + ',' + y"
                :cx="px(x - 1)" :cy="px(y - 1)" r="17.5"
                class="tap" @click="onTap(x - 1, y - 1)"
              />
            </template>
          </g>
        </svg>

        <div v-if="winner || isDraw" class="overlay">
          <div class="panel">
            <div class="panel-title">{{ isDraw ? '平局' : winner === 1 ? (mode === 'ai' ? '你赢了 🎉' : '黑棋获胜 🎉') : mode === 'ai' ? '电脑获胜' : '白棋获胜 🎉' }}</div>
            <p class="panel-sub">共 {{ history.length }} 手</p>
            <button class="primary" @click="restart">再来一局</button>
          </div>
        </div>
      </div>

      <div class="controls">
        <button :disabled="!history.length" @click="undo">悔棋</button>
        <button @click="restart">重新开始</button>
      </div>
      <p class="hint">黑方 / 先手 · 白方 / 后手 · 点击棋盘交叉点落子 · 支持悔棋功能</p>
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
.chips { display: flex; gap: 6px; justify-content: center; margin-bottom: 10px; flex-wrap: wrap; }
.chips button { min-height: 34px; padding: 6px 18px; border-radius: 999px; border: 1px solid rgba(127,127,127,.3); background: #fff; color: inherit; font: inherit; font-size: 13px; cursor: pointer; touch-action: manipulation; }
.chips button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
.status { display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14px; margin-bottom: 10px; min-height: 22px; }
.dot { width: 16px; height: 16px; border-radius: 50%; flex: none; box-shadow: inset -2px -3px 5px rgba(0,0,0,.25), 0 1px 3px rgba(0,0,0,.25); }
.dot.black { background: radial-gradient(circle at 35% 30%, #6b6b72, #141418 70%); }
.dot.white { background: radial-gradient(circle at 35% 30%, #fff, #d8d2c2 75%); border: 1px solid rgba(0,0,0,.15); box-sizing: border-box; }
.count { color: #6b7280; font-size: 12px; }
.board-box { position: relative; width: min(94vw, 520px, 66dvh); margin: 0 auto; }
.board { display: block; width: 100%; height: auto; border-radius: 14px; box-shadow: 0 10px 30px rgba(93,67,34,.28); touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.tap { cursor: pointer; }
.overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(40,28,10,.38); border-radius: 14px; }
.panel { background: rgba(255,255,255,.96); border-radius: 16px; padding: 22px 34px; text-align: center; box-shadow: 0 12px 36px rgba(0,0,0,.25); }
.panel-title { font-size: 22px; font-weight: 700; }
.panel-sub { color: #6b7280; font-size: 13px; margin: 6px 0 14px; }
.primary { min-height: 40px; padding: 8px 26px; border: 0; border-radius: 999px; background: #2563eb; color: #fff; font: inherit; font-size: 14px; cursor: pointer; }
.controls { display: flex; gap: 8px; justify-content: center; margin-top: 14px; }
.controls button { min-height: 38px; padding: 7px 22px; border-radius: 999px; border: 1px solid rgba(127,127,127,.3); background: #fff; color: inherit; font: inherit; font-size: 13.5px; cursor: pointer; touch-action: manipulation; }
.controls button:disabled { opacity: .45; cursor: default; }
.hint { text-align: center; color: #6b7280; font-size: 11.5px; margin-top: 10px; }

  html.dark .page{ background: #17181a; color: #eee; }
  html.dark .back{ background: rgba(36,37,40,.7); }
  html.dark .chips button,html.dark .controls button{ background: #242528; }
  html.dark .chips button.on{ background: #2563eb; }
  html.dark .panel{ background: rgba(36,37,40,.97); color: #eee; }

.stats{text-align:center;color:#6b7280;font-size:12px;margin-bottom:6px}
</style>
