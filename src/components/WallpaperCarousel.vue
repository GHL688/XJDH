<script setup lang="ts">
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
// 旧站 wallpaper.js 复刻：7 天必应壁纸轮播、5 秒自动播放、克隆首尾无缝循环、
// 箭头/圆点/触摸滑动、悬停暂停、点击看大图（lightbox）、暗色遮罩
interface Slide { url: string; bigUrl: string; title: string }
const slides = ref<Slide[]>([])
const index = ref(1) // 克隆轨道中的位置（1..n 为真实图）
const animate = ref(false)
const lightbox = ref(false)
const lbActive = ref(false) // 背景/按钮淡入（与原位放大同步）
const lbSrc = ref('')
const containerEl = ref<HTMLElement | null>(null)
const frameEl = ref<HTMLElement | null>(null)
const frameStyle = ref<Record<string, string>>({})
let lbClosing = false
let inView = true, hovering = false
let io: IntersectionObserver | null = null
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
    const bigUrl = sanitize(d.url)
    // 手机轮播用800小图（约70KB，原1920约336KB），大图查看仍用1920原图
    const url = innerWidth <= 768 ? bigUrl.replace('_1920x1080', '_800x480') : bigUrl
    return { url, bigUrl, title }
  } catch { return null }
}
const naturalSize = new Map<string, number>() // url -> 宽高比
function preload(url: string) {
  if (!url) return
  const img = new Image()
  img.onload = () => { if (img.naturalHeight) naturalSize.set(url, img.naturalWidth / img.naturalHeight) }
  img.src = url
}
function preloadNearby() {
  const n = slides.value.length; if (n <= 1) return
  preload(slides.value[(realIndex.value + 1) % n].url) // 只预加载下一张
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
function syncLbSrc() {
  const cur = slides.value[realIndex.value]; if (!cur) return
  lbSrc.value = cur.url
  if (cur.bigUrl && cur.bigUrl !== cur.url) {
    const img = new Image()
    img.onload = () => { if (lightbox.value && slides.value[realIndex.value] === cur) lbSrc.value = cur.bigUrl }
    img.src = cur.bigUrl
  }
}
const next = () => { goTo((index.value + 1) % track.value.length); if (lightbox.value) { syncLbSrc(); nextTick(onResize) } }
const prev = () => { goTo((index.value - 1 + track.value.length) % track.value.length); if (lightbox.value) { syncLbSrc(); nextTick(onResize) } }
function canAutoplay() { return slides.value.length > 1 && inView && !hovering && !lightbox.value && !document.hidden }
function startAutoplay() { stopAutoplay(); if (!canAutoplay()) return; timer = setInterval(next, 5000) }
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
// 原位放大：大图框从轮播容器原位平滑展开到全屏 contain 尺寸，关闭缩回原位。
// 框内图片 object-fit:cover，框的宽高比从轮播比例渐变到图片比例，裁切逐步展开、无拉伸变形，
// 起点与轮播画面完全重合，终点即完整大图（与卡片 FLIP 同款节奏）。
type Rect = { left: number; top: number; width: number; height: number }
const rectStyle = (r: Rect, radius: string) => ({
  left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: radius,
})
function targetRect(): Rect {
  const url = slides.value[realIndex.value]?.url || ''
  const aspect = naturalSize.get(url) || 16 / 9
  const vw = innerWidth, vh = innerHeight
  let w = vw, h = vw / aspect
  if (h > vh) { h = vh; w = vh * aspect }
  return { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h }
}
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function animateFrame(from: Rect, fromR: string, to: Rect, toR: string, duration: number, easing: string, done?: () => void) {
  const el = frameEl.value
  frameStyle.value = rectStyle(to, toR)
  if (!el || reducedMotion() || !el.animate) { done?.(); return }
  const anim = el.animate([rectStyle(from, fromR), rectStyle(to, toR)], { duration, easing, fill: 'backwards' })
  let finished = false
  const finish = () => { if (!finished) { finished = true; done?.() } }
  anim.onfinish = finish
  setTimeout(finish, duration + 120) // 兜底，防 onfinish 不触发卡死
}
function onContainerClick(e: MouseEvent) {
  if ((e.target as HTMLElement).closest('.carousel-arrow, .carousel-dot, .wallpaper-title')) return
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return
  if (!slides.value.length || lightbox.value) return
  stopAutoplay()
  const c = containerEl.value?.getBoundingClientRect()
  const origin: Rect = c ? { left: c.left, top: c.top, width: c.width, height: c.height } : targetRect()
  const radius = containerEl.value ? getComputedStyle(containerEl.value).borderRadius : '12px'
  frameStyle.value = rectStyle(origin, radius)
  lbClosing = false
  syncLbSrc()
  lightbox.value = true
  document.body.style.overflow = 'hidden'
  nextTick(() => requestAnimationFrame(() => {
    lbActive.value = true
    animateFrame(origin, radius, targetRect(), '0px', 460, 'cubic-bezier(0.22,1.15,0.36,1)')
  }))
}
function closeLightbox() {
  if (!lightbox.value || lbClosing) return
  lbClosing = true
  lbActive.value = false
  const from = targetRect()
  const c = containerEl.value?.getBoundingClientRect()
  const origin: Rect = c ? { left: c.left, top: c.top, width: c.width, height: c.height } : from
  const radius = containerEl.value ? getComputedStyle(containerEl.value).borderRadius : '12px'
  animateFrame(from, '0px', origin, radius, 340, 'cubic-bezier(0.55,0,0.55,0.2)', () => {
    lightbox.value = false; lbClosing = false; document.body.style.overflow = ''
    if (slides.value.length > 1) startAutoplay()
  })
}
function onResize() { if (lightbox.value && !lbClosing) frameStyle.value = rectStyle(targetRect(), '0px') }
function onKey(e: KeyboardEvent) {
  if (!lightbox.value) return
  if (e.key === 'Escape') closeLightbox()
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === 'ArrowRight') next()
}
function onVisibility() { document.hidden ? stopAutoplay() : startAutoplay() }
onMounted(async () => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onVisibility)
  if (containerEl.value && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(es => { inView = es[0].isIntersecting; inView ? startAutoplay() : stopAutoplay() }, { threshold: 0.1 })
    io.observe(containerEl.value)
  }
  addEventListener('resize', onResize)
  const results = await Promise.allSettled([0, 1, 2, 3, 4, 5, 6].map(fetchDay))
  const images = results.flatMap(r => r.status === 'fulfilled' && r.value ? [r.value] : [])
  slides.value = images.length ? images : [{ url: '', bigUrl: '', title: '星聚导航' }]
  index.value = slides.value.length <= 1 ? 0 : 1
  if (slides.value.length > 1) { preloadNearby(); startAutoplay() }
})
onUnmounted(() => { stopAutoplay(); io?.disconnect(); document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVisibility); removeEventListener('resize', onResize); document.body.style.overflow = '' })
</script>
<template>
<section class="wallpaper-section"><div class="container">
  <div ref="containerEl" class="wallpaper-container" id="wallpaperCarousel"
    @pointerdown="downX = $event.clientX; downY = $event.clientY" @click="onContainerClick"
    @mouseenter="hovering = true; stopAutoplay()" @mouseleave="hovering = false; startAutoplay()">
    <div class="carousel-track" id="carouselTrack"
      :style="{ transform: `translateX(-${index * 100}%)`, transition: animate ? 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1.2)' : 'none' }"
      @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
      <div v-for="(s, i) in track" :key="i" class="carousel-slide"
        :style="s.url && Math.abs(i - index) <= 1 ? { backgroundImage: `url('${s.url}')` } : {}"></div>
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
<div v-if="lightbox" class="wallpaper-lightbox" :class="{ open: lbActive }" @click.self="closeLightbox"
  @touchstart.passive="lbTouchX = $event.touches[0].clientX"
  @touchend.passive="Math.abs($event.changedTouches[0].clientX - lbTouchX) > 50 && ($event.changedTouches[0].clientX > lbTouchX ? prev() : next())">
  <div ref="frameEl" class="lb-frame" :style="frameStyle"><img :src="lbSrc || slides[realIndex]?.url" alt="壁纸大图" decoding="async"></div>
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
:global(.dark .wallpaper-container::after){background:rgba(0,0,0,.4)}
.carousel-track{display:flex;width:100%;height:100%}
.carousel-slide{flex:0 0 100%;height:100%;background-size:cover;background-position:center}
.carousel-arrow{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.25);border:none;color:#fff;font-size:1rem;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:10}
.carousel-arrow-left{left:8px}.carousel-arrow-right{right:8px}
.wallpaper-info{position:absolute;bottom:12px;left:0;width:100%;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-end;z-index:10;pointer-events:none}
.wallpaper-title{font-size:13px;font-weight:600;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8);margin-top:10px;pointer-events:auto;text-align:center;width:calc(100% - 24px);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.35}
.carousel-dot::after{content:'';position:absolute;inset:-9px -3px}
.carousel-dots{display:flex;gap:6px;pointer-events:auto}
.carousel-arrow::after{content:'';position:absolute;inset:-6px;border-radius:50%}
.carousel-dot{position:relative;width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.5);cursor:pointer;transition:transform .3s ease,background .3s ease}
.carousel-dot.active{background:#fff;transform:scale(1.3)}
@media(max-width:768px){.wallpaper-container{height:30vh;min-height:160px}}
.wallpaper-lightbox{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0);transition:background .35s ease}
.wallpaper-lightbox.open{background:rgba(0,0,0,.92)}
.lb-frame{position:fixed;overflow:hidden;touch-action:pinch-zoom;will-change:left,top,width,height}
.lb-frame img{width:100%;height:100%;object-fit:cover;display:block;user-select:none;-webkit-user-drag:none}
.wallpaper-lightbox .lb-btn,.wallpaper-lightbox .lb-title{opacity:0;transition:opacity .3s ease .12s}
.wallpaper-lightbox.open .lb-btn,.wallpaper-lightbox.open .lb-title{opacity:1}
.lb-btn{position:absolute;width:42px;height:42px;border-radius:50%;border:none;background:rgba(255,255,255,.18);color:#fff;font-size:17px;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:2}
.lb-close{top:max(14px,min(env(safe-area-inset-top),24px));right:14px}
.lb-prev{left:10px;top:50%;transform:translateY(-50%)}
.lb-next{right:10px;top:50%;transform:translateY(-50%)}
.lb-title{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:0;width:100%;text-align:center;color:rgba(255,255,255,.85);font-size:13px;padding:0 16px;box-sizing:border-box;pointer-events:none}
@media(prefers-reduced-motion:reduce){.wallpaper-lightbox,.wallpaper-lightbox .lb-btn,.wallpaper-lightbox .lb-title{transition:none}}
</style>
