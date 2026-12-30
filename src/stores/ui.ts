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
  let switching = false
  function toggleTheme(e?: MouseEvent) {
    if (switching) return
    const next = !dark.value
    localStorage.setItem('starlink_theme', next ? 'dark' : 'light')
    const btn = (e?.currentTarget as HTMLElement) || null
    const rect = btn?.getBoundingClientRect()
    const x = rect ? rect.left + rect.width / 2 : (e?.clientX || innerWidth / 2)
    const y = rect ? rect.top + rect.height / 2 : (e?.clientY || innerHeight / 2)
    const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const doc: any = document
    if (doc.startViewTransition && !reduced) {
      switching = true
      document.documentElement.classList.add('is-theme-transitioning')
      try {
        const transition = doc.startViewTransition(() => { dark.value = next })
        transition.ready.then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
            { duration: 800, easing: 'cubic-bezier(0.37, 0, 0.63, 1)', pseudoElement: '::view-transition-new(root)' } as any)
          document.documentElement.animate({ opacity: [1, 0.9] }, { duration: 800, easing: 'cubic-bezier(0.37, 0, 0.63, 1)', pseudoElement: '::view-transition-old(root)' } as any)
        }).catch(() => {})
        transition.finished.finally(() => { document.documentElement.classList.remove('is-theme-transitioning'); switching = false }).catch(() => { switching = false })
      } catch { dark.value = next; document.documentElement.classList.remove('is-theme-transitioning'); switching = false }
    } else dark.value = next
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
