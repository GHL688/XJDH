<script setup lang="ts">
import { ref } from 'vue'
import { useUiStore } from '../stores/ui'
const ui = useUiStore()
const logoOk = ref(true)
let eggBusy = false
// 旧站彩蛋：点 logo/站名 礼花 + 声音 + toast（本地 canvas，不依赖外链）
function easterEgg(e: MouseEvent) {
  if (eggBusy) return; eggBusy = true
  ui.showToast('🎉 聚散落星光，抵达每一站', 'success')
  try {
    const AC = window.AudioContext || (window as any).webkitAudioContext
    if (AC) { const ac = new AC(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(520, ac.currentTime); o.frequency.exponentialRampToValueAtTime(980, ac.currentTime + .18); g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .36) }
  } catch {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { eggBusy = false; return }
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;z-index:100001;pointer-events:none'
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; document.body.appendChild(cv)
  const ctx = cv.getContext('2d')!; ctx.scale(devicePixelRatio, devicePixelRatio)
  const colors = ['#5578f2', '#ff7a00', '#ffcc00', '#38bdf8', '#34d399', '#f87171']
  const ps = Array.from({ length: 90 }, () => ({ x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * 11, vy: -Math.random() * 9 - 3, s: Math.random() * 6 + 3, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, c: colors[Math.floor(Math.random() * colors.length)] }))
  const t0 = performance.now()
  const tick = (t: number) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += .28; p.vx *= .99; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore() }
    if (t - t0 < 1600) requestAnimationFrame(tick); else { cv.remove(); eggBusy = false }
  }
  requestAnimationFrame(tick)
}
defineProps<{ active?: string; announcementUnread?: boolean }>()
defineEmits<{ search: []; music: []; announcement: [] }>()
</script>
<template>
<header class="navbar">
  <div class="nav-container">
    <div class="nav-brand" role="button" aria-label="星聚导航" @click="easterEgg">
      <div class="logo"><img v-if="logoOk" src="/assets/logo-192.png" alt="星聚导航Logo" width="32" height="32" @error="logoOk = false"><svg v-else class="logo-fallback" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c3 2.2 4.8 5.6 4.8 9.5l2.7 3.5-3.8-.7c-.6 1.3-1.4 2.5-2.4 3.5H10.7c-1-1-1.8-2.2-2.4-3.5l-3.8.7 2.7-3.5C7.2 7.6 9 4.2 12 2zm0 5.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM9.5 19.5c.8 1 1.6 1.8 2.5 2.5.9-.7 1.7-1.5 2.5-2.5h-5z"/></svg></div>
      <div class="brand-text-container"><h1 class="brand-text">星聚导航</h1><span class="brand-subtitle">聚散落星光，抵达每一站</span></div>
    </div>
    <div class="nav-actions">
      <button class="nav-btn search-btn" :class="{ active: active === 'search' }" aria-label="搜索" @click="$emit('search')"><svg class="ui-svg ui-search" viewBox="0 0 512 512" aria-hidden="true"><path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg></button>
      <button class="nav-btn music-btn" :class="{ active: active === 'music' }" aria-label="音乐播放器" @click="$emit('music')"><svg class="ui-svg ui-music" viewBox="0 0 512 512" aria-hidden="true"><path d="M499.1 6.3c8.1 6 12.9 15.6 12.9 25.7v72V368c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6V147L192 223.8V432c0 44.2-43 80-96 80s-96-35.8-96-80s43-80 96-80c11.2 0 22 1.6 32 4.6V200 128c0-14.1 9.3-26.6 22.8-30.7l320-96c9.7-2.9 20.2-1.1 28.3 5z"/></svg></button>
      <button class="nav-btn announcement-btn" :class="{ active: active === 'announcement', 'has-unread': announcementUnread }" aria-label="公告" @click="$emit('announcement')"><svg class="ui-svg ui-bell" viewBox="0 0 448 512" aria-hidden="true"><path d="M224 0c-17.7 0-32 14.3-32 32V51.2C119 66 64 130.6 64 208v18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416H416c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8V208c0-77.4-55-142-128-156.8V32c0-17.7-14.3-32-32-32zm45.3 493.3c12-12 18.7-28.3 18.7-45.3H224 160c0 17 6.7 33.3 18.7 45.3s28.3 18.7 45.3 18.7s33.3-6.7 45.3-18.7z"/></svg><span v-if="announcementUnread" class="nav-badge show" aria-hidden="true"></span></button>
      <button class="nav-btn menu-btn" :class="{ active: ui.sidebarOpen }" aria-label="菜单" :aria-expanded="ui.sidebarOpen" @click="ui.sidebarOpen = !ui.sidebarOpen"><svg class="ui-svg ui-menu" viewBox="0 0 448 512" aria-hidden="true"><path d="M0 96C0 78.3 14.3 64 32 64H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32H416c17.7 0 32 14.3 32 32z"/></svg></button>
    </div>
  </div>
</header>
</template>
<style scoped>
.navbar{position:fixed;top:0;left:0;width:100%;height:50px;background:rgba(255,255,255,.75);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid rgba(0,0,0,.05);box-shadow:0 1px 6px rgba(0,0,0,.03);z-index:999;transition:background .3s ease,border-color .3s ease}
:global(.dark) .navbar{background:rgba(18,18,18,.75);border-bottom-color:rgba(255,255,255,.05);box-shadow:0 1px 6px rgba(0,0,0,.3)}
@supports not (backdrop-filter:blur(10px)){.navbar{background:var(--bg-1)}}
.nav-container{display:flex;justify-content:space-between;align-items:center;height:100%;max-width:1000px;margin:0 auto;padding:0 12px;box-sizing:border-box}
@media(min-width:576px){.nav-container{padding:0 16px}}
@media(min-width:768px){.nav-container{padding:0 20px}}
@media(min-width:992px){.nav-container{padding:0 24px}}
@media(min-width:1200px){.nav-container{padding:0 28px}}
.nav-brand{display:flex;align-items:center;gap:8px;text-decoration:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.logo{width:30px;height:30px;background:#fff;border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--text-1);font-size:14px;transition:transform .2s ease;border:1px solid var(--border);box-shadow:0 1px 3px rgba(0,0,0,.1);overflow:hidden;padding:2px;box-sizing:border-box}
.nav-brand:hover .logo{transform:scale(1.05)}
.logo img{width:100%;height:100%;object-fit:contain;display:block;border-radius:4px}
.logo-fallback{width:20px;height:20px;fill:var(--primary);display:block}
.brand-text-container{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:2px;line-height:1}
.brand-text{margin:0;font-weight:800;font-size:15px;color:var(--text-1);white-space:nowrap;line-height:1.1;letter-spacing:1px;transition:all .3s ease}
.brand-subtitle{font-size:10px;color:var(--text-2);font-weight:500;letter-spacing:1.5px;white-space:nowrap;opacity:.7;line-height:1.1;transition:all .3s ease}
.nav-brand:hover .brand-text{color:var(--primary);text-shadow:0 0 10px rgba(67,97,238,.4)}
.nav-brand:hover .brand-subtitle{opacity:1;color:var(--primary)}
@supports (-webkit-background-clip:text){
.brand-text{background:linear-gradient(110deg,var(--text-1) 30%,var(--primary) 50%,var(--text-1) 70%);background-size:200% 100%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:brand-shimmer 8s infinite linear}
:global(.dark) .brand-text{background:linear-gradient(110deg,#ffffff 30%,#7bc8ff 50%,#ffffff 70%);background-size:200% 100%;-webkit-background-clip:text;-webkit-text-fill-color:transparent}
}
@keyframes brand-shimmer{0%{background-position:100% 50%}100%{background-position:-100% 50%}}
@media(min-width:1200px){.brand-text{font-size:16px}.brand-subtitle{font-size:11px}}
.nav-actions{display:flex;gap:12px;position:relative}
.nav-btn{width:30px;height:30px;border:none;background:var(--bg-2);border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s ease;color:var(--text-1);position:relative;padding:0}
.nav-btn:hover{background:var(--primary);color:#fff;transform:translateY(-1px)}
.nav-btn:active{transform:scale(.92);transition:transform .08s}
.nav-btn.active{background:rgba(74,144,226,.2);color:var(--primary);transform:scale(1.05)}
.music-btn.active{animation:nav-pulse 2s infinite}
@keyframes nav-pulse{0%{box-shadow:0 0 0 0 rgba(74,144,226,.7)}70%{box-shadow:0 0 0 10px rgba(74,144,226,0)}100%{box-shadow:0 0 0 0 rgba(74,144,226,0)}}
.announcement-btn.has-unread{animation:nav-gentle-pulse 3s infinite}
@keyframes nav-gentle-pulse{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.4)}50%{box-shadow:0 0 0 6px rgba(239,68,68,0)}}
.nav-badge{position:absolute;top:-1px;right:-1px;background:#ef4444;border:none;border-radius:50%;width:9px;height:9px;box-sizing:border-box;animation:nav-bounce 2s infinite;transform:scale(0);transition:transform .3s ease;z-index:10}
.nav-badge.show{transform:scale(1)}
@keyframes nav-bounce{0%,20%,50%,80%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-3px) scale(1.1)}60%{transform:translateY(-2px) scale(1.05)}}
.ui-svg{width:17px;height:17px;fill:currentColor;stroke:none;vertical-align:-4px;flex:none}
</style>
