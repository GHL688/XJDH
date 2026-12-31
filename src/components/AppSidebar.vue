<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useUiStore, pushRecent, type Recent } from '../stores/ui'
import { iconUrl } from '../api/client'
const ui = useUiStore()
const props = defineProps<{ recent: Recent[] }>()
const emit = defineEmits<{ submit: []; about: []; notebook: []; clearRecent: []; recentChange: [Recent[]] }>()

// 与旧站 sidebar.js CATEGORIES_DATA 一致；常用工具旧页在 Vue 版未迁，暂链旧站原页，游戏走 Vue 路由
interface Item { icon: string; label: string; link: string; external?: boolean; static?: boolean }
const groups = ref<{ name: string; icon: string; expanded: boolean; items: Item[] }[]>([
  { name: '常用工具', icon: 'fas fa-tools', expanded: false, items: [
    { icon: 'fas fa-mobile-alt', label: '手机软件', link: '/pages/chl/手机软件.html', static: true },
    { icon: 'fas fa-film', label: '电影大全', link: '/pages/chl/影视推荐.html', static: true },
    { icon: 'fas fa-clipboard-list', label: '记分牌', link: '/pages/chl/记分牌.html', static: true },
    { icon: 'fas fa-clock', label: '时间屏幕', link: '/pages/chl/时间屏幕.html', static: true },
    { icon: 'fas fa-scroll', label: '手持弹幕', link: '/pages/chl/手持弹幕.html', static: true },
    { icon: 'fas fa-gift', label: '幸运大转盘', link: '/pages/chl/幸运大转盘.html', static: true },
  ] },
  { name: '网盘列表', icon: 'fas fa-cloud', expanded: false, items: [
    ['百度网盘', '//pan.baidu.com/'], ['阿里云盘', '//www.alipan.com/'], ['夸克网盘', '//pan.quark.cn/'],
    ['UC网盘', '//drive.uc.cn/'], ['123云盘', '//www.123pan.com/'], ['115网盘', '//115.com/'],
    ['天翼云盘', '//cloud.189.cn/'], ['移动云盘', '//yun.139.com/'], ['联通云盘', '//pan.wo.cn/'],
    ['迅雷云盘', '//pan.xunlei.com/'], ['腾讯微云', '//www.weiyun.com/'], ['蓝奏云', '//up.woozooo.com/'],
    ['城通网盘', '//www.ctfile.com/'], ['PikPak', '//mypikpak.com/'], ['坚果云', '//www.jianguoyun.com/'],
    ['Google Drive', '//drive.google.com/', 'fab fa-google-drive'], ['OneDrive', '//onedrive.live.com/'],
    ['Dropbox', '//www.dropbox.com/', 'fab fa-dropbox'], ['iCloud Drive', '//www.icloud.com/iclouddrive'],
    ['MEGA', '//mega.nz/'],
  ].map(([label, link, icon]) => ({ icon: icon || 'fas fa-cloud', label, link, external: true })) },
  { name: '小娱乐', icon: 'fas fa-gamepad', expanded: false, items: [
    { icon: 'fas fa-paw', label: '羊了个羊', link: '/pages/chl/羊了个羊' },
    { icon: 'fas fa-fire', label: '烟花模拟器', link: '/pages/chl/烟花模拟器', static: true },
    { icon: 'fas fa-th', label: '2048', link: '/pages/chl/2048', static: true },
    { icon: 'fas fa-bomb', label: '扫雷', link: '/pages/chl/扫雷' },
    { icon: 'fas fa-circle-dot', label: '五子棋', link: '/pages/chl/五子棋' },
    { icon: 'fas fa-chess', label: '跳棋', link: '/pages/chl/跳棋' },
    { icon: 'fas fa-plane', label: '飞行棋·联机', link: 'https://fxq.xjdh688.ccwu.cc/', external: true },
    { icon: 'fas fa-chess-rook', label: '象棋', link: '/pages/chl/象棋' },
  ] },
])
const recentCollapsed = ref(true)
const quote = ref('加载中...')
const wallpaperBg = ref('')
const nickname = ref('访客用户')
const signature = ref('聚散落星光，抵达每一站')
const avatar = ref('/assets/logo-512.png')
const profileOpen = ref(false)
const form = ref({ qq: '', nickname: '', signature: '' })
const qqStatus = ref(''); const qqStatusColor = ref('#666')
const longPressed = ref('')
// PWA 安装入口（旧站：捕获 beforeinstallprompt 后侧栏底部显示，默认隐藏）
const installPrompt = ref<any>(null)
function onBeforeInstall(e: Event) { e.preventDefault(); installPrompt.value = e }
async function installApp() {
  if (!installPrompt.value) return
  installPrompt.value.prompt()
  try { await installPrompt.value.userChoice } catch {}
  installPrompt.value = null
}

function storageGet(key: string, fallback: any = null) {
  try { const v = localStorage.getItem('starlink_' + key); return v === null ? fallback : JSON.parse(v) } catch { return fallback }
}
function storageSet(key: string, value: any) { try { localStorage.setItem('starlink_' + key, JSON.stringify(value)) } catch {} }
function loadExpandedState() {
  const saved = storageGet('sidebar_categories_state')
  if (Array.isArray(saved)) saved.forEach((s: any) => { const g = groups.value.find(x => x.name === s.name); if (g) g.expanded = !!s.expanded })
  const rc = storageGet('sidebar_recent_collapsed', null)
  if (typeof rc === 'boolean') recentCollapsed.value = rc
}
function saveExpandedState() {
  storageSet('sidebar_categories_state', groups.value.map(g => ({ name: g.name, expanded: !!g.expanded })))
  storageSet('sidebar_recent_collapsed', !!recentCollapsed.value)
}
function toggleGroup(g: typeof groups.value[number]) { g.expanded = !g.expanded; saveExpandedState() }
function toggleRecent() { recentCollapsed.value = !recentCollapsed.value; saveExpandedState() }
function openItem(item: Item) {
  ui.sidebarOpen = false
  if (item.external) window.open(item.link, '_blank')
}
function openRecent(r: Recent) {
  emit('recentChange', pushRecent(r))
  window.open(r.url, '_blank', 'noopener')
  ui.sidebarOpen = false
}
const brokenIcons = ref<Record<string, boolean>>({})
function qqAvatarUrls(qq: string) {
  return [`https://q1.qlogo.cn/g?b=qq&nk=${qq}&s=100`, `https://q2.qlogo.cn/headimg_dl?dst_uin=${qq}&spec=100`]
}
function loadUserData() {
  const cfg = storageGet('userConfig') || {}
  nickname.value = cfg.nickname || '访客用户'
  signature.value = cfg.signature || '聚散落星光，抵达每一站'
  // 旧版第三方头像接口已失效（301 到 http 被 CSP 拦），存量数据迁移到官方 qlogo
  if (cfg.avatar?.includes('kuleu.com') && cfg.qq) cfg.avatar = qqAvatarUrls(cfg.qq)[0]
  avatar.value = cfg.avatar || '/assets/logo-512.png'
  form.value = { qq: cfg.qq || '', nickname: cfg.nickname || '', signature: cfg.signature || '' }
}
async function loadQuote() {
  const fallback = '每一天都是新的开始，充满无限可能。'
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' })
  try {
    const cached = JSON.parse(localStorage.getItem('daily_quote') || 'null')
    if (cached?.date === today && cached.text) { quote.value = cached.text; return }
  } catch {}
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 4000)
    // 一言官方接口（文学/诗词/哲学/原创）；旧第三方接口已 301 到 http 被 CSP 拦
    const r = await fetch('https://v1.hitokoto.cn/?c=d&c=i&c=k&c=e&encode=text&max_length=40', { signal: c.signal }); clearTimeout(t)
    const text = r.ok ? (await r.text()).trim() : ''
    quote.value = text || fallback
    if (text) localStorage.setItem('daily_quote', JSON.stringify({ date: today, text }))
  } catch { quote.value = fallback }
}
async function loadWallpaper() {
  try {
    const cached = JSON.parse(localStorage.getItem('sidebar_wallpaper_cache') || 'null')
    if (cached?.url && Date.now() - cached.timestamp < 3600000) { wallpaperBg.value = cached.url.replace(/_\d+x\d+/, '_800x480'); return }
  } catch {}
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 3000)
    const r = await fetch('https://bing.biturl.top/?resolution=1366&format=json&index=0', { signal: c.signal }); clearTimeout(t)
    if (r.ok) { const d = await r.json(); if (d.url) { wallpaperBg.value = d.url.replace(/_\d+x\d+/, '_800x480'); localStorage.setItem('sidebar_wallpaper_cache', JSON.stringify({ url: d.url, timestamp: Date.now() })) } }
  } catch { wallpaperBg.value = '' }
}
function openProfile() {
  loadUserData(); qqStatus.value = ''
  // 资料草稿：上次误关未保存的输入优先恢复
  try { const d = storageGet('profile_draft'); if (d && (d.qq || d.nickname || d.signature)) form.value = { qq: d.qq || '', nickname: d.nickname || '', signature: d.signature || '' } } catch {}
  profileOpen.value = true
}
watch(form, v => { if (profileOpen.value) storageSet('profile_draft', { ...v }) }, { deep: true })
let qqFetchToken = 0
function onQqBlur() {
  const qq = form.value.qq.trim()
  if (qq && /^[1-9][0-9]{4,11}$/.test(qq)) {
    qqStatus.value = '获取头像中...'; qqStatusColor.value = '#666'
    const token = ++qqFetchToken
    const urls = qqAvatarUrls(qq)
    const tryUrl = (i: number) => {
      const img = new Image()
      img.onload = () => { if (token !== qqFetchToken) return; avatar.value = urls[i]; qqStatus.value = '头像获取成功'; qqStatusColor.value = '#10b981' }
      img.onerror = () => { if (token !== qqFetchToken) return; if (i + 1 < urls.length) tryUrl(i + 1); else { qqStatus.value = '获取头像失败，请检查QQ号'; qqStatusColor.value = '#ef4444' } }
      img.src = urls[i]
    }
    tryUrl(0)
  } else if (qq) { qqStatus.value = 'QQ号格式不正确'; qqStatusColor.value = '#ef4444' } else qqStatus.value = ''
}
function saveProfile() {
  const cfg = storageGet('userConfig') || {}
  cfg.nickname = form.value.nickname.trim() || '访客用户'
  cfg.signature = form.value.signature.trim() || '聚散落星光，抵达每一站'
  cfg.qq = form.value.qq.trim()
  // 没触发 blur 就点保存时，按 QQ 号直接拼官方头像地址
  if (/^[1-9][0-9]{4,11}$/.test(cfg.qq)) cfg.avatar = qqAvatarUrls(cfg.qq)[0]
  else if (avatar.value && !avatar.value.startsWith('/assets/') && !avatar.value.includes('kuleu.com')) cfg.avatar = avatar.value
  storageSet('userConfig', cfg); try { localStorage.removeItem('starlink_profile_draft') } catch {}
  loadUserData(); profileOpen.value = false; ui.showToast('个人信息已保存')
}
function footer(action: 'notebook' | 'submit' | 'about') { ui.sidebarOpen = false; emit(action) }
let pressTimer: any
function pressStart(action: string) { longPressed.value = ''; pressTimer = setTimeout(() => { longPressed.value = action }, 450) }
function pressEnd() { clearTimeout(pressTimer); setTimeout(() => { if (longPressed.value) longPressed.value = '' }, 600) }
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (profileOpen.value) profileOpen.value = false
  else if (ui.sidebarOpen) ui.sidebarOpen = false
}
let touchStartX = 0, touchStartTime = 0
function onTouchStart(e: TouchEvent) { touchStartX = e.touches[0].clientX; touchStartTime = Date.now() }
function onTouchEnd(e: TouchEvent) {
  const diffX = e.changedTouches[0].clientX - touchStartX
  if (Date.now() - touchStartTime >= 300 || Math.abs(diffX) <= 50) return
  if (diffX < -50 && ui.sidebarOpen) ui.sidebarOpen = false
  else if (diffX > 50 && touchStartX < 30 && !ui.sidebarOpen) ui.sidebarOpen = true
}
let savedScrollY = 0
watch(() => ui.sidebarOpen, open => {
  if (typeof document === 'undefined') return
  if (open) {
    loadExpandedState(); loadUserData()
    savedScrollY = window.scrollY || 0
    document.body.classList.add('sidebar-open')
  } else {
    document.body.classList.remove('sidebar-open')
    if (savedScrollY) { window.scrollTo(0, savedScrollY); savedScrollY = 0 }
  }
})
onMounted(() => {
  loadExpandedState(); loadUserData(); loadQuote(); loadWallpaper()
  document.addEventListener('keydown', onKey)
  window.addEventListener('beforeinstallprompt', onBeforeInstall)
  document.addEventListener('touchstart', onTouchStart, { passive: true })
  document.addEventListener('touchend', onTouchEnd, { passive: true })
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('touchstart', onTouchStart)
  document.removeEventListener('touchend', onTouchEnd)
  document.body.classList.remove('sidebar-open')
})
</script>
<template>
<div class="sidebar-overlay" :class="{ active: ui.sidebarOpen }" @click="ui.sidebarOpen = false"></div>
<aside class="sidebar" :class="{ active: ui.sidebarOpen }" :aria-hidden="!ui.sidebarOpen">
  <div class="sidebar-wallpaper" :style="wallpaperBg ? { backgroundImage: `url(${wallpaperBg})` } : {}">
    <div class="sidebar-wallpaper-overlay"></div>
    <div class="sidebar-wallpaper-user-info">
      <div class="sidebar-wallpaper-avatar" title="个人资料" @click="openProfile"><img :src="avatar" alt="头像" loading="lazy" @error="avatar = '/assets/logo-512.png'"></div>
      <div class="sidebar-wallpaper-user-text">
        <div class="sidebar-wallpaper-nickname">{{ nickname }}</div>
        <div class="sidebar-wallpaper-signature">{{ signature }}</div>
      </div>
    </div>
  </div>
  <div class="daily-quote-card"><p>{{ quote }}</p></div>
  <div v-if="props.recent.length" class="sidebar-recent" :class="{ collapsed: recentCollapsed }">
    <div class="recent-header">
      <button class="recent-toggle" type="button" :aria-expanded="!recentCollapsed" @click="toggleRecent">
        <span><i class="fas fa-history"></i> 最近访问</span>
        <i class="fas fa-chevron-down recent-chevron"></i>
      </button>
      <button class="recent-clear" type="button" @click="$emit('clearRecent')">清空</button>
    </div>
    <div class="recent-list">
      <button v-for="r in props.recent" :key="r.url" class="recent-item" :title="r.title" @click="openRecent(r)">
        <span class="recent-icon">
          <img v-if="!brokenIcons[r.url]" :src="iconUrl(r.icon || '', r.url)" alt="" loading="lazy" @error="brokenIcons[r.url] = true">
          <span v-else class="recent-fallback">{{ r.title.charAt(0) }}</span>
        </span>
        <span class="recent-title">{{ r.title }}</span>
      </button>
    </div>
  </div>
  <div class="sidebar-categories">
    <div v-for="g in groups" :key="g.name" class="category-group" :class="{ expanded: g.expanded }">
      <div class="category-group-header" @click="toggleGroup(g)">
        <div class="category-name"><i :class="g.icon"></i><span>{{ g.name }}</span></div>
        <button class="category-toggle" aria-label="展开/收起" :aria-expanded="g.expanded"><i class="fas fa-chevron-down"></i></button>
      </div>
      <div class="category-items">
        <template v-for="item in g.items" :key="item.label">
          <button v-if="item.external" class="category-item" @click="openItem(item)"><i :class="item.icon"></i><span>{{ item.label }}</span></button>
          <!-- 静态托管旧页（烟花/2048）无 Vue 路由，必须整页跳转，RouterLink 会落到无匹配路由白板 -->
          <a v-else-if="item.static" class="category-item" :href="item.link" @click="ui.sidebarOpen = false"><i :class="item.icon"></i><span>{{ item.label }}</span></a>
          <RouterLink v-else class="category-item" :to="item.link" @click="ui.sidebarOpen = false"><i :class="item.icon"></i><span>{{ item.label }}</span></RouterLink>
        </template>
      </div>
    </div>
  </div>
  <button v-if="installPrompt" class="install-btn" @click="installApp"><i class="fas fa-download"></i> 安装星聚导航到桌面</button>
  <div class="sidebar-footer">
    <button class="footer-btn" data-action="notebook" :class="{ 'show-tooltip': longPressed === 'notebook' }" aria-label="星聚笔记" data-tooltip="星聚笔记" @touchstart.passive="pressStart('notebook')" @touchend.passive="pressEnd" @touchcancel.passive="pressEnd" @click="footer('notebook')"><svg class="ui-svg ui-pen" viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5 4 4L8 20H4v-4z"/><path class="cut" d="m13 7 4 4"/></svg></button>
    <button class="footer-btn" data-action="submit" :class="{ 'show-tooltip': longPressed === 'submit' }" aria-label="网站投稿" data-tooltip="网站投稿" @touchstart.passive="pressStart('submit')" @touchend.passive="pressEnd" @touchcancel.passive="pressEnd" @click="footer('submit')"><svg class="ui-svg ui-plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/><path class="cut" d="M10.5 13.5 21 3"/></svg></button>
    <button class="footer-btn" data-action="about" :class="{ 'show-tooltip': longPressed === 'about' }" aria-label="关于网站" data-tooltip="关于网站" @touchstart.passive="pressStart('about')" @touchend.passive="pressEnd" @touchcancel.passive="pressEnd" @click="footer('about')"><svg class="ui-svg ui-info" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path class="cut" d="M12 11v5"/><circle class="cutdot" cx="12" cy="8" r="1.1"/></svg></button>
    <a class="footer-btn" data-action="qq" :class="{ 'show-tooltip': longPressed === 'qq' }" href="https://qm.qq.com/q/HxcjhEclyM" target="_blank" rel="noopener" aria-label="加入QQ群" data-tooltip="加入QQ群" @touchstart.passive="pressStart('qq')" @touchend.passive="pressEnd" @touchcancel.passive="pressEnd" @click="ui.sidebarOpen = false"><svg class="ui-svg ui-qq" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12z"/><circle class="cutdot" cx="8.5" cy="12" r="1.1"/><circle class="cutdot" cx="12" cy="12" r="1.1"/><circle class="cutdot" cx="15.5" cy="12" r="1.1"/></svg></a>
  </div>
</aside>
<div v-if="profileOpen" class="profile-modal" @click.self="profileOpen = false">
  <div class="profile-modal-card">
    <div class="profile-head">
      <h3>个人资料</h3>
      <div class="profile-avatar-preview"><img :src="avatar" alt="头像预览" @error="avatar = '/assets/logo-512.png'"></div>
    </div>
    <div class="profile-body">
      <div class="profile-field">
        <label>QQ号码（自动获取头像）</label>
        <input aria-label="QQ号码" v-model="form.qq" type="text" placeholder="输入QQ号" @blur="onQqBlur">
        <div class="qq-status" :style="{ color: qqStatusColor }">{{ qqStatus }}</div>
      </div>
      <div class="profile-field">
        <label>昵称</label>
        <input aria-label="昵称" v-model="form.nickname" type="text" placeholder="昵称">
      </div>
      <div class="profile-field">
        <label>个性签名</label>
        <input aria-label="个性签名" v-model="form.signature" type="text" placeholder="个性签名">
      </div>
      <div class="profile-actions">
        <div class="profile-tip"><i class="fas fa-info-circle"></i> QQ号仅供获取头像！</div>
        <div class="profile-btns">
          <button class="profile-cancel" @click="profileOpen = false">取消</button>
          <button class="profile-save" @click="saveProfile">保存</button>
        </div>
      </div>
    </div>
  </div>
</div>
</template>
<style scoped>
.sidebar-overlay{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:1000;opacity:0;visibility:hidden;transition:opacity var(--modal-out) var(--modal-ease-in),visibility var(--modal-out)}
.sidebar-overlay.active{opacity:1;visibility:visible}
.sidebar{position:fixed;left:12px;top:60px;width:240px;max-height:calc(100vh - 76px - env(safe-area-inset-bottom,0px));max-height:calc(100dvh - 76px - env(safe-area-inset-bottom,0px));background:var(--glass-bg-soft);border:1px solid var(--glass-border);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.25);z-index:1001;transform:translateX(calc(-100% - 12px));transition:transform var(--modal-out) var(--modal-ease-in);display:flex;flex-direction:column;overflow:hidden;will-change:transform;box-sizing:border-box}
.sidebar.active{transform:translateX(0);transition:transform var(--modal-in) var(--modal-ease-out)}
.sidebar-overlay.active{transition:opacity var(--modal-in) var(--modal-ease-out),visibility 0s}
.sidebar-wallpaper{position:relative;width:100%;aspect-ratio:15/8; /* 侧栏240px宽->128px高：壁纸画面舒展，头像/昵称/签名完整 */border-radius:10px 10px 0 0;overflow:hidden;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);background-size:cover;background-position:center;flex-shrink:0}
.sidebar-wallpaper-overlay{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.1) 0%,rgba(0,0,0,.3) 100%)}
.sidebar-wallpaper-user-info{position:absolute;left:12px;bottom:12px;display:flex;align-items:center;gap:10px;color:#fff;z-index:2;max-width:calc(100% - 24px)}
.sidebar-wallpaper-avatar{width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.4);overflow:hidden;cursor:pointer;flex-shrink:0;box-sizing:border-box}
.sidebar-wallpaper-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.sidebar-wallpaper-user-text{min-width:0}
.sidebar-wallpaper-nickname{font-size:14px;font-weight:700;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sidebar-wallpaper-signature{font-size:11px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.daily-quote-card{margin:10px 12px;padding:8px;border-radius:6px;background:var(--bg-2);flex-shrink:0}
.daily-quote-card p{font-size:11px;line-height:1.4;text-align:center;margin:0;color:var(--text-2);font-style:italic}
.sidebar-recent{margin:0 10px 8px;padding:8px 10px 6px;border:1px solid var(--border);border-radius:6px;background:var(--bg-card);flex-shrink:0}
.recent-header{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;color:var(--text-1);margin-bottom:6px}
.recent-header i{color:var(--primary);font-size:11px;margin-right:4px}
.recent-clear{border:none;background:transparent;font-size:11px;color:var(--text-2);cursor:pointer;padding:2px 4px}
.recent-clear:hover{color:#e5484d}
.recent-toggle{display:flex;align-items:center;gap:5px;border:none;background:transparent;font:inherit;color:inherit;cursor:pointer;padding:2px 0}
.recent-chevron{font-size:9px !important;color:var(--text-2) !important;margin:0 !important;transition:transform .25s}
.sidebar-recent.collapsed .recent-chevron{transform:rotate(-90deg)}
.sidebar-recent.collapsed .recent-list{display:none}
.sidebar-recent.collapsed .recent-header{margin-bottom:0}
.recent-list{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-height:140px;overflow-y:auto;scrollbar-width:none;-ms-overflow-style:none}
.recent-list::-webkit-scrollbar{display:none}
.recent-item{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border:none;border-radius:6px;background:transparent;cursor:pointer;min-width:0;transition:background .2s}
.recent-item:hover{background:rgba(67,97,238,.08)}
.recent-icon{width:28px;height:28px;border-radius:7px;background:var(--bg-2);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0}
.recent-icon img{width:100%;height:100%;object-fit:cover}
.recent-fallback{font-size:13px;font-weight:600;color:var(--primary)}
.recent-title{font-size:10px;line-height:1.2;color:var(--text-2);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sidebar-categories{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 10px 6px;scrollbar-width:none}
.sidebar-categories::-webkit-scrollbar{display:none}
.category-group{margin-bottom:8px;border-radius:6px;border:1px solid var(--border);overflow:hidden;background:var(--bg-card)}
.category-group-header{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;cursor:pointer;transition:background .2s}
.category-group-header:hover{background:rgba(67,97,238,.06)}
.category-name{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--text-1)}
.category-name i{color:var(--primary);font-size:12px;width:16px;text-align:center}
.category-toggle{position:relative;width:20px;height:20px;display:flex;align-items:center;justify-content:center;border:none;background:transparent;transition:transform .3s;color:var(--text-2);padding:0;cursor:pointer}
.category-group.expanded .category-toggle{transform:rotate(180deg)}
.category-toggle::after{content:'';position:absolute;inset:-10px}
.category-items{max-height:0;overflow:hidden;transition:max-height .3s}
.category-group.expanded .category-items{max-height:1200px}
.category-item{display:flex;align-items:center;gap:10px;min-height:36px;padding:8px 12px 8px 36px;font-size:11px;width:100%;border:none;background:transparent;text-align:left;cursor:pointer;color:var(--text-1);transition:all .2s;text-decoration:none;box-sizing:border-box}
.category-item i{width:16px;font-size:12px;color:var(--text-2);text-align:center;flex-shrink:0}
.category-item:hover{background:rgba(67,97,238,.08);color:var(--primary);padding-left:40px}
.category-group.expanded .category-item{animation:side-item-in .25s ease both}
@keyframes side-item-in{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
.category-group.expanded .category-item:nth-child(2){animation-delay:.03s}.category-group.expanded .category-item:nth-child(3){animation-delay:.06s}.category-group.expanded .category-item:nth-child(4){animation-delay:.09s}.category-group.expanded .category-item:nth-child(n+5){animation-delay:.12s}
@media(prefers-reduced-motion:reduce){.category-group.expanded .category-item{animation:none}}
.category-item:hover i{color:var(--primary)}
.install-btn{margin:0 10px 8px;padding:9px;border:none;border-radius:8px;background:#5578f2;color:#fff;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;flex-shrink:0;transition:transform .15s,filter .15s}.install-btn:hover{filter:brightness(1.06)}.install-btn:active{transform:scale(.97)}
.sidebar-footer{padding:8px 12px;gap:6px;border-top:1px solid var(--border);display:flex;justify-content:space-around;background:linear-gradient(120deg,rgba(243,232,255,.55),rgba(207,250,254,.45) 40%,rgba(252,231,243,.5) 70%,rgba(219,234,254,.55));flex-shrink:0}
.footer-btn{flex:1;display:flex;justify-content:center;align-items:center;padding:6px 0;border-radius:9px;border:1px solid rgba(255,255,255,.85);background:rgba(255,255,255,.78);box-shadow:0 4px 14px rgba(80,90,160,.18),inset 0 1px 0 #fff;cursor:pointer;transition:all .2s;position:relative;text-decoration:none}
.footer-btn:active{transform:scale(.94)}
:global(.dark .sidebar-footer){background:linear-gradient(120deg,rgba(88,28,135,.35),rgba(8,145,178,.3) 40%,rgba(190,24,93,.3) 70%,rgba(37,99,235,.35))}
:global(.dark .footer-btn){background:rgba(30,34,58,.78);border-color:rgba(255,255,255,.35);box-shadow:0 4px 14px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.25)}
.footer-btn[data-action="notebook"]{color:#a855f7}
.footer-btn[data-action="notebook"]:hover{background:rgba(168,85,247,.18)}
.footer-btn[data-action="submit"]{color:#06b6d4}
.footer-btn[data-action="submit"]:hover{background:rgba(6,182,212,.18)}
.footer-btn[data-action="about"]{color:#ec4899}
.footer-btn[data-action="about"]:hover{background:rgba(236,72,153,.18)}
.footer-btn[data-action="qq"]{color:#3b82f6}
.footer-btn[data-action="qq"]:hover{background:rgba(59,130,246,.18)}
.footer-btn::after{content:attr(data-tooltip);position:absolute;bottom:calc(100% + 8px);left:50%;transform:translate(-50%,4px);padding:4px 9px;border-radius:6px;background:rgba(15,23,42,.92);color:#fff;font-size:11px;line-height:1.3;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s,transform .18s;z-index:20}
.footer-btn:hover::after,.footer-btn:focus-visible::after,.footer-btn.show-tooltip::after{opacity:1;transform:translate(-50%,0)}
.ui-svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:-4px;flex:none}
.footer-btn .ui-svg{width:17px;height:17px}
.footer-btn .ui-svg path,.footer-btn .ui-svg circle{fill:currentColor;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}
.footer-btn .ui-svg .cut{fill:none;stroke:rgba(255,255,255,.92);stroke-width:1.8}
.footer-btn .ui-svg .cutdot{fill:rgba(255,255,255,.92);stroke:none}
:global(.dark .footer-btn .ui-svg .cut){stroke:rgba(30,34,58,.9)}
:global(.dark .footer-btn .ui-svg .cutdot){fill:rgba(30,34,58,.9)}
.footer-btn .ui-pen{color:#a855f7}.footer-btn .ui-plane{color:#06b6d4}.footer-btn .ui-info{color:#ec4899}.footer-btn .ui-qq{color:#3b82f6}
.profile-modal{position:fixed;inset:0;z-index:10002;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.15);animation:profile-fade var(--modal-in) var(--modal-ease-out);padding:0 12px;box-sizing:border-box}
@keyframes profile-fade{from{opacity:0}to{opacity:1}}
.profile-modal-card{background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,.12);width:360px;max-width:100%;padding:0;overflow:hidden;animation:profile-scale var(--modal-in) var(--modal-ease-out);will-change:transform;box-sizing:border-box}
@keyframes profile-scale{from{transform:scale(.9);opacity:0}to{transform:scale(1);opacity:1}}
.profile-head{padding:10px 14px 8px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.profile-head h3{margin:0;font-size:16px;font-weight:600;color:var(--text-1)}
.profile-avatar-preview{width:32px;height:32px;border-radius:8px;overflow:hidden;background:#f0f0f0;flex-shrink:0}
.profile-avatar-preview img{width:100%;height:100%;object-fit:cover;display:block}
.profile-body{padding:16px 20px}
.profile-field{margin-bottom:16px}
.profile-field label{display:block;font-size:12px;margin-bottom:6px;color:var(--text-2)}
.profile-field input{width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border);background:var(--bg-1);font-size:13px;box-sizing:border-box;color:var(--text-1)}
.qq-status{font-size:11px;margin-top:6px}
.profile-actions{display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;flex-wrap:wrap}
.profile-tip{font-size:11px;color:#ef4444;background:rgba(239,68,68,.1);padding:4px 8px;border-radius:6px}
.profile-btns{display:flex;gap:12px;margin-left:auto}
.profile-cancel{padding:8px 20px;background:var(--bg-2);border:1px solid var(--border);border-radius:30px;cursor:pointer;font-size:13px;color:var(--text-1)}
.profile-save{padding:8px 20px;background:#4361ee;color:#fff;border:none;border-radius:30px;cursor:pointer;font-size:13px}
</style>
