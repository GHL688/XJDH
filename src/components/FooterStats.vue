<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { apiBase } from '../api/client'
// 分类导航以下：旧站 desktop-stats + footer 双份统计卡（运行时间/在线人数/今日访客UV/总浏览量PV）
// + 免责声明。数据 stats.js：/uptime、/stats、POST /visit、/heartbeat 30s、轮询 60s、
// 切后台停心跳与轮询；session 键 visitor_session_id 与旧站一致。
const uptime = ref('0天 0时 0分 0秒')
const online = ref(0); const todayUv = ref(0); const totalPv = ref(0)
let uptimeTimer: any, statsTimer: any, heartbeatTimer: any, startMs = 0
function sessionId() {
  let sid = sessionStorage.getItem('visitor_session_id')
  if (!sid) { sid = 'vs_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11); sessionStorage.setItem('visitor_session_id', sid) }
  return sid
}
function formatUptime(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return '获取失败'
  const d = Math.floor(ms / 86400000); if (d > 0) return `${d}天`
  const h = Math.floor(ms / 3600000); if (h > 0) return `${h}小时`
  const m = Math.floor(ms / 60000); if (m > 0) return `${m}分钟`
  return '刚刚上线'
}
async function post(endpoint: string) {
  try {
    await fetch(`${apiBase()}${endpoint}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Device-Id': sessionId() }, body: JSON.stringify({ visitorId: sessionId() }) })
  } catch {}
}
async function refreshStats() {
  try {
    const d = await (await fetch(`${apiBase()}/stats`)).json()
    online.value = d.online ?? 0; todayUv.value = d.today_uv ?? 0; totalPv.value = d.total_pv ?? 0
  } catch {}
}
function startHeartbeat() { if (heartbeatTimer) return; post('/heartbeat'); heartbeatTimer = setInterval(() => post('/heartbeat'), 30000) }
function stopHeartbeat() { clearInterval(heartbeatTimer); heartbeatTimer = null }
function startPolling() { if (statsTimer) return; refreshStats(); statsTimer = setInterval(refreshStats, 60000) }
function stopPolling() { clearInterval(statsTimer); statsTimer = null }
function onVisibility() { if (document.hidden) { stopHeartbeat(); stopPolling() } else { startHeartbeat(); startPolling() } }
onMounted(async () => {
  post('/visit'); startHeartbeat(); startPolling()
  document.addEventListener('visibilitychange', onVisibility)
  // 运行时间：校验 startTime 后再算；失败重试并用接口 formatted/uptime 兜底，避免 NaN 显示「刚刚上线」
  for (let attempt = 0; attempt < 4 && !startMs; attempt++) {
    try {
      const r = await fetch(`${apiBase()}/uptime`, { cache: 'no-store' })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const d = await r.json()
      if (Number.isFinite(d.startTime) && d.startTime > 0) startMs = d.startTime
      else if (Number.isFinite(d.uptime) && d.uptime > 0) startMs = Date.now() - d.uptime
      else if (d.formatted) { uptime.value = d.formatted; break }
      else throw new Error('uptime 字段缺失')
    } catch { if (attempt < 3) await new Promise(res => setTimeout(res, 800 * (attempt + 1))) }
  }
  if (startMs) {
    const tick = () => { uptime.value = formatUptime(Date.now() - startMs) }
    tick(); uptimeTimer = setInterval(tick, 1000)
  } else if (uptime.value === '0天 0时 0分 0秒') uptime.value = '获取失败'
})
onUnmounted(() => {
  stopHeartbeat(); stopPolling(); clearInterval(uptimeTimer)
  document.removeEventListener('visibilitychange', onVisibility)
})
const cards = [
  { key: 'uptime', name: '运行时间', icon: 'running' },
  { key: 'online', name: '在线人数', icon: 'online' },
  { key: 'today', name: '今日访客 (UV)', icon: 'today' },
  { key: 'total', name: '总浏览量 (PV)', icon: 'total' },
] as const
function value(key: string) { return key === 'uptime' ? uptime.value : key === 'online' ? online.value : key === 'today' ? todayUv.value : totalPv.value }
</script>
<template>
<section class="desktop-stats-section"><div class="container">
  <div class="footer-stats-cards">
    <div v-for="c in cards" :key="c.key" class="stat-card"><div class="stat-card-inner">
      <div class="stat-icon" :class="`${c.icon}-icon`">
        <svg v-if="c.icon === 'running'" class="ecg-line" viewBox="0 0 20 14" aria-hidden="true"><path class="ecg-base" d="M1 7h5l2.5-4.5L11.5 11.5 13.5 7H19"/><path class="ecg-pulse" pathLength="100" d="M1 7h5l2.5-4.5L11.5 11.5 13.5 7H19"/></svg>
        <svg v-else-if="c.icon === 'online'" class="stat-svg" viewBox="0 0 20 20" aria-hidden="true"><circle class="online-ring r1" cx="10" cy="10" r="3"/><circle class="online-ring r2" cx="10" cy="10" r="3"/><circle class="online-core" cx="10" cy="10" r="3.2"/><circle class="online-dot" cx="15.5" cy="5" r="1.6"/></svg>
        <svg v-else-if="c.icon === 'today'" class="stat-svg" viewBox="0 0 20 20" aria-hidden="true"><circle class="today-sun" cx="10" cy="8" r="3.4"/><path class="today-ray" d="M10 1.8v1.8M3.8 8H5.6M14.4 8h1.8M5.6 3.6l1.3 1.3M14.4 3.6l-1.3 1.3"/><path class="today-horizon" d="M2.5 16.5h15"/></svg>
        <svg v-else class="stat-svg" viewBox="0 0 20 20" aria-hidden="true"><path class="total-axis" d="M2.5 17.5h15"/><rect class="total-bar b1" x="4" y="11" width="3" height="6" rx="1"/><rect class="total-bar b2" x="8.5" y="8" width="3" height="9" rx="1"/><rect class="total-bar b3" x="13" y="4.5" width="3" height="12.5" rx="1"/></svg>
      </div>
      <div class="stat-content"><div class="stat-name">{{ c.name }}</div><div class="stat-number num" :class="`n-${c.key}`">{{ value(c.key) }}</div></div>
    </div></div>
  </div>
  <div class="footer-disclaimer-card" style="margin-top:10px">
    <div class="disclaimer-header"><span class="disclaimer-title">免责声明：</span><span class="disclaimer-version num">v2.1.0</span></div>
    <div class="disclaimer-text">本站为<strong>免费</strong>的个人导航项目（前端开源，后端未开放），收录链接来自公开网络与访客投稿（经审核上架），仅做整理推荐，不对第三方网站的内容、可用性与安全性作担保，访问请自行判断。链接失效可点卡片反馈，我们会巡检标注；如涉及版权或权益问题，请联系 <span class="email-text">1595126534@qq.com</span>，核实后及时处理。</div>
  </div>
</div></section>
<footer class="footer"><div class="container mobile-stats-wrapper">
  <div class="footer-stats-cards">
    <div v-for="c in cards" :key="'m-' + c.key" class="stat-card"><div class="stat-card-inner">
      <div class="stat-icon" :class="`${c.icon}-icon`">
        <svg v-if="c.icon === 'running'" class="ecg-line" viewBox="0 0 20 14" aria-hidden="true"><path class="ecg-base" d="M1 7h5l2.5-4.5L11.5 11.5 13.5 7H19"/><path class="ecg-pulse" pathLength="100" d="M1 7h5l2.5-4.5L11.5 11.5 13.5 7H19"/></svg>
        <svg v-else-if="c.icon === 'online'" class="stat-svg" viewBox="0 0 20 20" aria-hidden="true"><circle class="online-ring r1" cx="10" cy="10" r="3"/><circle class="online-ring r2" cx="10" cy="10" r="3"/><circle class="online-core" cx="10" cy="10" r="3.2"/><circle class="online-dot" cx="15.5" cy="5" r="1.6"/></svg>
        <svg v-else-if="c.icon === 'today'" class="stat-svg" viewBox="0 0 20 20" aria-hidden="true"><circle class="today-sun" cx="10" cy="8" r="3.4"/><path class="today-ray" d="M10 1.8v1.8M3.8 8H5.6M14.4 8h1.8M5.6 3.6l1.3 1.3M14.4 3.6l-1.3 1.3"/><path class="today-horizon" d="M2.5 16.5h15"/></svg>
        <svg v-else class="stat-svg" viewBox="0 0 20 20" aria-hidden="true"><path class="total-axis" d="M2.5 17.5h15"/><rect class="total-bar b1" x="4" y="11" width="3" height="6" rx="1"/><rect class="total-bar b2" x="8.5" y="8" width="3" height="9" rx="1"/><rect class="total-bar b3" x="13" y="4.5" width="3" height="12.5" rx="1"/></svg>
      </div>
      <div class="stat-content"><div class="stat-name">{{ c.name }}</div><div class="stat-number num" :class="`n-${c.key}`">{{ value(c.key) }}</div></div>
    </div></div>
  </div>
  <div class="footer-disclaimer-card">
    <div class="disclaimer-header"><span class="disclaimer-title">免责声明：</span><span class="disclaimer-version num">v2.1.0</span></div>
    <div class="disclaimer-text">本站为<strong>免费</strong>的个人导航项目（前端开源，后端未开放），收录链接来自公开网络与访客投稿（经审核上架），仅做整理推荐，不对第三方网站的内容、可用性与安全性作担保，访问请自行判断。链接失效可点卡片反馈，我们会巡检标注；如涉及版权或权益问题，请联系 <span class="email-text">1595126534@qq.com</span>，核实后及时处理。</div>
  </div>
</div></footer>
</template>
<style scoped>
.container{width:100%;max-width:1000px;margin:0 auto;padding:0 12px;box-sizing:border-box}
@media(min-width:576px){.container{padding:0 16px}}
@media(min-width:768px){.container{padding:0 20px}}
@media(min-width:992px){.container{padding:0 24px}}
@media(min-width:1200px){.container{padding:0 28px}}
/* 旧站 boot.css：双份 DOM 靠响应式只显示一份（桌面 desktop / 手机 footer mobile） */
.desktop-stats-section{display:none;margin-bottom:12px;padding-bottom:20px}
.mobile-stats-wrapper{display:block;padding-bottom:20px}
@media(min-width:769px){.desktop-stats-section{display:block}.mobile-stats-wrapper{display:none}}
@media(max-width:768px){.desktop-stats-section{display:none}.mobile-stats-wrapper{display:block}}
.footer-stats-cards{display:grid;gap:8px;grid-template-columns:repeat(4,1fr)}
@media(max-width:768px){.footer-stats-cards{grid-template-columns:repeat(2,1fr)}}
.stat-card{background:var(--glass-bg-soft);border:1px solid var(--border);border-radius:6px;padding:8px 10px;box-shadow:0 1px 3px rgba(0,0,0,.05);transition:all .2s}
.stat-card:hover{border-color:var(--primary);box-shadow:0 2px 6px rgba(67,97,238,.08)}
.stat-card-inner{display:flex;align-items:center;gap:8px}
.stat-icon{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:1px solid transparent}
.running-icon{border-color:#ef4444}
.online-icon{border-color:rgba(34,197,94,.35);background:rgba(34,197,94,.06)}
.today-icon{border-color:rgba(245,158,11,.35);background:rgba(245,158,11,.06)}
.total-icon{border-color:rgba(85,120,242,.35);background:rgba(85,120,242,.06)}
.stat-svg{width:20px;height:20px;overflow:visible}
.ecg-line{width:20px;height:14px;overflow:visible}
.ecg-line path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.ecg-base{stroke:rgba(244,63,94,.28);stroke-width:1.6}
.ecg-pulse{stroke:#f43f5e;stroke-width:1.8;stroke-dasharray:30 70;animation:ecg-run 2.2s linear infinite}
@keyframes ecg-run{from{stroke-dashoffset:30}to{stroke-dashoffset:-70}}
.online-core{fill:#22c55e}
.online-dot{fill:#16a34a;animation:online-blink 2.4s ease-in-out infinite}
.online-ring{fill:none;stroke:rgba(34,197,94,.55);stroke-width:1.4;transform-origin:center;animation:online-ping 2.4s ease-out infinite}
.online-ring.r2{animation-delay:1.2s}
@keyframes online-ping{0%{transform:scale(.6);opacity:.9}70%,100%{transform:scale(2.4);opacity:0}}
@keyframes online-blink{0%,100%{opacity:1}50%{opacity:.35}}
.today-sun{fill:rgba(245,158,11,.25);stroke:#f59e0b;stroke-width:1.6;animation:today-rise 3s ease-in-out infinite}
.today-ray{stroke:#f59e0b;stroke-width:1.6;stroke-linecap:round;animation:today-fade 3s ease-in-out infinite}
.today-horizon{stroke:rgba(245,158,11,.6);stroke-width:1.6;stroke-linecap:round}
@keyframes today-rise{0%,100%{transform:translateY(1.2px)}50%{transform:translateY(-.8px)}}
@keyframes today-fade{0%,100%{opacity:.35}50%{opacity:1}}
.total-axis{stroke:rgba(85,120,242,.5);stroke-width:1.6;stroke-linecap:round}
.total-bar{fill:#5578f2;transform-origin:bottom;transform-box:fill-box;animation:total-grow 2.8s ease-in-out infinite}
.total-bar.b1{opacity:.45}.total-bar.b2{opacity:.7;animation-delay:.25s}.total-bar.b3{animation-delay:.5s}
@keyframes total-grow{0%,100%{transform:scaleY(.82)}50%{transform:scaleY(1)}}
@media(prefers-reduced-motion:reduce){.ecg-pulse,.online-ring,.online-dot,.today-sun,.today-ray,.total-bar{animation:none}}
.stat-content{flex:1;min-width:0}
.stat-name{font-size:9px;font-weight:600;color:var(--text-2);margin-bottom:1px}
.stat-number{font-size:12px;font-weight:800;color:var(--text-1)}
.n-online{color:#ff9f4a}.n-today{color:#4cd964}.n-total{color:var(--primary)}
.footer-disclaimer-card{background:var(--bg-card);border:1px solid var(--border);border-radius:6px;padding:10px 12px;margin-top:8px}
.disclaimer-header{display:flex;justify-content:space-between;margin-bottom:6px;border-bottom:1px solid var(--border);padding-bottom:6px}
.disclaimer-title{font-size:10px;font-weight:700;color:var(--text-1)}
.disclaimer-version{font-size:10px;color:var(--text-2)}
.disclaimer-text{font-size:10px;color:var(--text-2)}
.email-text{color:var(--primary);font-weight:500;font-style:italic}
@media(max-width:768px){.stat-number{font-size:11px}.stat-card{padding:6px 8px}.stat-icon{width:24px;height:24px}}
</style>
