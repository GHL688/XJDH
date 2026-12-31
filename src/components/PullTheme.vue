<template>
<div v-if="pull>0" class="pull-theme" :class="{ready:progress>=1,releasing}" :style="{transform:`translate(-50%,${-56+pull}px)`,opacity:Math.min(1,pull/36)}" aria-hidden="true">
  <span class="pull-ring" :style="{background:`conic-gradient(var(--primary) ${progress*360}deg,rgba(127,140,160,.25) 0deg)`}">
    <span class="pull-icon" :style="{transform:`rotate(${progress*180}deg) scale(${.72+progress*.28})`}">{{ ui.dark ? '☀' : '☾' }}</span>
  </span>
  <span class="pull-text">{{ progress>=1 ? `松手切换${ui.dark?'亮色':'深色'}` : '下拉切换主题' }}</span>
</div>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useUiStore } from '../stores/ui'
const props = defineProps<{ disabled?: boolean }>()
const ui = useUiStore()
const pull = ref(0); const progress = ref(0); const releasing = ref(false)
const THRESHOLD = 88 // 参考值：实际以阻尼后 pull 56px 为准（约下拉 92px）
let startX = 0, startY = 0, tracking = false, raw = 0, buzzed = false, releaseTimer = 0
function onStart(e: TouchEvent) {
  tracking = false; raw = 0; buzzed = false; releasing.value = false; clearTimeout(releaseTimer)
  if (props.disabled || ui.sidebarOpen || window.scrollY > 0 || e.touches.length !== 1) return
  const t = e.target as HTMLElement
  if (t.closest?.('input,textarea,select,[contenteditable="true"],.capsule-row')) return
  startX = e.touches[0].clientX; startY = e.touches[0].clientY; tracking = true
}
function onMove(e: TouchEvent) {
  if (!tracking) return
  const dx = e.touches[0].clientX - startX, dy = e.touches[0].clientY - startY
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 12) { tracking = false; pull.value = 0; progress.value = 0; return }
  if (dy <= 6 || window.scrollY > 0) { pull.value = 0; progress.value = 0; return } // 6px死区防误触
  e.preventDefault() // 顶部下拉接管，避免浏览器下拉刷新
  raw = dy
  // 橡皮筋阻尼：越拉越沉，手感渐进而非线性
  pull.value = 118 * (1 - Math.exp(-(dy - 6) / 130))
  progress.value = Math.min(1, pull.value / 56)
  if (progress.value >= 1 && !buzzed) { buzzed = true; navigator.vibrate?.(10) } // 过阈值轻震一次
  if (progress.value < 0.92) buzzed = false
}
function onEnd() {
  if (!tracking) return
  tracking = false
  const fire = progress.value >= 1
  const originY = 30 + pull.value // 圆形扩散从指示器位置发出，衔接自然
  releasing.value = true // 松手弹簧回弹，不再瞬间消失
  pull.value = 0; progress.value = 0; raw = 0
  releaseTimer = window.setTimeout(() => { releasing.value = false }, 320)
  if (fire) ui.toggleTheme({ clientX: innerWidth / 2, clientY: originY } as MouseEvent)
}
onMounted(() => {
  addEventListener('touchstart', onStart, { passive: true })
  addEventListener('touchmove', onMove, { passive: false })
  addEventListener('touchend', onEnd, { passive: true })
  addEventListener('touchcancel', onEnd, { passive: true })
})
onUnmounted(() => {
  removeEventListener('touchstart', onStart); removeEventListener('touchmove', onMove)
  removeEventListener('touchend', onEnd); removeEventListener('touchcancel', onEnd)
})
</script>
<style scoped>
.pull-theme{position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;z-index:1000;display:flex;align-items:center;gap:8px;padding:7px 14px 7px 8px;border-radius:999px;background:var(--glass-bg);border:1px solid var(--glass-border);box-shadow:0 8px 24px rgba(0,0,0,.16);pointer-events:none;will-change:transform}
.pull-theme.releasing{transition:transform .32s cubic-bezier(.22,1.2,.36,1),opacity .25s ease}
.pull-theme.ready{transform-origin:center}
.pull-ring{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.pull-icon{width:24px;height:24px;border-radius:50%;background:var(--bg-1,#fff);color:#f59e0b;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1}
.pull-text{font-size:12px;font-weight:600;color:var(--text-1);white-space:nowrap}
.pull-theme.ready{border-color:var(--primary);box-shadow:0 10px 28px rgba(85,120,242,.35)}
.pull-text{transition:color .15s}.pull-theme.ready .pull-text{color:var(--primary)}
</style>
