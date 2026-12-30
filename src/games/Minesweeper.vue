<script setup lang="ts">
// 扫雷：原创实现。首击安全（首击后布雷并避开周围一圈）、空白自动展开、
// 插旗模式 / 右键插旗、点击已翻开数字可快速展开（chord）。
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
useHead({ title: '扫雷 - 星聚导航', meta: [{ name: 'description', content: '经典扫雷小游戏，三种难度，首击安全' }] })

interface Cell {
  mine: boolean
  revealed: boolean
  flagged: boolean
  count: number // 周围雷数
  exploded: boolean // 踩中的那颗
  wrongFlag: boolean // 输局时标错的旗
}

interface Level { name: string; rows: number; cols: number; mines: number; maxW: number; font: number }
const levels: Level[] = [
  { name: '初级', rows: 9, cols: 9, mines: 10, maxW: 360, font: 17 },
  { name: '中级', rows: 16, cols: 16, mines: 40, maxW: 500, font: 14 },
  { name: '高级', rows: 16, cols: 20, mines: 60, maxW: 640, font: 13 },
]

const levelIdx = ref(0)
const level = computed(() => levels[levelIdx.value])
const cells = ref<Cell[]>(blankCells())
const status = ref<'ready' | 'playing' | 'won' | 'lost'>('ready')
const flagMode = ref(false)
const seconds = ref(0)
const flagCount = ref(0)
const overlayDismissed = ref(false)
const best = ref<number | null>(null)
function bestKey() { return 'xjdh_minesweeper_best_' + levelIdx.value }
function loadBest() { try { const v = localStorage.getItem(bestKey()); best.value = v ? Number(v) : null } catch { best.value = null } }
let pressTimer: ReturnType<typeof setTimeout> | null = null
let longPressed = false
function onPressStart(i: number) { longPressed = false; pressTimer = setTimeout(() => { longPressed = true; toggleFlag(i) }, 450) }
function onPressEnd() { if (pressTimer) clearTimeout(pressTimer) }
let minesPlaced = false
let timer: ReturnType<typeof setInterval> | null = null

const remaining = computed(() => level.value.mines - flagCount.value)
const face = computed(() => (status.value === 'won' ? '😎' : status.value === 'lost' ? '😵' : '🙂'))

function blankCells(): Cell[] {
  return Array.from({ length: level.value.rows * level.value.cols }, () => ({
    mine: false, revealed: false, flagged: false, count: 0, exploded: false, wrongFlag: false,
  }))
}

function reset(idx = levelIdx.value) {
  levelIdx.value = idx
  cells.value = blankCells()
  status.value = 'ready'
  seconds.value = 0
  flagCount.value = 0
  overlayDismissed.value = false
  minesPlaced = false
  stopTimer()
  loadBest()
}

function neighbors(i: number): number[] {
  const { rows, cols } = level.value
  const r = Math.floor(i / cols), c = i % cols
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue
      const nr = r + dr, nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc)
    }
  }
  return out
}

// 首击时布雷：避开首击格及其周围，保证第一下必是空白展开
function placeMines(safeIdx: number) {
  const safe = new Set([safeIdx, ...neighbors(safeIdx)])
  const pool = cells.value.map((_, i) => i).filter(i => !safe.has(i))
  for (let k = 0; k < level.value.mines; k++) {
    const pick = k + Math.floor(Math.random() * (pool.length - k))
    ;[pool[k], pool[pick]] = [pool[pick], pool[k]]
    cells.value[pool[k]].mine = true
  }
  cells.value.forEach((cell, i) => {
    cell.count = neighbors(i).filter(j => cells.value[j].mine).length
  })
  minesPlaced = true
}

function startTimer() {
  stopTimer()
  timer = setInterval(() => { if (seconds.value < 999) seconds.value++ }, 1000)
}
function stopTimer() {
  if (timer) { clearInterval(timer); timer = null }
}

// 翻开一格；空白格用栈做 flood fill 展开。返回是否踩雷
function reveal(i: number): boolean {
  const stack = [i]
  while (stack.length) {
    const cur = stack.pop()!
    const cell = cells.value[cur]
    if (cell.revealed || cell.flagged) continue
    cell.revealed = true
    if (cell.mine) { cell.exploded = true; return true }
    if (cell.count === 0) stack.push(...neighbors(cur))
  }
  return false
}

function checkWin() {
  const done = cells.value.every(c => c.mine || c.revealed)
  if (!done) return
  status.value = 'won'
  stopTimer()
  if (best.value === null || seconds.value < best.value) { best.value = seconds.value; try { localStorage.setItem(bestKey(), String(seconds.value)) } catch {} }
  cells.value.forEach(c => { if (c.mine && !c.flagged) { c.flagged = true; flagCount.value++ } })
}

function lose() {
  status.value = 'lost'
  stopTimer()
  cells.value.forEach(c => {
    if (c.mine && !c.flagged) c.revealed = true
    if (!c.mine && c.flagged) c.wrongFlag = true
  })
}

function toggleFlag(i: number) {
  const cell = cells.value[i]
  if (cell.revealed || status.value === 'won' || status.value === 'lost') return
  cell.flagged = !cell.flagged
  flagCount.value += cell.flagged ? 1 : -1
}

function onCellClick(i: number) {
  if (longPressed) { longPressed = false; return }
  if (status.value === 'won' || status.value === 'lost') return
  const cell = cells.value[i]
  if (flagMode.value && !cell.revealed) { toggleFlag(i); return }
  if (cell.flagged) return
  if (cell.revealed) {
    // chord：周围旗数与数字相等时，翻开其余未插旗的邻格
    if (!cell.count) return
    const around = neighbors(i)
    if (around.filter(j => cells.value[j].flagged).length !== cell.count) return
    let hit = false
    for (const j of around) {
      if (!cells.value[j].revealed && !cells.value[j].flagged && reveal(j)) hit = true
    }
    if (hit) lose(); else checkWin()
    return
  }
  if (!minesPlaced) {
    placeMines(i)
    status.value = 'playing'
    startTimer()
  }
  if (reveal(i)) lose(); else checkWin()
}

function onCellContext(e: Event, i: number) {
  e.preventDefault()
  toggleFlag(i)
}

const numColors = ['', '#2563eb', '#16a34a', '#dc2626', '#1e3a8a', '#92400e', '#0d9488', '#111827', '#6b7280']

onMounted(() => reset(0))
onUnmounted(stopTimer)
</script>

<template>
  <div class="page">
    <header class="topbar">
      <RouterLink class="back" to="/">‹ 返回</RouterLink>
      <h1>扫雷</h1>
      <span class="spacer" />
    </header>

    <p class="sub">点开格子避开雷，长按插旗</p>
    <div class="toolbar">
      <div class="seg" role="group" aria-label="难度">
        <button
          v-for="(lv, i) in levels" :key="lv.name"
          :class="{ active: levelIdx === i }" @click="reset(i)"
        >{{ lv.name }} {{ lv.rows }}×{{ lv.cols }}</button>
      </div>
      <button
        class="tool-btn" :class="{ active: flagMode }" :aria-pressed="flagMode"
        @click="flagMode = !flagMode"
      >🚩 插旗模式</button>
    </div>

    <div class="statusbar" :style="{ width: `min(92vw, ${level.maxW}px)` }">
      <span class="stat num">{{ remaining }} 剩余雷</span>
      <button class="face" :title="status === 'ready' ? '重新开始' : '再来一局'" @click="reset()">{{ face }}</button>
      <span class="stat num">{{ seconds }} 用时（秒）</span><span class="stat num">{{ best ?? '-' }} 最佳（秒）</span>
    </div>

    <div class="board-wrap" :style="{ width: `min(92vw, ${level.maxW}px)` }">
      <div
        class="board"
        :style="{ gridTemplateColumns: `repeat(${level.cols}, 1fr)`, fontSize: `${level.font}px` }"
      >
        <button
          v-for="(cell, i) in cells" :key="i"
          class="cell num"
          :class="{
            revealed: cell.revealed,
            exploded: cell.exploded,
            wrong: cell.wrongFlag,
          }"
          :style="cell.revealed && !cell.mine && cell.count ? { color: numColors[cell.count] } : undefined"
          @click="onCellClick(i)" @pointerdown="onPressStart(i)" @pointerup="onPressEnd" @pointerleave="onPressEnd"
          @contextmenu="onCellContext($event, i)"
        >
          <template v-if="cell.wrongFlag">✕</template>
          <template v-else-if="cell.flagged && !cell.revealed">🚩</template>
          <template v-else-if="cell.revealed && cell.mine">💣</template>
          <template v-else-if="cell.revealed && cell.count">{{ cell.count }}</template>
        </button>
      </div>

      <div v-if="(status === 'won' || status === 'lost') && !overlayDismissed" class="overlay">
        <p class="overlay-title">{{ status === 'won' ? '🎉 排雷成功！' : '💥 踩到雷了' }}</p>
        <p class="overlay-sub">
          {{ level.name }} · 用时 <span class="num">{{ seconds }}</span> 秒
        </p>
        <div class="overlay-btns">
          <button class="primary" @click="reset()">再来一局</button>
          <button class="ghost" @click="overlayDismissed = true">查看棋盘</button>
        </div>
      </div>
    </div>

    <p class="hint">点击翻开，长按或右键插旗；点已翻开的数字可快速展开周围</p><div class="toolbar"><button class="tool-btn" @click="reset()">重新开始</button></div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100dvh; background: var(--bg-2, #f8f9fa); color: var(--text-1, #2b2d42);
  display: flex; flex-direction: column; align-items: center;
  padding: 10px 12px 28px; box-sizing: border-box;
}
.topbar {
  width: min(92vw, 640px); display: grid; grid-template-columns: 1fr auto 1fr;
  align-items: center; margin-bottom: 14px;
}
.topbar h1 { font-size: 20px; font-weight: 700; text-align: center; }
.back {
  justify-self: start; padding: 6px 14px; border-radius: 999px;
  border: 1px solid var(--border, #e9ecef); background: var(--bg-card, #fff);
  color: inherit; text-decoration: none; font-size: 13px; line-height: 1.4;
}
.toolbar {
  display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-bottom: 12px;
  max-width: 92vw;
}
.seg {
  display: flex; border: 1px solid var(--border, #e9ecef); border-radius: 999px;
  overflow: hidden; background: var(--bg-card, #fff);
}
.seg button, .tool-btn {
  border: 0; background: transparent; color: inherit; cursor: pointer;
  padding: 7px 13px; font-size: 13px; font-family: inherit; white-space: nowrap;
}
.seg button.active { background: var(--capsule, #5578f2); color: #fff; }
.tool-btn {
  border: 1px solid var(--border, #e9ecef); border-radius: 999px;
  background: var(--bg-card, #fff);
}
.tool-btn.active { background: #f87171; border-color: transparent; color: #fff; }
.statusbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 14px; margin-bottom: 10px; border-radius: 10px;
  background: var(--bg-card, #fff); border: 1px solid var(--border, #e9ecef);
  box-sizing: border-box;
}
.stat { font-size: 16px; font-weight: 700; min-width: 72px; }
.stat:last-child { text-align: right; }
.face {
  width: 40px; height: 40px; border-radius: 50%; font-size: 20px; cursor: pointer;
  border: 1px solid var(--border, #e9ecef); background: var(--bg-2, #f8f9fa);
  display: flex; align-items: center; justify-content: center; padding: 0;
}
.board-wrap { position: relative; }
.board {
  display: grid; gap: 2px; padding: 6px; border-radius: 12px;
  background: #b9c4d0; user-select: none; -webkit-user-select: none;
  touch-action: manipulation;
}
.cell {
  aspect-ratio: 1; border: 0; border-radius: 4px; padding: 0; cursor: pointer;
  background: linear-gradient(145deg, #eef2f7, #d3dde8);
  font-weight: 700; line-height: 1; font-size: inherit;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}
.cell:active { filter: brightness(.95); }
.cell.revealed { background: #f4f6f9; cursor: default; box-shadow: inset 0 0 0 1px #e2e8f0; }
.cell.exploded { background: #f87171; }
.cell.wrong { background: #fecaca; color: #b91c1c; }
.overlay {
  position: absolute; inset: 0; border-radius: 12px; z-index: 2;
  background: color-mix(in srgb, var(--bg-card, #fff) 88%, transparent); color: var(--text-1, #2b2d42); backdrop-filter: blur(3px);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
}
.overlay-title { font-size: 24px; font-weight: 700; }
.overlay-sub { color: var(--text-2, #6c757d); font-size: 14px; }
.overlay-btns { display: flex; gap: 10px; }
.overlay .primary, .overlay .ghost {
  padding: 9px 22px; border-radius: 999px; font-size: 14px; cursor: pointer; font-family: inherit;
}
.overlay .primary { border: 0; background: var(--capsule, #5578f2); color: #fff; }
.overlay .ghost { border: 1px solid var(--border, #e9ecef); background: var(--bg-card, #fff); color: var(--text-1, #2b2d42); }
.hint { margin-top: 14px; font-size: 12px; color: var(--text-2, #6c757d); text-align: center; max-width: 92vw; }
.sub{text-align:center;color:var(--text-2,#6c757d);font-size:12px;margin:0 0 8px}

.face{color:var(--text-1)}

</style>
