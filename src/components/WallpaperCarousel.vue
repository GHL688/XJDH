<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
// 旧站 wallpaper.js 复刻：7 天必应壁纸轮播、5 秒自动播放、克隆首尾无缝循环、
// 箭头/圆点/触摸滑动、悬停暂停、点击看大图（lightbox）、暗色遮罩
interface Slide { url: string; title: string }
const slides = ref<Slide[]>([])
const index = ref(1) // 克隆轨道中的位置（1..n 为真实图）
const animate = ref(false)
const lightbox = ref(false)
let timer: any = null
let transitionLock = false
let downX = 0, downY = 0, touchX = 0, touchY = 0, lbTouchX = 0

const track = computed<Slide[]>(() => slides.value.length <= 1 ? slides.value
  : [slides.value[slides.value.length - 1], ...slides.value, slides.value[0]])
const realIndex = computed(() => slides.value.length <= 1 ? 0
  : index.value === 0 ? slides.value.length - 1
  : index.value === track.value.length - 1 ? 0 : index.value - 1)
const title = computed(() => track.value[index.value]?.title || slides.value[0]?.title || '')

function sanitize(url: string) {
  if (!url) return ''
  if (url.startsWith('//')) return 'https:' + url
  if (url.startsWith('/')) return 'https://cn.bing.com' + url
  return url
}
async function fetchDay(i: number): Promise<Slide | null> {
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 5000)
    const r = await fetch(`https://bing.biturl.top/?resolution=1920&format=json&index=${i}`, { signal: ctrl.signal })
    clearTimeout(t)
    if (!r.ok) return null
    const d = await r.json()
    if (!d?.url) return null
    let title = (d.copyright || '').replace(/^必应壁纸\s*·\s*/i, '').trim()
    if (!title) title = i === 0 ? '今日壁纸' : `${i}天前壁纸`
    return { url: sanitize(d.url), title }
  } catch { return null }
}
function preload(url: string) { if (url) { const img = new Image(); img.src = url } }
function preloadNearby() {
  const n = slides.value.length; if (n <= 1) return
  for (let i = 1; i <= 3; i++) {
    preload(slides.value[(realIndex.value + i) % n].url)
    preload(slides.value[(realIndex.value - i + n) % n].url)
  }
}
function goTo(i: number, anim = true) {
  if (slides.value.length <= 1 || transitionLock) return
  if (i < 0 || i >= track.value.length) return
  transitionLock = true
  animate.value = anim
  index.value = i
  preloadNearby()
  setTimeout(() => {
    transitionLock = false
    if (i === 0) { animate.value = false; index.value = slides.value.length }
    else if (i === track.value.length - 1) { animate.value = false; index.value = 1 }
  }, anim ? 500 : 0)
}
const next = () => goTo((index.value + 1) % track.value.length)
const prev = () => goTo((index.value - 1 + track.value.length) % track.value.length)
function startAutoplay() { if (slides.value.length <= 1) return; stopAutoplay(); timer = setInterval(next, 5000) }
function stopAutoplay() { if (timer) { clearInterval(timer); timer = null } }
function resetAutoplay() { stopAutoplay(); startAutoplay() }
function onArrow(dir: 1 | -1) { dir > 0 ? next() : prev(); resetAutoplay() }
function onDot(i: number) { goTo(i + 1); resetAutoplay() }
function onTouchStart(e: TouchEvent) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; stopAutoplay() }
function onTouchEnd(e: TouchEvent) {
  const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) dx > 0 ? prev() : next()
  startAutoplay()
}
function onContainerClick(e: MouseEvent) {
  if ((e.target as HTMLElement).closest('.carousel-arrow, .carousel-dot, .wallpaper-title')) return
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return
  if (!slides.value.length) return
  stopAutoplay(); lightbox.value = true; document.body.style.overflow = 'hidden'
}
function closeLightbox() {
  lightbox.value = false; document.body.style.overflow = ''
  if (slides.value.length > 1) startAutoplay()
}
function onKey(e: KeyboardEvent) {
  if (!lightbox.value) return
  if (e.key === 'Escape') closeLightbox()
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}
onMounted(async () => {
  document.addEventListener('keydown', onKey)
  const results = await Promise.allSettled([0, 1, 2, 3, 4, 5, 6].map(fetchDay))
  const images = results.flatMap(r => r.status === 'fulfilled' && r.value ? [r.value] : [])
  slides.value = images.length ? images : [{ url: '', title: '星聚导航' }]
  index.value = slides.value.length <= 1 ? 0 : 1
  if (slides.value.length > 1) { preloadNearby(); startAutoplay() }
})
onUnmounted(() => { stopAutoplay(); document.removeEventListener('keydown', onKey); document.body.style.overflow = '' })
</script>
<template>
<section class="wallpaper-section"><div class="container">
  <div class="wallpaper-container" id="wallpaperCarousel"
    @pointerdown="downX = $event.clientX; downY = $event.clientY" @click="onContainerClick"
    @mouseenter="stopAutoplay" @mouseleave="lightbox || startAutoplay()">
    <div class="carousel-track" id="carouselTrack"
      :style="{ transform: `translateX(-${index * 100}%)`, transition: animate ? 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1.2)' : 'none' }"
      @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
      <div v-for="(s, i) in track" :key="i" class="carousel-slide"
        :style="s.url ? { backgroundImage: `url('${s.url}')` } : {}"></div>
    </div>
    <template v-if="slides.length > 1">
      <button class="carousel-arrow carousel-arrow-left" aria-label="上一张" @click.stop="onArrow(-1)"><i class="fas fa-chevron-left"></i></button>
      <button class="carousel-arrow carousel-arrow-right" aria-label="下一张" @click.stop="onArrow(1)"><i class="fas fa-chevron-right"></i></button>
    </template>
    <div class="wallpaper-info" id="wallpaperInfo">
      <div class="wallpaper-title" id="wallpaperTitle">{{ title }}</div>
      <div v-if="slides.length > 1" class="carousel-dots" id="carouselDots">
        <span v-for="(_, i) in slides" :key="i" class="carousel-dot" :class="{ active: i === realIndex }" @click.stop="onDot(i)"></span>
      </div>
    </div>
  </div>
</div></section>
<div v-if="lightbox" class="wallpaper-lightbox open" @click.self="closeLightbox"
  @touchstart.passive="lbTouchX = $event.touches[0].clientX"
  @touchend.passive="Math.abs($event.changedTouches[0].clientX - lbTouchX) > 50 && ($event.changedTouches[0].clientX > lbTouchX ? prev() : next())">
  <img :src="slides[realIndex]?.url" alt="壁纸大图">
  <button class="lb-btn lb-close" aria-label="关闭" @click="closeLightbox"><i class="fas fa-times"></i></button>
  <template v-if="slides.length > 1">
    <button class="lb-btn lb-prev" aria-label="上一张" @click="prev"><i class="fas fa-chevron-left"></i></button>
    <button class="lb-btn lb-next" aria-label="下一张" @click="next"><i class="fas fa-chevron-right"></i></button>
  </template>
  <div class="lb-title">{{ slides[realIndex]?.title }}</div>
</div>
</template>
<style scoped>
.container{width:100%;max-width:1000px;margin:0 auto;padding:0 12px;box-sizing:border-box}
@media(min-width:576px){.container{padding:0 16px}}
@media(min-width:768px){.container{padding:0 20px}}
@media(min-width:992px){.container{padding:0 24px}}
@media(min-width:1200px){.container{padding:0 28px}}
.wallpaper-section{width:100%;margin-bottom:12px}
.wallpaper-container{position:relative;width:100%;height:33vh;min-height:180px;border-radius:var(--radius);overflow:hidden;background:var(--bg-2)}
.wallpaper-container::after{content:'';position:absolute;inset:0;background:rgba(0,0,0,0);pointer-events:none;transition:background .3s ease;z-index:5}
:global(.dark) .wallpaper-container::after{background:rgba(0,0,0,.4)}
.carousel-track{display:flex;width:100%;height:100%}
.carousel-slide{flex:0 0 100%;height:100%;background-size:cover;background-position:center}
.carousel-arrow{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.25);border:none;color:#fff;font-size:1rem;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:10}
.carousel-arrow-left{left:8px}.carousel-arrow-right{right:8px}
.wallpaper-info{position:absolute;bottom:12px;left:0;width:100%;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-end;z-index:10;pointer-events:none}
.wallpaper-title{font-size:13px;font-weight:600;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8);margin-top:10px;pointer-events:auto;text-align:center;width:calc(100% - 24px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.carousel-dots{display:flex;gap:6px;pointer-events:auto}
.carousel-dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.5);cursor:pointer;transition:transform .3s ease,background .3s ease}
.carousel-dot.active{background:#fff;transform:scale(1.3)}
@media(max-width:768px){.wallpaper-container{height:30vh;min-height:160px}}
.wallpaper-lightbox{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:opacity .25s ease,visibility .25s}
.wallpaper-lightbox.open{opacity:1;visibility:visible}
.wallpaper-lightbox img{max-width:100vw;max-height:100vh;object-fit:contain;touch-action:pinch-zoom;user-select:none;-webkit-user-drag:none}
.lb-btn{position:absolute;width:42px;height:42px;border-radius:50%;border:none;background:rgba(255,255,255,.18);color:#fff;font-size:17px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2}
.lb-close{top:max(14px,min(env(safe-area-inset-top),24px));right:14px}
.lb-prev{left:10px;top:50%;transform:translateY(-50%)}
.lb-next{right:10px;top:50%;transform:translateY(-50%)}
.lb-title{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:0;width:100%;text-align:center;color:rgba(255,255,255,.85);font-size:13px;padding:0 16px;box-sizing:border-box;pointer-events:none}
@media(prefers-reduced-motion:reduce){.wallpaper-lightbox{transition:none}}
</style>
