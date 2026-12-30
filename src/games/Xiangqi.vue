<script setup lang="ts">
// 中国象棋：原创实现。完整走法规则（马腿/象眼/炮架/九宫/过河兵/将帅照面），
// 人机三档 minimax alpha-beta、预置残局挑战、双人模式。
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'

useHead({ title: '象棋 · 星聚导航', meta: [{ name: 'description', content: '中国象棋小游戏：人机三档难度、残局挑战与双人对弈' }] })

type Color = 'r' | 'b'
type Kind = 'K' | 'A' | 'B' | 'N' | 'R' | 'C' | 'P'
interface Piece { kind: Kind; color: Color }
interface Move { fx: number; fy: number; tx: number; ty: number; captured: Piece | null }
type Board = (Piece | null)[][]

const CHARS: Record<Color, Record<Kind, string>> = {
  r: { K: '帥', A: '仕', B: '相', N: '傌', R: '俥', C: '炮', P: '兵' },
  b: { K: '將', A: '士', B: '象', N: '馬', R: '車', C: '炮', P: '卒' },
}
const VALUES: Record<Kind, number> = { K: 100000, R: 600, C: 300, N: 270, A: 120, B: 120, P: 60 }
const CELL = 56
const PAD = 36
const W = PAD * 2 + CELL * 8
const H = PAD * 2 + CELL * 9
const px = (x: number) => PAD + x * CELL
const py = (y: number) => PAD + y * CELL
const MARKS: [number, number][] = [
  [1, 2], [7, 2], [1, 7], [7, 7],
  [0, 3], [2, 3], [4, 3], [6, 3], [8, 3],
  [0, 6], [2, 6], [4, 6], [6, 6], [8, 6],
]

// ---------- 局面 ----------
function emptyBoard(): Board {
  return Array.from({ length: 10 }, () => Array(9).fill(null))
}
function standardBoard(): Board {
  const bd = emptyBoard()
  const back: Kind[] = ['R', 'N', 'B', 'A', 'K', 'A', 'B', 'N', 'R']
  back.forEach((k, x) => {
    bd[0][x] = { kind: k, color: 'b' }
    bd[9][x] = { kind: k, color: 'r' }
  })
  for (const x of [1, 7]) {
    bd[2][x] = { kind: 'C', color: 'b' }
    bd[7][x] = { kind: 'C', color: 'r' }
  }
  for (const x of [0, 2, 4, 6, 8]) {
    bd[3][x] = { kind: 'P', color: 'b' }
    bd[6][x] = { kind: 'P', color: 'r' }
  }
  return bd
}
interface Preset { name: string; desc: string; pieces: [Kind, Color, number, number][] }
const PRESETS: Preset[] = [
  {
    name: '八卦阵法', desc: '红方车炮马兵压境，破士象防线',
    pieces: [
      ['K', 'r', 4, 9], ['A', 'r', 3, 9], ['A', 'r', 5, 9], ['R', 'r', 3, 5], ['C', 'r', 4, 6], ['N', 'r', 6, 5], ['P', 'r', 4, 4],
      ['K', 'b', 4, 0], ['A', 'b', 3, 0], ['A', 'b', 5, 0], ['B', 'b', 2, 0], ['B', 'b', 6, 0], ['R', 'b', 0, 0], ['N', 'b', 8, 2],
      ['P', 'b', 4, 3], ['P', 'b', 2, 3], ['P', 'b', 6, 3],
    ],
  },
  {
    name: '很二棋局', desc: '红方马炮兵联攻，黑车虎视眈眈',
    pieces: [
      ['K', 'r', 5, 9], ['A', 'r', 4, 8], ['B', 'r', 2, 9], ['B', 'r', 6, 9], ['N', 'r', 3, 4], ['C', 'r', 7, 5], ['P', 'r', 5, 3],
      ['K', 'b', 4, 0], ['A', 'b', 5, 1], ['B', 'b', 6, 2], ['R', 'b', 0, 1], ['N', 'b', 2, 2], ['P', 'b', 0, 3], ['P', 'b', 8, 3],
    ],
  },
  {
    name: '七星会阵', desc: '红方双车双兵临城，速战速决',
    pieces: [
      ['K', 'r', 5, 9], ['A', 'r', 3, 8], ['A', 'r', 5, 8], ['R', 'r', 1, 4], ['R', 'r', 7, 4], ['P', 'r', 3, 2], ['P', 'r', 5, 2],
      ['K', 'b', 4, 0], ['A', 'b', 3, 1], ['A', 'b', 5, 1], ['B', 'b', 2, 2], ['B', 'b', 6, 2], ['C', 'b', 0, 4], ['P', 'b', 2, 4], ['P', 'b', 6, 4],
    ],
  },
]
function presetBoard(i: number): Board {
  const bd = emptyBoard()
  for (const [kind, color, x, y] of PRESETS[i].pieces) bd[y][x] = { kind, color }
  return bd
}

// ---------- 状态 ----------
type Mode = 'ai' | 'challenge' | 'pvp'
const mode = ref<Mode>('ai')
const difficulty = ref<1 | 2 | 3>(2)
const presetIdx = ref(0)
const board = ref<Board>(standardBoard())
const turn = ref<Color>('r')
const selected = ref<{ x: number; y: number } | null>(null)
const lastMove = ref<Move | null>(null)
const result = ref<{ winner: Color; reason: string } | null>(null)
const thinking = ref(false)
const capByRed = ref<Piece[]>([]) // 红方吃掉的黑子
const capByBlack = ref<Piece[]>([])
interface Snapshot { board: Board; turn: Color; lastMove: Move | null; capByRed: Piece[]; capByBlack: Piece[] }
const history = ref<Snapshot[]>([])
let aiToken = 0

const clone = (bd: Board): Board => bd.map((row) => [...row])
const inCheckNow = computed(() => !result.value && inCheck(board.value, turn.value))
const status = computed(() => {
  if (result.value) return (result.value.winner === 'r' ? '红方' : '黑方') + '获胜（' + result.value.reason + '）'
  if (thinking.value) return '电脑思考中…'
  const who = mode.value === 'pvp'
    ? turn.value === 'r' ? '红方走棋' : '黑方走棋'
    : turn.value === 'r' ? '轮到你走（红方）' : '电脑走棋（黑方）'
  return inCheckNow.value ? '将军！' + who : who
})
const legalTargets = computed(() => {
  if (!selected.value || result.value) return [] as Move[]
  return legalMoves(board.value, turn.value).filter((m) => m.fx === selected.value!.x && m.fy === selected.value!.y)
})

function restart() {
  aiToken++
  board.value = mode.value === 'challenge' ? presetBoard(presetIdx.value) : standardBoard()
  turn.value = 'r'
  selected.value = null
  lastMove.value = null
  result.value = null
  thinking.value = false
  capByRed.value = []
  capByBlack.value = []
  history.value = []
}
function setMode(m: Mode) {
  if (mode.value === m) return
  mode.value = m
  restart()
}
function setPreset(i: number) {
  presetIdx.value = i
  restart()
}

// ---------- 走法规则 ----------
const inside = (x: number, y: number) => x >= 0 && x <= 8 && y >= 0 && y <= 9
const inPalace = (color: Color, x: number, y: number) =>
  x >= 3 && x <= 5 && (color === 'r' ? y >= 7 && y <= 9 : y >= 0 && y <= 2)
const crossedRiver = (color: Color, y: number) => (color === 'r' ? y <= 4 : y >= 5)

/** 伪合法落点（不考虑走后自将是否被将） */
function pseudoDests(bd: Board, x: number, y: number): [number, number][] {
  const p = bd[y][x]
  if (!p) return []
  const out: [number, number][] = []
  const push = (tx: number, ty: number) => {
    if (!inside(tx, ty)) return
    const t = bd[ty][tx]
    if (!t || t.color !== p.color) out.push([tx, ty])
  }
  const ORTH: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  switch (p.kind) {
    case 'R':
      for (const [dx, dy] of ORTH) {
        let tx = x + dx
        let ty = y + dy
        while (inside(tx, ty)) {
          if (!bd[ty][tx]) out.push([tx, ty])
          else { push(tx, ty); break }
          tx += dx; ty += dy
        }
      }
      break
    case 'C':
      for (const [dx, dy] of ORTH) {
        let tx = x + dx
        let ty = y + dy
        let screen = false
        while (inside(tx, ty)) {
          const t = bd[ty][tx]
          if (!screen) {
            if (!t) out.push([tx, ty])
            else screen = true
          } else if (t) {
            push(tx, ty)
            break
          }
          tx += dx; ty += dy
        }
      }
      break
    case 'N':
      for (const [dx, dy] of [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]] as [number, number][]) {
        const legX = Math.abs(dx) === 2 ? x + Math.sign(dx) : x
        const legY = Math.abs(dy) === 2 ? y + Math.sign(dy) : y
        if (inside(legX, legY) && !bd[legY][legX]) push(x + dx, y + dy)
      }
      break
    case 'B':
      for (const [dx, dy] of [[2, 2], [2, -2], [-2, 2], [-2, -2]] as [number, number][]) {
        const tx = x + dx
        const ty = y + dy
        if (!inside(tx, ty)) continue
        if (p.color === 'r' ? ty < 5 : ty > 4) continue // 象不过河
        if (!bd[y + dy / 2][x + dx / 2]) push(tx, ty) // 塞象眼
      }
      break
    case 'A':
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as [number, number][]) {
        if (inPalace(p.color, x + dx, y + dy)) push(x + dx, y + dy)
      }
      break
    case 'K':
      for (const [dx, dy] of ORTH) {
        if (inPalace(p.color, x + dx, y + dy)) push(x + dx, y + dy)
      }
      break
    case 'P': {
      push(x, y + (p.color === 'r' ? -1 : 1))
      if (crossedRiver(p.color, y)) {
        push(x - 1, y)
        push(x + 1, y)
      }
      break
    }
  }
  return out
}

/** (x,y) 是否被 byColor 一方攻击（含将帅照面） */
function isAttacked(bd: Board, x: number, y: number, by: Color): boolean {
  const ORTH: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  for (const [dx, dy] of ORTH) {
    let tx = x + dx
    let ty = y + dy
    let seen = 0
    while (inside(tx, ty)) {
      const t = bd[ty][tx]
      if (t) {
        seen++
        if (seen === 1) {
          if (t.color === by && (t.kind === 'R' || (t.kind === 'K' && dx === 0))) return true
          // 贴身将/兵（兵的侧攻另算，这里只算正前方一格）
          if (t.color === by && t.kind === 'P' && dx === 0 && dy === (by === 'r' ? 1 : -1)) return true
        } else {
          if (t.color === by && t.kind === 'C') return true
          break
        }
      }
      tx += dx; ty += dy
    }
  }
  // 马攻（查蹩腿）
  for (const [dx, dy] of [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]] as [number, number][]) {
    const hx = x + dx
    const hy = y + dy
    if (!inside(hx, hy)) continue
    const t = bd[hy][hx]
    if (!t || t.color !== by || t.kind !== 'N') continue
    const legX = Math.abs(dx) === 2 ? x + Math.sign(dx) : hx
    const legY = Math.abs(dy) === 2 ? y + Math.sign(dy) : hy
    if (!bd[legY][legX]) return true
  }
  // 兵的横攻（过河后）
  for (const dx of [-1, 1]) {
    const tx = x + dx
    if (!inside(tx, y)) continue
    const t = bd[y][tx]
    if (t && t.color === by && t.kind === 'P' && crossedRiver(by, y)) return true
  }
  // 士/象/将贴身（九宫附近才可能，只为完整性）
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as [number, number][]) {
    const tx = x + dx
    const ty = y + dy
    if (!inside(tx, ty)) continue
    const t = bd[ty][tx]
    if (t && t.color === by && t.kind === 'A') return true
    const bx = x + dx * 2
    const byy = y + dy * 2
    if (inside(bx, byy)) {
      const b = bd[byy][bx]
      if (b && b.color === by && b.kind === 'B' && !bd[ty][tx]) return true
    }
  }
  return false
}
function findKing(bd: Board, color: Color): { x: number; y: number } | null {
  for (let y = 0; y < 10; y++) for (let x = 0; x < 9; x++) {
    const p = bd[y][x]
    if (p && p.kind === 'K' && p.color === color) return { x, y }
  }
  return null
}
function inCheck(bd: Board, color: Color): boolean {
  const k = findKing(bd, color)
  if (!k) return true
  return isAttacked(bd, k.x, k.y, color === 'r' ? 'b' : 'r')
}

/** 全部合法着法（走后自将不被将，含照面） */
function legalMoves(input: Board, color: Color): Move[] {
  const bd = clone(input) // 内部试走会原地改盘，必须克隆，避免触发响应式无限重算
  const out: Move[] = []
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 9; x++) {
      const p = bd[y][x]
      if (!p || p.color !== color) continue
      for (const [tx, ty] of pseudoDests(bd, x, y)) {
        const captured = bd[ty][tx]
        bd[ty][tx] = p
        bd[y][x] = null
        if (!inCheck(bd, color)) out.push({ fx: x, fy: y, tx, ty, captured })
        bd[y][x] = p
        bd[ty][tx] = captured
      }
    }
  }
  return out
}

// ---------- AI：minimax + alpha-beta，材质评估 ----------
function evaluate(bd: Board): number {
  let score = 0
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 9; x++) {
      const p = bd[y][x]
      if (!p) continue
      let v = VALUES[p.kind]
      if (p.kind === 'P' && crossedRiver(p.color, y)) v += 60
      score += p.color === 'r' ? v : -v
    }
  }
  return score
}
function minimax(bd: Board, depth: number, alpha: number, beta: number, color: Color): number {
  if (depth === 0) return evaluate(bd)
  const moves = legalMoves(bd, color)
  if (!moves.length) return color === 'r' ? -99999 - depth : 99999 + depth // 将死/困毙
  moves.sort((a, b) => (b.captured ? VALUES[b.captured.kind] : 0) - (a.captured ? VALUES[a.captured.kind] : 0))
  const next: Color = color === 'r' ? 'b' : 'r'
  if (color === 'r') {
    let best = -Infinity
    for (const m of moves) {
      const p = bd[m.fy][m.fx]
      bd[m.ty][m.tx] = p; bd[m.fy][m.fx] = null
      best = Math.max(best, minimax(bd, depth - 1, alpha, beta, next))
      bd[m.fy][m.fx] = p; bd[m.ty][m.tx] = m.captured
      alpha = Math.max(alpha, best)
      if (alpha >= beta) break
    }
    return best
  }
  let best = Infinity
  for (const m of moves) {
    const p = bd[m.fy][m.fx]
    bd[m.ty][m.tx] = p; bd[m.fy][m.fx] = null
    best = Math.min(best, minimax(bd, depth - 1, alpha, beta, next))
    bd[m.fy][m.fx] = p; bd[m.ty][m.tx] = m.captured
    beta = Math.min(beta, best)
    if (alpha >= beta) break
  }
  return best
}
function aiBestMove(): Move | null {
  const bd = clone(board.value)
  const moves = legalMoves(bd, 'b')
  if (!moves.length) return null
  moves.sort((a, b) => (b.captured ? VALUES[b.captured.kind] : 0) - (a.captured ? VALUES[a.captured.kind] : 0))
  let bestScore = Infinity
  const scored: { m: Move; s: number }[] = []
  for (const m of moves) {
    const p = bd[m.fy][m.fx]
    bd[m.ty][m.tx] = p; bd[m.fy][m.fx] = null
    const s = minimax(bd, difficulty.value - 1, -Infinity, Infinity, 'r')
    bd[m.fy][m.fx] = p; bd[m.ty][m.tx] = m.captured
    scored.push({ m, s })
    if (s < bestScore) bestScore = s
  }
  const near = scored.filter((x) => x.s <= bestScore + 4)
  return near[Math.floor(Math.random() * near.length)].m
}

// ---------- 落子流程 ----------
function doMove(m: Move) {
  history.value.push({
    board: clone(board.value), turn: turn.value, lastMove: lastMove.value,
    capByRed: [...capByRed.value], capByBlack: [...capByBlack.value],
  })
  const bd = clone(board.value)
  const p = bd[m.fy][m.fx]!
  const captured = bd[m.ty][m.tx]
  bd[m.ty][m.tx] = p
  bd[m.fy][m.fx] = null
  board.value = bd
  if (captured) {
    if (p.color === 'r') capByRed.value = [...capByRed.value, captured]
    else capByBlack.value = [...capByBlack.value, captured]
  }
  lastMove.value = { ...m, captured }
  selected.value = null
  turn.value = turn.value === 'r' ? 'b' : 'r'
  if (!legalMoves(board.value, turn.value).length) {
    result.value = {
      winner: p.color,
      reason: inCheck(board.value, turn.value) ? '将死' : '困毙',
    }
    return
  }
  if (mode.value !== 'pvp' && turn.value === 'b') scheduleAi()
}
function scheduleAi() {
  thinking.value = true
  const token = ++aiToken
  setTimeout(() => {
    if (token !== aiToken) return
    const mv = aiBestMove()
    thinking.value = false
    if (mv) doMove(mv)
  }, 360)
}
function onTap(x: number, y: number) {
  if (result.value || thinking.value) return
  if (mode.value !== 'pvp' && turn.value !== 'r') return
  const p = board.value[y][x]
  if (selected.value) {
    const m = legalTargets.value.find((t) => t.tx === x && t.ty === y)
    if (m) return doMove(m)
  }
  if (p && p.color === turn.value) {
    selected.value = selected.value?.x === x && selected.value?.y === y ? null : { x, y }
  } else {
    selected.value = null
  }
}
function undo() {
  if (!history.value.length) return
  aiToken++
  thinking.value = false
  // 人机/挑战退一回合（两步）；若刚将死电脑，只退玩家那步
  let steps = mode.value === 'pvp' ? 1 : 2
  if (result.value && result.value.winner === 'r' && mode.value !== 'pvp') steps = 1
  let snap: Snapshot | undefined
  for (let i = 0; i < steps && history.value.length; i++) snap = history.value.pop()
  if (!snap) return
  board.value = snap.board
  turn.value = snap.turn
  lastMove.value = snap.lastMove
  capByRed.value = snap.capByRed
  capByBlack.value = snap.capByBlack
  selected.value = null
  result.value = null
}
const pieceList = computed(() => {
  const out: { x: number; y: number; p: Piece }[] = []
  board.value.forEach((row, y) => row.forEach((p, x) => { if (p) out.push({ x, y, p }) }))
  return out
})
</script>

<template>
  <div class="page">
    <div class="wrap">
      <div class="top">
        <RouterLink class="back" to="/">‹ 返回</RouterLink>
        <h1>象棋</h1>
        <span></span>
      </div>
      <p class="sub">红方先行 · 人机对弈 / 双人对弈 / 挑战棋局</p>

      <div class="chips">
        <button :class="{ on: mode === 'ai' }" @click="setMode('ai')">人机对弈</button>
        <button :class="{ on: mode === 'challenge' }" @click="setMode('challenge')">挑战棋局</button>
        <button :class="{ on: mode === 'pvp' }" @click="setMode('pvp')">双人对弈</button>
      </div>
      <div v-if="mode !== 'pvp'" class="chips small">
        
        <button :class="{ on: difficulty === 1 }" @click="difficulty = 1">菜鸟水平</button>
        <button :class="{ on: difficulty === 2 }" @click="difficulty = 2">中级水平</button>
        <button :class="{ on: difficulty === 3 }" @click="difficulty = 3">高手水平</button>
      </div>
      <div v-if="mode === 'challenge'" class="chips small">
        <button v-for="(pr, i) in PRESETS" :key="pr.name" :class="{ on: presetIdx === i }" @click="setPreset(i)">{{ pr.name }}</button>
      </div>
      <p v-if="mode === 'challenge'" class="preset-desc">{{ PRESETS[presetIdx].desc }}（红方先行）</p>

      <div class="status" :class="{ check: inCheckNow }">{{ status }}</div>

      <div class="board-box">
        <svg class="board" :viewBox="`0 0 ${W} ${H}`" role="img" aria-label="中国象棋棋盘">
          <defs>
            <linearGradient id="xqwood" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#f6e3bc" />
              <stop offset="0.55" stop-color="#f0d5a2" />
              <stop offset="1" stop-color="#e8c88f" />
            </linearGradient>
            <radialGradient id="xqpiece" cx="0.38" cy="0.32" r="0.95">
              <stop offset="0" stop-color="#fff8ea" />
              <stop offset="0.75" stop-color="#f7e8c8" />
              <stop offset="1" stop-color="#e6cf9e" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" :width="W" :height="H" rx="12" fill="url(#xqwood)" />
          <g stroke="#c9a45f" stroke-width="1.2" fill="none" opacity="0.4">
            <path d="M0 90 C 140 80, 380 100, 520 86" />
            <path d="M0 300 C 160 314, 360 290, 520 306" />
            <path d="M0 490 C 150 478, 370 502, 520 486" />
          </g>
          <g stroke="#7a5a2e" stroke-width="1.6">
            <line v-for="y in 10" :key="'h' + y" :x1="px(0)" :y1="py(y - 1)" :x2="px(8)" :y2="py(y - 1)" />
            <line :x1="px(0)" :y1="py(0)" :x2="px(0)" :y2="py(9)" />
            <line :x1="px(8)" :y1="py(0)" :x2="px(8)" :y2="py(9)" />
            <template v-for="x in 7" :key="'v' + x">
              <line :x1="px(x)" :y1="py(0)" :x2="px(x)" :y2="py(4)" />
              <line :x1="px(x)" :y1="py(5)" :x2="px(x)" :y2="py(9)" />
            </template>
            <!-- 九宫斜线 -->
            <line :x1="px(3)" :y1="py(0)" :x2="px(5)" :y2="py(2)" />
            <line :x1="px(5)" :y1="py(0)" :x2="px(3)" :y2="py(2)" />
            <line :x1="px(3)" :y1="py(7)" :x2="px(5)" :y2="py(9)" />
            <line :x1="px(5)" :y1="py(7)" :x2="px(3)" :y2="py(9)" />
          </g>
          <rect :x="px(0) - 7" :y="py(0) - 7" :width="CELL * 8 + 14" :height="CELL * 9 + 14" fill="none" stroke="#7a5a2e" stroke-width="3" />
          <!-- 炮/兵位标记 -->
          <g stroke="#7a5a2e" stroke-width="1.6" fill="none">
            <template v-for="[mx, my] in MARKS" :key="mx + ',' + my">
              <path v-if="mx > 0" :d="`M ${px(mx) - 14} ${py(my) - 6} h 8 v -8 M ${px(mx) - 14} ${py(my) + 6} h 8 v 8`" />
              <path v-if="mx < 8" :d="`M ${px(mx) + 14} ${py(my) - 6} h -8 v -8 M ${px(mx) + 14} ${py(my) + 6} h -8 v 8`" />
            </template>
          </g>
          <text :x="px(1.6)" :y="py(4.5)" class="river">楚 河</text>
          <text :x="px(6.4)" :y="py(4.5)" class="river">漢 界</text>

          <!-- 上一步标记 -->
          <g v-if="lastMove" fill="none" stroke="#b0894f" stroke-width="2" stroke-dasharray="4 3">
            <rect :x="px(lastMove.fx) - 27" :y="py(lastMove.fy) - 27" width="54" height="54" rx="8" />
            <rect :x="px(lastMove.tx) - 27" :y="py(lastMove.ty) - 27" width="54" height="54" rx="8" />
          </g>
          <!-- 可走点 -->
          <g v-for="m in legalTargets" :key="m.tx + ',' + m.ty">
            <circle v-if="!m.captured" :cx="px(m.tx)" :cy="py(m.ty)" r="7" fill="#22a06b" opacity="0.8" />
            <circle v-else :cx="px(m.tx)" :cy="py(m.ty)" r="28.5" fill="none" stroke="#e23b3b" stroke-width="2.6" class="pulse" />
          </g>
          <!-- 棋子 -->
          <g
            v-for="it in pieceList" :key="it.x + ',' + it.y"
            :transform="selected && selected.x === it.x && selected.y === it.y ? `translate(0,-4)` : undefined"
          >
            <circle :cx="px(it.x)" :cy="py(it.y) + 2" r="25.5" fill="rgba(90,64,20,.28)" />
            <circle
              :cx="px(it.x)" :cy="py(it.y)" r="25.5" fill="url(#xqpiece)"
              :stroke="selected && selected.x === it.x && selected.y === it.y ? '#2563eb' : it.p.color === 'r' ? '#c0392b' : '#33302c'"
              :stroke-width="selected && selected.x === it.x && selected.y === it.y ? 3.2 : 2"
            />
            <circle :cx="px(it.x)" :cy="py(it.y)" r="20.5" fill="none" :stroke="it.p.color === 'r' ? '#c0392b' : '#33302c'" stroke-width="1.3" opacity="0.75" />
            <text :x="px(it.x)" :y="py(it.y)" class="piece-char" :fill="it.p.color === 'r' ? '#c0392b' : '#26231f'">{{ CHARS[it.p.color][it.p.kind] }}</text>
          </g>
          <!-- 点击层 -->
          <g fill="transparent">
            <template v-for="y in 10" :key="'r' + y">
              <circle v-for="x in 9" :key="x + ',' + y" :cx="px(x - 1)" :cy="py(y - 1)" r="27.5" class="tap" @click="onTap(x - 1, y - 1)" />
            </template>
          </g>
        </svg>

        <div v-if="result" class="overlay">
          <div class="panel">
            <div class="panel-title">
              {{ mode === 'pvp' ? (result.winner === 'r' ? '红方获胜 🎉' : '黑方获胜 🎉') : result.winner === 'r' ? '你赢了 🎉' : '电脑获胜' }}
            </div>
            <p class="panel-sub">{{ result.reason }} · 共 {{ history.length }} 步</p>
            <button class="primary" @click="restart">再来一局</button>
          </div>
        </div>
      </div>

      <div class="captured">
        <span>红方吃：<b class="cap-b">{{ capByRed.map((p) => CHARS.b[p.kind]).join(' ') || '—' }}</b></span>
        <span>黑方吃：<b class="cap-r">{{ capByBlack.map((p) => CHARS.r[p.kind]).join(' ') || '—' }}</b></span>
      </div>
      <div class="controls">
        <button :disabled="!history.length" @click="undo">悔棋</button>
        <button @click="restart">重新开始</button>
      </div>
      <p class="hint">点击红棋选子，再点落点走棋。</p>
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
.chips { display: flex; gap: 6px; justify-content: center; margin-bottom: 8px; flex-wrap: wrap; align-items: center; }
.chips button { min-height: 34px; padding: 6px 16px; border-radius: 999px; border: 1px solid rgba(127,127,127,.3); background: #fff; color: inherit; font: inherit; font-size: 13px; cursor: pointer; touch-action: manipulation; }
.chips.small button { min-height: 30px; padding: 4px 14px; font-size: 12.5px; }
.chips button.on { background: #2563eb; border-color: #2563eb; color: #fff; }
.chips-label { font-size: 12.5px; color: #6b7280; }
.preset-desc { text-align: center; color: #6b7280; font-size: 12px; margin: 0 0 6px; }
.status { text-align: center; font-size: 14.5px; margin-bottom: 8px; min-height: 22px; font-weight: 600; }
.status.check { color: #e23b3b; }
.board-box { position: relative; width: min(94vw, 470px, 60dvh); margin: 0 auto; }
.board { display: block; width: 100%; height: auto; border-radius: 12px; box-shadow: 0 10px 30px rgba(122,90,46,.3); touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.tap { cursor: pointer; }
.river { font-size: 30px; fill: #8a6d3b; text-anchor: middle; dominant-baseline: central; font-family: 'KaiTi', 'STKaiti', 'PingFang SC', serif; letter-spacing: 6px; }
.piece-char { font-size: 27px; font-weight: 700; text-anchor: middle; dominant-baseline: central; font-family: 'KaiTi', 'STKaiti', 'PingFang SC', serif; pointer-events: none; }
.pulse { animation: pulse 1.1s ease-in-out infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.overlay { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(50,38,12,.36); border-radius: 12px; }
.panel { background: rgba(255,255,255,.96); border-radius: 16px; padding: 22px 34px; text-align: center; box-shadow: 0 12px 36px rgba(0,0,0,.25); }
.panel-title { font-size: 22px; font-weight: 700; }
.panel-sub { color: #6b7280; font-size: 13px; margin: 6px 0 14px; }
.primary { min-height: 40px; padding: 8px 26px; border: 0; border-radius: 999px; background: #2563eb; color: #fff; font: inherit; font-size: 14px; cursor: pointer; }
.captured { display: flex; justify-content: center; gap: 18px; flex-wrap: wrap; font-size: 12.5px; color: #6b7280; margin-top: 10px; min-height: 18px; }
.captured b { font-weight: 600; }
.cap-b { color: #33302c; }
.cap-r { color: #c0392b; }
.controls { display: flex; gap: 8px; justify-content: center; margin-top: 10px; }
.controls button { min-height: 38px; padding: 7px 22px; border-radius: 999px; border: 1px solid rgba(127,127,127,.3); background: #fff; color: inherit; font: inherit; font-size: 13.5px; cursor: pointer; touch-action: manipulation; }
.controls button:disabled { opacity: .45; cursor: default; }
.hint { text-align: center; color: #6b7280; font-size: 11.5px; margin-top: 10px; }

  html.dark .page{ background: #17181a; color: #eee; }
  html.dark .back{ background: rgba(36,37,40,.7); }
  html.dark .chips button,html.dark .controls button{ background: #242528; }
  html.dark .chips button.on{ background: #2563eb; }
  html.dark .panel{ background: rgba(36,37,40,.97); color: #eee; }
  html.dark .cap-b{ color: #ddd; }

</style>
