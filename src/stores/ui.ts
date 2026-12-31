import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
// 本地存储键名与现版兼容：starlink_theme（旧 theme 兜底读）
export const useUiStore = defineStore('ui', () => {
  // 主题切换对照旧站 theme.js/theme-init.js：键 starlink_theme，无存档跟随系统，
  // 初始化不写存档（否则系统跟随失效），手动切换才写；meta theme-color 同步
  const saved = typeof localStorage !== 'undefined' ? (localStorage.getItem('starlink_theme') || localStorage.getItem('theme')) : null
  const systemDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
  const dark = ref(saved === 'dark' || saved === 'light' ? saved === 'dark' : !!systemDark)
  const sidebarOpen = ref(false)
  const toast = ref('')
  const toastType = ref<'success' | 'warning' | 'error' | ''>('')
  let toastTimer: any = null
  function applyTheme(v: boolean) {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', v)
    document.documentElement.classList.toggle('dark-mode', v)
    document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content', v ? '#121212' : '#ffffff'))
  }
  watch(dark, applyTheme, { immediate: true })
  if (typeof window !== 'undefined' && window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', e => {
      if (!localStorage.getItem('starlink_theme')) dark.value = e.matches
    })
  }
  // 主题切换：从主题按钮圆形扩散揭示新主题（View Transitions），简约流畅约0.7s
  let switching = false
  function toggleTheme(e?: MouseEvent) {
    if (switching) return
    const next = !dark.value
    localStorage.setItem('starlink_theme', next ? 'dark' : 'light')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const startVT = (document as any).startViewTransition?.bind(document)
    if (reduced || !startVT) { dark.value = next }
    else {
      switching = true
      const x = e?.clientX ?? innerWidth - 44
      const y = e?.clientY ?? innerHeight - 120
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      const vt = startVT(() => { dark.value = next; applyTheme(next) })
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }
        )
      }).catch(() => {})
      setTimeout(() => { switching = false }, 680)
    }
    showToast(`已切换至 ${next ? '深色模式' : '亮色模式'}`)
  }
  function showToast(msg: string, type: 'success' | 'warning' | 'error' | '' = '') {
    // 旧站 toast 分成功/警告/错误色；未传类型时按文案推断
    toastType.value = type || (/失败|错误|无法|频繁/.test(msg) ? 'error' : /请|暂无|失效|停止/.test(msg) ? 'warning' : /成功|已|完成|更新|切换/.test(msg) ? 'success' : '')
    toast.value = msg; clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.value = '', 2200)
  }
  return { dark, sidebarOpen, toast, toastType, showToast, toggleTheme }
})
export interface Recent { title: string; url: string; icon?: string }
// 与旧站一致：starlink_recent_sites（旧 Vue 版 recent_visits 兜底读，写入统一旧键）
export const RECENT_KEY = 'starlink_recent_sites'
export function loadRecent(): Recent[] {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || localStorage.getItem('recent_visits') || '[]')
    return Array.isArray(list) ? list.filter((x: any) => x && x.url && x.title).slice(0, 20) : []
  } catch { return [] }
}
export function pushRecent(r: Recent) {
  const list = [{ ...r, ts: Date.now() }, ...loadRecent().filter(x => x.url !== r.url)].slice(0, 20)
  localStorage.setItem(RECENT_KEY, JSON.stringify(list)); return list
}
export function clearRecentStorage() { localStorage.removeItem(RECENT_KEY); localStorage.removeItem('recent_visits') }
