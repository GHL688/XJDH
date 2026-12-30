// 复刻旧站 app-config.js 的 API_BASE 推导逻辑；本地预览直连生产只读 API
export function apiBase(): string {
  if (typeof window === 'undefined') return 'https://xjdh688.ccwu.cc/api'
  const { hostname, protocol } = window.location
  if (hostname === 'localhost' || hostname === '127.0.0.1') return '/api'
  if (hostname.includes('.pages.dev')) return `https://api-${hostname.replace('.pages.dev', '')}.pages.dev`
  return `${protocol}//${hostname}/api`
}
export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(`${apiBase()}${path}`)
  if (!r.ok) throw new Error(`API ${path} ${r.status}`)
  return r.json() as Promise<T>
}
export interface Sub { id: number; name: string; display_order: number }
export interface Cat { id: number; icon: string; description: string; subcategories: Sub[] }
export interface Site { id: number; title: string; description: string; icon: string; url: string; valid?: boolean; is_valid?: number; views: number }
export function formatViews(v: number) { if (v >= 10000) return (v / 10000).toFixed(1).replace(/\.0$/, '') + 'W'; if (v >= 1000) return (v / 1000).toFixed(1).replace(/\.0$/, '') + 'K'; return String(v || 0) }
export const TWIKOO_ENV_ID = 'https://pl688.ccwu.cc'
export function iconUrl(icon: string, url: string): string {
  if (icon?.startsWith('http')) return icon
  if (icon?.startsWith('/')) return `${apiBase()}${icon}`
  try { return `${apiBase()}/icon?domain=${new URL(url).hostname}` } catch { return '/assets/logo-192.png' }
}
