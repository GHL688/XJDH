<script setup lang="ts">
import { ref, computed } from 'vue'
import { apiBase, formatViews, type Site } from '../api/client'
// 旧站卡片：方形图标铺满 + 右上角访问量角标 + 底部标题条；点击由父级开详情弹窗
const props = defineProps<{ site: Site; eager?: boolean; justViewed?: boolean }>()
defineEmits<{ click: [MouseEvent] }>()
const imgOk = ref(true)
const invalid = computed(() => props.site.valid === false || props.site.is_valid === 0)
const domain = computed(() => { try { return new URL(props.site.url).hostname } catch { return '' } })
const imgSrc = computed(() => {
  const icon = props.site.icon || ''
  if (icon.startsWith('http')) return icon
  if (domain.value) {
    try {
      const raw = localStorage.getItem('nav_icon_cache')
      if (raw) { const d = JSON.parse(raw); if (d.timestamp && Date.now() - d.timestamp < 7 * 864e5 && d.map?.[domain.value]) return d.map[domain.value] }
    } catch {}
    return `${apiBase()}/icon?domain=${encodeURIComponent(domain.value)}`
  }
  return ''
})
function onLoad(e: Event) {
  const img = e.target as HTMLImageElement
  if (!domain.value || !img.src) return
  try {
    let map: Record<string, string> = {}
    const raw = localStorage.getItem('nav_icon_cache')
    if (raw) { const d = JSON.parse(raw); if (d.timestamp && Date.now() - d.timestamp < 7 * 864e5) map = d.map || {} }
    map[domain.value] = img.src
    const keys = Object.keys(map)
    if (keys.length > 200) keys.slice(0, keys.length - 200).forEach(k => delete map[k])
    localStorage.setItem('nav_icon_cache', JSON.stringify({ map, timestamp: Date.now() }))
  } catch {}
}
</script>
<template>
<a class="site-card" :class="{ invalid, 'just-viewed': justViewed }" :href="site.url" target="_blank" rel="noopener noreferrer" :title="site.title" :aria-label="site.title" @click="$emit('click', $event)">
  <span class="site-logo-wrap">
    <img v-if="imgSrc && imgOk" class="site-logo" :src="imgSrc" :alt="site.title" :loading="eager ? 'eager' : 'lazy'" @load="onLoad" @error="imgOk = false">
    <span v-else class="site-logo-fallback">{{ site.title.charAt(0) }}</span>
  </span>
  <span class="card-top-bar"><span class="view-count num" :class="{ 'high-views': (site.views || 0) >= 100 }">{{ formatViews(site.views || 0) }}</span></span>
  <span class="card-info"><strong class="site-title">{{ site.title }}</strong></span>
</a>
</template>
<style scoped>
@property --beam-angle { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.site-card{position:relative;display:flex;flex-direction:column;aspect-ratio:1/1;background:var(--bg-card);border:1px solid var(--border);border-radius:6px;overflow:hidden;text-decoration:none;color:inherit;transition:transform .35s cubic-bezier(.25,1,.5,1),box-shadow .35s cubic-bezier(.25,1,.5,1),border-color .35s;padding:0;min-width:0;will-change:transform,box-shadow}
.site-card:hover{border-color:transparent;transform:translateY(-6px) scale(1.02);box-shadow:0 4px 6px -1px rgba(0,0,0,.05),0 12px 20px -5px rgba(0,0,0,.1),0 0 15px rgba(255,122,0,.15)}
.site-card:active{transform:translateY(-2px) scale(.99);transition:transform .1s}
.site-card::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:2px;background:conic-gradient(from var(--beam-angle),transparent 0%,rgba(255,122,0,.25) 6%,#ff7a00 12%,#ffcc00 17%,transparent 25%,transparent 50%,rgba(56,189,248,.25) 56%,#38bdf8 62%,#5578f2 67%,transparent 75%);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:beam-spin 4.5s linear infinite;pointer-events:none;z-index:10;opacity:0;transition:opacity .3s}
.site-card:hover::before,.site-card:focus-visible::before,.site-card.just-viewed::before{opacity:1}
@keyframes beam-spin{100%{--beam-angle:360deg}}
:global(.dark .site-card:hover){box-shadow:0 4px 10px -2px rgba(0,0,0,.5),0 15px 25px -5px rgba(0,0,0,.6),0 0 18px rgba(255,122,0,.2)}
:global(.dark .site-card::before){background:conic-gradient(from var(--beam-angle),transparent 0%,rgba(204,92,0,.25) 6%,#cc5c00 12%,#ffaa00 17%,transparent 25%,transparent 50%,rgba(14,165,233,.25) 56%,#0ea5e9 62%,#4361ee 67%,transparent 75%)}
.site-logo-wrap{position:absolute;inset:0;background:var(--bg-2);display:flex;align-items:center;justify-content:center;overflow:hidden;padding:6% 6% calc(28px + 3%);box-sizing:border-box}
.site-logo{width:100%;height:100%;object-fit:contain;display:block;animation:logo-fade .35s ease both}
@keyframes logo-fade{from{opacity:0}to{opacity:1}}
.site-logo-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:20px;color:var(--primary);background:rgba(67,97,238,.08)}
.card-top-bar{position:absolute;top:4px;left:4px;right:4px;display:flex;justify-content:flex-end;align-items:center;z-index:3;pointer-events:none}
.view-count{pointer-events:auto;font-size:10px;color:#fff;background:rgba(0,0,0,.5);padding:1px 6px;border-radius:10px;font-variant-numeric:tabular-nums}
.view-count.high-views{background:rgba(255,77,79,.85)}
.card-info{position:absolute;bottom:0;left:0;right:0;height:28px;background:linear-gradient(to top,rgba(12,14,22,.72),rgba(12,14,22,.42));display:flex;align-items:center;justify-content:center;padding:0 10px;z-index:3;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.site-title{font-size:11px;letter-spacing:.02em;font-weight:500;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;flex:1}
.site-card.invalid{opacity:.75}
.site-card.invalid .site-logo-wrap{filter:grayscale(1);opacity:.55}
.site-card.invalid::after{content:'已失效';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:4;font-size:16px;font-weight:700;letter-spacing:2px;text-indent:2px;color:#ff2d2d;-webkit-text-stroke:1px #fff;paint-order:stroke fill;text-shadow:0 1px 4px rgba(255,255,255,.9),0 0 8px rgba(255,255,255,.7);pointer-events:none;white-space:nowrap}
@media(min-width:640px){.site-card.invalid::after{font-size:18px}}
@media(min-width:1024px){.site-card.invalid::after{font-size:20px}}
@media(min-width:1440px){.site-card.invalid::after{font-size:22px}}
.site-card.invalid .site-title{text-decoration:line-through;text-decoration-color:#ff4d4f;text-decoration-thickness:2px}
@media(hover:none) and (pointer:coarse){.site-card:active{transform:scale(.98)}}
@media(prefers-reduced-motion:reduce){.site-card,.site-card:hover,.site-card:active{transition:none;transform:none}.site-card::before{animation:none;background:#ff7a00}}
</style>
