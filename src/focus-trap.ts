// 弹窗焦点陷阱：监听所有 role=dialog[aria-modal=true] 的出现/消失
// 打开时聚焦首个可交互元素（触屏下输入框不自动聚焦，避免弹键盘，改聚焦弹窗本身）
// Tab 在弹窗内循环；关闭后焦点归还触发元素
const SEL = '[role="dialog"][aria-modal="true"]'
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
interface Entry { el: HTMLElement; trigger: HTMLElement | null }
const stack: Entry[] = []
let lastOutside: HTMLElement | null = null
function visible(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const st = getComputedStyle(el)
  return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none' && Number(st.opacity) > 0.05
}
function focusables(el: HTMLElement) {
  return [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(x => visible(x) && x.offsetParent !== null || x === document.activeElement)
}
function openDialog(el: HTMLElement) {
  if (stack.some(e => e.el === el)) return
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const trigger = active && !el.contains(active) ? active : lastOutside
  stack.push({ el, trigger })
  // 等原位展开动画起步后再聚焦，避免打断动画
  setTimeout(() => {
    if (!stack.some(e => e.el === el) || !visible(el)) return
    if (el.contains(document.activeElement)) return
    const coarse = window.matchMedia?.('(pointer: coarse)').matches
    const items = focusables(el)
    const first = items.find(x => !(coarse && /INPUT|TEXTAREA|SELECT/.test(x.tagName))) || items[0]
    if (first) first.focus({ preventScroll: true })
    else { el.tabIndex = -1; el.focus({ preventScroll: true }) }
  }, 60)
}
function closeDialog(el: HTMLElement) {
  const i = stack.findIndex(e => e.el === el)
  if (i < 0) return
  const [entry] = stack.splice(i, 1)
  if (entry.trigger && document.contains(entry.trigger)) entry.trigger.focus({ preventScroll: true })
}
function scan() {
  const dialogs = [...document.querySelectorAll<HTMLElement>(SEL)].filter(visible)
  for (const d of dialogs) openDialog(d)
  for (const e of [...stack]) if (!dialogs.includes(e.el)) closeDialog(e.el)
}
export function initFocusTrap() {
  if (typeof document === 'undefined' || (window as any).__xjdhFocusTrap) return
  ;(window as any).__xjdhFocusTrap = 1
  let queued = false
  const queue = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; scan() }) }
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] })
  document.addEventListener('focusin', e => { const t = e.target as HTMLElement; if (t && !t.closest(SEL)) lastOutside = t })
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !stack.length) return
    const top = stack[stack.length - 1].el
    if (!visible(top)) return
    const items = focusables(top)
    if (!items.length) { e.preventDefault(); return }
    const first = items[0], last = items[items.length - 1]
    const active = document.activeElement as HTMLElement
    if (!top.contains(active)) { e.preventDefault(); (e.shiftKey ? last : first).focus({ preventScroll: true }) }
    else if (e.shiftKey && active === first) { e.preventDefault(); last.focus({ preventScroll: true }) }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus({ preventScroll: true }) }
  }, true)
}
