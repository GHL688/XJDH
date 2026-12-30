// 原位展开（旧站 motion-origin.js 定版的 Vue 版）：
// 记录弹窗外最后一次点击坐标，弹窗面板以该点为 transform-origin 展开、关闭缩回同一点。
// 弹窗内点击（关闭按钮等）不更新原点，避免缩回关闭按钮。
const PANEL_SELECTOR = [
  '.feedback-modal-content',
  '.announcement-modal-container',
  '.about-modal-content',
  '.donate-modal-content',
  '.weather-modal-content',
  '.city-prompt-content',
  '.search-modal .modal-content',
  '.music-player',
  '.profile-modal-card',
  '.overlay .panel',
].join(',')
const MODAL_ROOT_SELECTOR = [
  '.feedback-modal', '.announcement-modal-simple', '.about-modal', '.donate-modal',
  '.weather-modal-card', '.city-prompt-modal', '.search-modal', '.music-player',
  '.profile-modal', '.overlay', '.site-detail-modal',
].join(',')

let lastX = -1
let lastY = -1
let installed = false

function applyOrigin(panel: HTMLElement) {
  if (lastX < 0) return
  // 用布局坐标（offset 链）而非 getBoundingClientRect，避免面板缩放中原点算偏
  const w = panel.offsetWidth, h = panel.offsetHeight
  if (!w || !h) return
  let left = 0, top = 0, fixed = false
  let el: HTMLElement | null = panel
  while (el) {
    left += el.offsetLeft; top += el.offsetTop
    if (getComputedStyle(el).position === 'fixed') fixed = true
    el = el.offsetParent as HTMLElement | null
  }
  if (!fixed) { left -= window.scrollX; top -= window.scrollY }
  const ox = Math.min(100, Math.max(0, ((lastX - left) / w) * 100))
  const oy = Math.min(100, Math.max(0, ((lastY - top) / h) * 100))
  panel.style.transformOrigin = `${ox}% ${oy}%`
}

export function installMotionOrigin() {
  if (installed || typeof document === 'undefined') return
  installed = true
  document.addEventListener('pointerdown', (e: PointerEvent) => {
    const t = e.target as HTMLElement | null
    if (!t || t.closest(MODAL_ROOT_SELECTOR)) return
    lastX = e.clientX
    lastY = e.clientY
    // 已挂载但隐藏的面板（搜索/音乐）先设原点，打开动画第一帧就对
    document.querySelectorAll<HTMLElement>(PANEL_SELECTOR).forEach(applyOrigin)
  }, { capture: true, passive: true })
  // v-if 弹窗挂载后立即设原点（只看新增节点，不监听 style，避免旧站自触发卡死）
  const mo = new MutationObserver((records) => {
    for (const rec of records) {
      rec.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return
        if (n.matches(PANEL_SELECTOR)) applyOrigin(n)
        n.querySelectorAll?.<HTMLElement>(PANEL_SELECTOR).forEach(applyOrigin)
      })
    }
  })
  mo.observe(document.body, { childList: true, subtree: true })
  // 弹窗打开锁背景滚动（旧站 body.modal-open）；音乐面板/侧栏不锁
  const LOCK_SELECTOR = '.feedback-modal,.announcement-modal-simple,.about-modal,.donate-modal,.weather-modal-card,.city-prompt-modal,.search-modal.active,.profile-modal,.overlay,.site-detail-modal'
  let locked = false
  const syncLock = () => {
    // keepAlive 弹窗关闭后仍在 DOM（display:none），只认真正可见的弹窗
    const should = [...document.querySelectorAll<HTMLElement>(LOCK_SELECTOR)]
      .some(el => getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden')
    if (should === locked) return
    locked = should
    document.body.style.overflow = should ? 'hidden' : ''
  }
  new MutationObserver((records) => {
    // 只在弹窗根增删/显隐时复查，避免全页 class/style 变化都跑
    const relevant = records.some(r => r.type === 'childList' || (r.target as HTMLElement).matches?.('.search-modal,.feedback-modal'))
    if (relevant) syncLock()
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] })
}
