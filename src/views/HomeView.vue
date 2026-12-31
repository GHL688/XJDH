<script setup lang="ts">
import { ref, onMounted, onUnmounted, defineAsyncComponent, watch } from 'vue'
import AppHeader from '../components/AppHeader.vue'
import AppSidebar from '../components/AppSidebar.vue'
import CategoryNav from '../components/CategoryNav.vue'
import FeedbackModal from '../components/FeedbackModal.vue'
import FooterStats from '../components/FooterStats.vue'
const NotebookModal = defineAsyncComponent(() => import('../components/NotebookModal.vue'))
const RankModal = defineAsyncComponent(() => import('../components/RankModal.vue'))
const AboutModal = defineAsyncComponent(() => import('../components/AboutModal.vue'))
const WeatherModal = defineAsyncComponent(() => import('../components/WeatherModal.vue'))
const SubmitModal = defineAsyncComponent(() => import('../components/SubmitModal.vue'))
const SearchModal = defineAsyncComponent(() => import('../components/SearchModal.vue'))
const MusicPlayer = defineAsyncComponent(() => import('../components/MusicPlayer.vue'))
const AnnouncementModal = defineAsyncComponent(() => import('../components/AnnouncementModal.vue'))
import WallpaperCarousel from '../components/WallpaperCarousel.vue'
import GreetingCard from '../components/GreetingCard.vue'
import { apiGet, apiBase, TWIKOO_ENV_ID, type Site } from '../api/client'
import { installMotionOrigin } from '../motion-origin'
import { useUiStore, loadRecent, clearRecentStorage, type Recent } from '../stores/ui'
const ui = useUiStore()
const total = ref(0); const invalid = ref(0); const catCount = ref(0)
const navSites = ref<Site[]>([])
const recent = ref<Recent[]>([])
const announcement = ref<any>(null); const partners = ref<any[]>([]); const partnerIntro = ref('')
function clearRecent() { recent.value = []; clearRecentStorage() }
const annRead = ref(false)
let annSeq = 0
// 已读状态持久化：按公告 id+内容指纹存 localStorage，看过同一条公告刷新不再提示；
// 公告被编辑（标题/内容/重要提示/日期变化）或换新公告时指纹变化，重新显示角标
const ANN_READ_KEY = 'xjdh_announcement_read'
function annFingerprint(d: any): string {
  const s = [d?.id, d?.title, d?.content, d?.important, d?.date, d?.updated_at].join('|')
  let h = 0
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0
  return `${d?.id}:${h}`
}
function isAnnRead(d: any): boolean {
  try { return !!d?.id && localStorage.getItem(ANN_READ_KEY) === annFingerprint(d) } catch { return false }
}
async function loadAnnouncement() {
  const seq = ++annSeq
  try {
    const d = await apiGet<any>(`/announcement/active?t=${Date.now()}`)
    if (seq !== annSeq) return
    announcement.value = d?.id ? d : null
    annRead.value = d?.id ? isAnnRead(d) : true
  } catch {}
}
function onAnnRefresh(e: Event) {
  if (e.type === 'storage' && (e as StorageEvent).key !== 'nav_refresh_required') return
  loadAnnouncement()
}
function openAnnouncement() {
  if (!announcement.value) { ui.showToast('暂无最新公告'); return }
  annRead.value = true
  try { localStorage.setItem(ANN_READ_KEY, annFingerprint(announcement.value)) } catch {}
  modal.value = 'announcement'
}
const showTop = ref(false)
const scrollPct = ref(0)
let scrollRaf = 0
function onScroll() { if (scrollRaf) return; scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; showTop.value = window.scrollY > 400; const h = document.documentElement.scrollHeight - innerHeight; scrollPct.value = h > 0 ? Math.min(100, window.scrollY / h * 100) : 0 }) }
const modal = ref('')
// 弹窗懒加载：首次打开才下载对应 chunk，打开过保持挂载（音乐关窗继续播、评论保活不受影响）
const openedModals = ref<Record<string, boolean>>({})
watch(modal, m => { if (m) openedModals.value[m === 'donate' ? 'about' : m] = true })
function onShortcut(e: KeyboardEvent) {
  const t = e.target as HTMLElement
  const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.value = 'search' }
  else if (e.key === '/' && !typing && !modal.value) { e.preventDefault(); modal.value = 'search' }
}
function scrollTop() { window.scrollTo({ top: 0, behavior: 'smooth' }) }
const tools = ['本草药材','壁纸引擎','找表情包','彩票开奖','查询工具','单词详解','短视频去水印','二维码工具','化学成分','吉日良辰','计算工具','今日黄金','今日油价','聚合热搜','开发工具','历史人物','铃声搜索','民间传统','命理运势','趣味挑战','图片工具','文本工具','文字工具','性能排行','一言合集','游戏攻略'].sort((a,b)=>a.localeCompare(b,'zh'))
const toolLabels: Record<string, string> = { '短视频去水印': '短视去印', '二维码工具': '扫码工具' }
const toolLabel = (t: string) => toolLabels[t] ?? t
const toolHref = (t: string) => t === '聚合热搜' ? 'https://news.xjdh688.ccwu.cc' : t === '找表情包' ? '/pages/tools/表情包制作' : `/pages/tools/${t}`
const toolIcons: Record<string, string> = {
  '本草药材': 'fas fa-leaf', '壁纸引擎': 'fas fa-image', '找表情包': 'fas fa-face-smile',
  '彩票开奖': 'fas fa-ticket', '查询工具': 'fas fa-magnifying-glass', '单词详解': 'fas fa-book-open',
  '短视频去水印': 'fas fa-video', '二维码工具': 'fas fa-qrcode', '化学成分': 'fas fa-flask',
  '吉日良辰': 'fas fa-calendar-check', '计算工具': 'fas fa-calculator', '今日黄金': 'fas fa-coins',
  '今日油价': 'fas fa-gas-pump', '聚合热搜': 'fas fa-fire', '开发工具': 'fas fa-code',
  '历史人物': 'fas fa-landmark', '铃声搜索': 'fas fa-bell', '民间传统': 'fas fa-dragon',
  '命理运势': 'fas fa-yin-yang', '趣味挑战': 'fas fa-puzzle-piece', '图片工具': 'fas fa-crop',
  '文本工具': 'fas fa-file-lines', '文字工具': 'fas fa-font', '性能排行': 'fas fa-gauge-high',
  '一言合集': 'fas fa-quote-left', '游戏攻略': 'fas fa-gamepad'
}
// 网友评论对照旧站 comment.js：twikoo 2.0.18（integrity 校验）、按需加载、只初始化一次。
// 弹窗 keepAlive 保活 DOM；万一容器被销毁/清空，done 状态也要能自愈重挂，不能第二次打开空白。
let twikooState: 'idle' | 'loading' | 'done' = 'idle'
async function openComments() {
  modal.value = 'comments'
  if (twikooState === 'loading') return
  await new Promise(r => setTimeout(r, 50))
  const container = document.getElementById('twikoo-comment')
  if (twikooState === 'done' && container?.querySelector('.tk-comments, .tk-submit')) return
  twikooState = 'loading'
  if (container) container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-2);font-size:13px"><i class="fas fa-spinner fa-spin"></i> 评论组件加载中...</div>'
  try {
    if (!(window as any).twikoo) await new Promise<void>((res, rej) => {
      const s = document.createElement('script')
      s.src = 'https://cdn.jsdelivr.net/npm/twikoo@2.0.18/dist/twikoo.min.js'
      s.integrity = 'sha256-YX+dFE3BW0AovOmoUq2NKjNszyMtAmVLT5lRBqUmmN4='
      s.crossOrigin = 'anonymous'; s.onload = () => res(); s.onerror = () => rej()
      document.head.appendChild(s)
    })
    await (window as any).twikoo.init({ envId: TWIKOO_ENV_ID, el: '#twikoo-comment' })
    twikooState = 'done'
  } catch {
    twikooState = 'idle'
    if (container) container.innerHTML = '<div style="text-align:center;padding:20px;color:#e5484d">加载评论组件失败，请检查网络</div>'
  }
}
function openMusic() { modal.value = modal.value === 'music' ? '' : 'music' }
// 明月浩空脚本与旧站一致：页面加载即隔离挂载，与导航栏音乐播放器互不影响（计数逻辑不动）
function mountMyhkw() {
  try {
    if (document.querySelector('script[data-myhkw]')) return
    const load = () => { const s = document.createElement('script'); s.id = 'myhk'; s.setAttribute('key', '178139989192'); s.setAttribute('m', '1'); s.src = 'https://myhkw.cn/api/player/178139989192'; s.dataset.myhkw = '1'; document.head.appendChild(s) }
    if ((window as any).jQuery) load()
    else { const j = document.createElement('script'); j.src = 'https://unpkg.com/jquery@3.6.1/dist/jquery.min.js'; j.onload = load; j.onerror = load; document.head.appendChild(j) }
  } catch {}
}
onMounted(async () => {
  installMotionOrigin()
  mountMyhkw()
  recent.value = loadRecent()
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll()
  window.addEventListener('keydown', onShortcut)
  loadAnnouncement()
  window.addEventListener('storage', onAnnRefresh)
  document.addEventListener('navRefreshRequested', onAnnRefresh)
  // PWA 快捷方式 /?open=weather|about|donate|privacy（旧站落地行为）
  const openParam = new URLSearchParams(location.search).get('open')
  if (openParam === 'weather' || openParam === 'about' || openParam === 'search') modal.value = openParam
  else if (openParam === 'donate') modal.value = 'donate'
  else if (openParam === 'privacy') window.open('/pages/others/privacy-terms.html', '_blank')
  apiGet<any[]>('/partners').then(d => partners.value = d).catch(() => {})
  apiGet<any>('/partner-settings').then(d => partnerIntro.value = d.intro || '').catch(() => {})
})
onUnmounted(() => { window.removeEventListener('keydown', onShortcut); if (scrollRaf) cancelAnimationFrame(scrollRaf); window.removeEventListener('scroll', onScroll); window.removeEventListener('storage', onAnnRefresh); document.removeEventListener('navRefreshRequested', onAnnRefresh) })
</script>
<template>
<div class="scroll-progress" :style="{ width: scrollPct + '%' }"></div>
<AppHeader :active="modal" :announcement-unread="!!announcement?.id && !annRead" @search="modal='search'" @music="openMusic" @announcement="openAnnouncement" />
<AppSidebar :recent="recent" @submit="modal='submit'" @about="modal='about'" @clear-recent="clearRecent" @notebook="modal='notebook'" @recent-change="recent = $event" />
<main id="main" class="main-content" tabindex="-1">
  <WallpaperCarousel />
  <GreetingCard />

  <section class="minimal-tags-section"><div class="container">
    <div class="tags-header"><h2 class="tags-title">常用标签</h2><button class="partner-trigger-btn" @click="modal='partners'">🤝 合作伙伴</button></div>
    <div class="tags-grid">
      <a v-for="(t, i) in tools" :key="t" class="minimal-tag" :class="`tag-color-${i % 7 + 1}`" :href="toolHref(t)"><i class="tag-icon" :class="toolIcons[t]" aria-hidden="true"></i><span class="tag-label">{{ toolLabel(t) }}</span></a>
    </div>
  </div></section>

  <CategoryNav @stats="total = $event.total; invalid = $event.invalid; catCount = $event.cats" @recent-change="recent = $event" @sites-change="navSites = $event" />

  <FooterStats />
</main>

<div class="floating-buttons">
  <button class="floating-btn back-to-top" :class="{ visible: showTop }" aria-label="返回顶部" @click="scrollTop"><svg class="float-svg float-top" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button>
  <button class="floating-btn theme-btn" :aria-label="ui.dark ? '切换到亮色模式' : '切换到深色模式'" @click="ui.toggleTheme($event)"><svg v-if="!ui.dark" class="float-svg float-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z"/></svg><svg v-else class="float-svg float-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.4 1.4M18.1 18.1l1.4 1.4M19.5 4.5l-1.4 1.4M5.9 18.1l-1.4 1.4"/></svg></button>
  <button class="floating-btn rank-btn" aria-label="访问排行榜" @click="modal = modal === 'rank' ? '' : 'rank'"><svg class="float-svg float-rank" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v3M8.5 20h7M12 17l-1.5 3h3z"/></svg></button>
  <button class="floating-btn comment-btn" aria-label="评论" @click="openComments"><svg class="float-svg float-comment" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><circle class="float-dot d1" cx="8.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle class="float-dot d2" cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle class="float-dot d3" cx="15.5" cy="12" r="1" fill="currentColor" stroke="none"/></svg></button>
  <button class="floating-btn weather-btn" aria-label="天气预报" @click="modal = modal === 'weather' ? '' : 'weather'"><svg class="float-svg float-weather" viewBox="0 0 24 24" aria-hidden="true"><circle class="float-wsun" cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/><path d="M7 20h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.2 14 3.5 3.5 0 0 0 7 20z"/></svg></button>
</div>

<SearchModal v-if="openedModals.search" :open="modal==='search'" @close="modal=''" />

<SubmitModal v-if="openedModals.submit" :open="modal==='submit'" @close="modal=''" />
<AnnouncementModal v-if="openedModals.announcement" :open="modal==='announcement'" :data="announcement" @close="modal=''" />
<FeedbackModal :open="modal==='partners'" @close="modal=''">
  <template #title><i class="fas fa-handshake" style="color:#4361ee"></i>合作伙伴</template>
  <div><div v-if="partnerIntro" class="partner-intro"><p>{{ partnerIntro }}</p></div>
  <div class="partner-list">
    <div v-for="p in partners" :key="p.id" class="partner-item">
      <span class="partner-icon"><img :src="p.icon" :alt="p.name" loading="lazy" @error="($event.target as HTMLImageElement).src='/assets/logo-192.png'"></span>
      <span class="partner-name">{{ p.name }}</span>
      <a class="partner-link-btn" :href="p.url" target="_blank" rel="noopener">访问</a>
    </div>
  </div></div>
</FeedbackModal>
<WeatherModal v-if="openedModals.weather" :open="modal==='weather'" @close="modal=''" />
<FeedbackModal :open="modal==='comments'" keep-alive @close="modal=''">
  <template #title><svg class="ui-svg ui-comments" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg>网友评论</template>
  <div id="twikoo-comment"></div>
</FeedbackModal>
<MusicPlayer v-if="openedModals.music" :open="modal==='music'" @close="modal=''" />
<NotebookModal v-if="openedModals.notebook" :open="modal==='notebook'" @close="modal=''" />
<RankModal v-if="openedModals.rank" :open="modal==='rank'" @close="modal=''" />
<AboutModal v-if="openedModals.about" :open="modal==='about'" :donate="modal==='donate'" @close="modal=''" />
<Transition name="toast"><div v-if="ui.toast" class="toast" :class="ui.toastType" role="status" aria-live="polite">{{ ui.toast }}</div></Transition>
</template>
<style scoped>
.scroll-progress{position:fixed;top:0;left:0;height:2px;background:linear-gradient(90deg,#4361ee,#ef4444);z-index:100000;transition:width .1s ease-out}
.container{width:100%;max-width:1000px;margin:0 auto;padding:0 12px;box-sizing:border-box}
@media(min-width:576px){.container{padding:0 16px}}
@media(min-width:768px){.container{padding:0 20px}}
@media(min-width:992px){.container{padding:0 24px}}
@media(min-width:1200px){.container{padding:0 28px}}
.main-content{margin-top:50px;padding-top:12px}
.minimal-tags-section{margin-bottom:12px}
.tags-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-left:6px;position:relative}
.tags-header::before{content:'';position:absolute;left:0;width:2px;height:14px;background:var(--primary);border-radius:0 2px 2px 0}
.tags-title{font-size:13px;font-weight:700}
.partner-trigger-btn{font-size:10px;padding:3px 8px;border-radius:12px;background:rgba(67,97,238,.08);border:none;cursor:pointer;color:var(--text-2)}
.tags-grid{display:grid;width:100%;gap:8px;grid-template-columns:repeat(6,1fr)}
@media(min-width:576px) and (max-width:767px){.tags-grid{grid-template-columns:repeat(4,1fr)}}
@media(min-width:768px) and (max-width:991px){.tags-grid{grid-template-columns:repeat(6,1fr)}}
@media(min-width:992px) and (max-width:1199px){.tags-grid{grid-template-columns:repeat(7,1fr)}}
@media(min-width:1200px){.tags-grid{grid-template-columns:repeat(8,1fr)}}
@media(max-width:575px){.tags-grid{gap:6px;grid-template-columns:repeat(4,1fr)}}
.minimal-tag{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px;padding:7px 12px;min-height:34px;border-radius:6px;background:var(--glass-bg-soft);border:1px solid var(--glass-border);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);text-decoration:none;color:var(--text-1);position:relative;overflow:hidden;transition:all .2s;white-space:nowrap}
.minimal-tag::before{content:'';position:absolute;left:0;top:50%;transform:translateY(-50%);width:2px;height:12px;background:var(--tag-color,var(--primary));border-radius:0 2px 2px 0;transition:all .2s;z-index:1}
.minimal-tag:hover{transform:translateY(-2px);border-color:var(--tag-color,var(--primary));box-shadow:0 4px 12px rgba(0,0,0,.08)}
.minimal-tag:hover::before{width:3px;height:14px}
.tag-icon{flex:none;width:11px;text-align:center;font-size:11px;line-height:1;color:var(--tag-icon-color,var(--primary))}
.tag-label{font-size:11px;font-weight:500;letter-spacing:.5px;margin-right:-.5px;overflow:hidden;text-overflow:ellipsis}
.tag-color-1{--tag-color:#E57373;--tag-icon-color:#D95F5B}.tag-color-2{--tag-color:#F2A969;--tag-icon-color:#DD8438}.tag-color-3{--tag-color:#E2D56E;--tag-icon-color:#BE9A1F}.tag-color-4{--tag-color:#81C784;--tag-icon-color:#4CA866}.tag-color-5{--tag-color:#64B5F6;--tag-icon-color:#4A90D9}.tag-color-6{--tag-color:#7986CB;--tag-icon-color:#5C6BC0}.tag-color-7{--tag-color:#BA68C8;--tag-icon-color:#A64FA8}
@media(max-width:575px){.minimal-tag{padding:5px 0;min-height:31px;gap:6px}.tag-icon{width:9px;font-size:9px}.tag-label{font-size:11px;letter-spacing:.5px}}
.floating-buttons{position:fixed;bottom:calc(20px + env(safe-area-inset-bottom,0px));right:calc(20px + env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:10px;z-index:100;pointer-events:none}
.floating-btn{pointer-events:auto;position:relative;width:40px;height:40px;border:1px solid var(--float-border);border-radius:50%;background:var(--float-bg);backdrop-filter:blur(10px) saturate(1.4);-webkit-backdrop-filter:blur(10px) saturate(1.4);color:var(--text-2);cursor:pointer;box-shadow:var(--float-shadow);display:flex;align-items:center;justify-content:center;font-size:16px;transition:transform .2s var(--ease),box-shadow .2s,opacity .25s,visibility .25s;padding:0}
.floating-btn::before{content:'';position:absolute;inset:-4px;border-radius:50%}
@media(hover:hover){.floating-btn:hover{box-shadow:0 8px 22px rgba(31,38,135,.2),inset 0 1px 0 rgba(255,255,255,.8);transform:translateY(-2px)}}
.floating-btn:active{transform:scale(.93);transition:transform .08s}
.floating-btn:focus-visible{outline:2px solid color-mix(in srgb,var(--primary) 65%,transparent);outline-offset:3px}
.minimal-tag:active{transform:scale(.98);transition:transform .08s}
.partner-trigger-btn{transition:background .2s,color .2s,transform .08s}.partner-trigger-btn:hover{background:rgba(67,97,238,.16);color:var(--primary)}.partner-trigger-btn:active{transform:scale(.96)}
.back-to-top{color:#ef4444;opacity:0;visibility:hidden;transform:translateY(6px) scale(.9);pointer-events:none}
.back-to-top.visible{opacity:1;visibility:visible;transform:none;pointer-events:auto}
.theme-btn{color:#f59e0b}.rank-btn{color:var(--float-rank)}.comment-btn{color:var(--float-comment)}.weather-btn{color:var(--float-weather)}
.float-svg{width:21px;height:21px;fill:currentColor;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.float-top{fill:none;stroke-width:3}
.float-dot{fill:var(--float-dot);stroke:none;animation:float-typing 1.8s ease-in-out infinite}.float-dot.d2{animation-delay:.2s}.float-dot.d3{animation-delay:.4s}
@keyframes float-typing{0%,100%{opacity:.35}50%{opacity:1}}
@media(max-width:575px){.floating-buttons{right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));gap:9px}}
@media(prefers-reduced-motion:reduce){.float-dot{animation:none}.floating-btn{transition:opacity .25s,visibility .25s}.floating-btn:active{transform:none}}
.partner-intro{padding:10px;margin-bottom:10px;border-radius:6px;background:rgba(67,97,238,.06);border-left:3px solid var(--primary)}
.partner-intro p{font-size:12px;color:var(--text-2)}
.partner-list{display:flex;flex-direction:column;gap:6px}
.partner-item{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:6px;background:var(--bg-2)}
.partner-icon{width:32px;height:32px;flex:none;border-radius:8px;background:#fff;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;overflow:hidden}
.partner-icon img{width:100%;height:100%;object-fit:contain;padding:3px;box-sizing:border-box}
.partner-name{flex:1;font-size:12px;font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.partner-link-btn{flex:none;display:inline-flex;align-items:center;padding:5px 14px;border-radius:999px;background:#5578f2;color:#fff;font-size:12px;font-weight:500;line-height:1.4;text-decoration:none}
.partner-link-btn:hover{background:#4361ee}
.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:rgba(20,20,30,.88);backdrop-filter:blur(10px);color:#fff;padding:7px 14px;border-radius:999px;font-size:12px;z-index:100000;box-shadow:0 6px 20px rgba(0,0,0,.22);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
.toast.success{background:rgba(10,157,110,.92)}.toast.warning{background:rgba(217,119,6,.94)}.toast.error{background:rgba(229,72,77,.94)}
.toast-enter-active,.toast-leave-active{transition:opacity var(--dur) var(--ease),transform var(--dur) var(--ease)}
.toast-enter-from,.toast-leave-to{opacity:0;transform:translate(-50%,6px)}
@media(min-width:600px) and (max-width:900px){.tags-grid{grid-template-columns:repeat(5,1fr)}}
@media(max-height:500px) and (orientation:landscape){.floating-buttons{gap:6px;bottom:10px}.floating-btn{width:36px;height:36px}.main-content{margin-top:44px}}
@media(max-width:360px){.minimal-tags-section .container{padding:0 6px}.tags-grid{gap:3px;grid-template-columns:repeat(4,1fr)}.minimal-tag{padding:5px 0;min-height:31px;gap:6px}.tag-icon{width:9px;font-size:9px}.tag-label{font-size:11px;letter-spacing:.5px}}
</style>
