// Cloudflare Turnstile 显式渲染加载器（复刻旧站 js/modules/turnstile.js）
// 必须用官方 onload 回调：script onload 时 window.turnstile 可能还没就绪
export const TURNSTILE_SITEKEY = '0x4AAAAAAG0ldwLlzEj4L3Zm'
let loadPromise: Promise<void> | null = null
export function loadTurnstile(): Promise<void> {
  const w = window as any
  if (w.turnstile) return Promise.resolve()
  if (!loadPromise) {
    loadPromise = new Promise((resolve, reject) => {
      w.onStarlinkTurnstileLoad = () => resolve()
      const s = document.createElement('script')
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onStarlinkTurnstileLoad'
      s.async = true
      s.onerror = () => { loadPromise = null; reject(new Error('turnstile script load failed')) }
      document.head.appendChild(s)
    })
  }
  return loadPromise
}
