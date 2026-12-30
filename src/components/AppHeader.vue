<script setup lang="ts">
import { ref } from 'vue'
import { useUiStore } from '../stores/ui'
const ui = useUiStore()
const logoOk = ref(true)
defineProps<{ active?: string; announcementUnread?: boolean }>()
defineEmits<{ search: []; music: []; announcement: [] }>()
</script>
<template>
<header class="navbar">
  <div class="nav-container">
    <div class="nav-brand">
      <div class="logo"><img v-if="logoOk" src="/assets/logo-192.png" alt="星聚导航Logo" width="32" height="32" @error="logoOk = false"><svg v-else class="logo-fallback" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c3 2.2 4.8 5.6 4.8 9.5l2.7 3.5-3.8-.7c-.6 1.3-1.4 2.5-2.4 3.5H10.7c-1-1-1.8-2.2-2.4-3.5l-3.8.7 2.7-3.5C7.2 7.6 9 4.2 12 2zm0 5.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM9.5 19.5c.8 1 1.6 1.8 2.5 2.5.9-.7 1.7-1.5 2.5-2.5h-5z"/></svg></div>
      <div class="brand-text-container"><h1 class="brand-text">星聚导航</h1><span class="brand-subtitle">聚散落星光，抵达每一站</span></div>
    </div>
    <div class="nav-actions">
      <button class="nav-btn search-btn" :class="{ active: active === 'search' }" aria-label="搜索" @click="$emit('search')"><svg class="ui-svg ui-search" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></button>
      <button class="nav-btn music-btn" :class="{ active: active === 'music' }" aria-label="音乐播放器" @click="$emit('music')"><svg class="ui-svg ui-music" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg></button>
      <button class="nav-btn announcement-btn" :class="{ active: active === 'announcement', 'has-unread': announcementUnread }" aria-label="公告" @click="$emit('announcement')"><svg class="ui-svg ui-bell" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/></svg><span v-if="announcementUnread" class="nav-badge show">1</span></button>
      <button class="nav-btn menu-btn" :class="{ active: ui.sidebarOpen }" aria-label="菜单" :aria-expanded="ui.sidebarOpen" @click="ui.sidebarOpen = !ui.sidebarOpen"><svg class="ui-svg ui-menu" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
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
.nav-brand{display:flex;align-items:center;gap:8px;text-decoration:none;color:inherit}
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
.nav-badge{position:absolute;top:-4px;right:-4px;background:#ef4444;color:#fff;border-radius:50%;width:14px;height:14px;font-size:9px;display:flex;align-items:center;justify-content:center;animation:nav-bounce 2s infinite;transform:scale(0);transition:transform .3s ease;z-index:10;box-shadow:0 2px 4px rgba(0,0,0,.2);font-weight:700}
.nav-badge.show{transform:scale(1)}
@keyframes nav-bounce{0%,20%,50%,80%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-3px) scale(1.1)}60%{transform:translateY(-2px) scale(1.05)}}
.ui-svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:-4px;flex:none}
</style>
