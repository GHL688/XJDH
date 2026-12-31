<template>
<div v-if="ui.themeScene" class="dn-scene" :class="ui.themeScene" aria-hidden="true">
  <div class="dn-sky dn-sky-day"></div>
  <div class="dn-sky dn-sky-night"></div>
  <div class="dn-stars"><i v-for="(s, i) in stars" :key="i" :style="s"></i></div>
  <div class="dn-shoot"></div>
  <div class="dn-cloud dn-c1"></div>
  <div class="dn-cloud dn-c2"></div>
  <svg class="dn-mountains" viewBox="0 0 430 28" preserveAspectRatio="none">
    <path d="M0 28 L70 10 L130 22 L205 6 L280 20 L350 9 L430 24 L430 28 Z" fill="#5a6fa8"/>
  </svg>
  <div class="dn-sea dn-sea-day"></div>
  <div class="dn-sea dn-sea-night"></div>
  <div class="dn-reflect dn-reflect-sun"></div>
  <div class="dn-reflect dn-reflect-moon"></div>
  <div class="dn-ripples"></div>
  <div class="dn-horizon"></div>
  <div class="dn-orb dn-sun"></div>
  <div class="dn-orb dn-moon"></div>
  <svg class="dn-boat" width="26" height="18" viewBox="0 0 26 18">
    <path d="M13 1 L13 12 L21 12 Z" fill="#3c4a75"/><path d="M11 4 L11 12 L5 12 Z" fill="#54679c"/>
    <path d="M2 13 L24 13 L20 17 L6 17 Z" fill="#2c3757"/>
  </svg>
</div>
</template>
<script setup lang="ts">
import { useUiStore } from '../stores/ui'
const ui = useUiStore()
// 星星位置固定生成一次，场景只在切换动画期间存在，播完 DOM 移除
const stars = Array.from({ length: 70 }, () => {
  const sz = (Math.random() * 2 + 1).toFixed(1)
  return `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 92).toFixed(1)}%;width:${sz}px;height:${sz}px;animation-delay:${(Math.random() * 1.8).toFixed(2)}s`
})
</script>
<style scoped>
.dn-scene{position:fixed;inset:0;z-index:9999;pointer-events:none;opacity:0;overflow:hidden;animation:dnSceneFade 1.6s ease both}
.dn-sky{position:absolute;inset:0 0 46% 0}
.dn-sky-day{background:linear-gradient(180deg,#7db9ec 0%,#a8d4f5 45%,#dcefff 78%,#fdf3d8 100%)}
.dn-sky-night{background:linear-gradient(180deg,#16235c 0%,#27408f 42%,#4a5fae 72%,#8d7fc0 100%);opacity:0}
.dn-sea{position:absolute;left:0;right:0;top:54%;bottom:0}
.dn-sea-day{background:linear-gradient(180deg,#bfe0f7 0%,#8fc3ec 30%,#6ea8dd 100%)}
.dn-sea-night{background:linear-gradient(180deg,#7d76b8 0%,#42549c 28%,#24356e 100%);opacity:0}
.dn-horizon{position:absolute;left:0;right:0;top:54%;height:2px;background:rgba(255,255,255,.75);box-shadow:0 0 18px 4px rgba(255,255,255,.55)}
.dn-mountains{position:absolute;left:0;right:0;top:calc(54% - 26px);height:28px;opacity:.5;width:100%}
.dn-orb{position:absolute;left:50%;top:54%;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%}
.dn-sun{background:radial-gradient(circle,#fffbe8 0%,#ffedb0 55%,#ffd76e 100%);box-shadow:0 0 60px 26px rgba(255,224,130,.75),0 0 140px 70px rgba(255,214,110,.4);opacity:0}
.dn-moon{background:transparent;box-shadow:22px 6px 0 0 #fdfdff;transform:rotate(-24deg);filter:drop-shadow(0 0 22px rgba(220,228,255,.95));opacity:0;width:64px;height:64px;margin:-32px 0 0 -32px}
.dn-reflect{position:absolute;left:50%;top:54%;width:56px;height:150px;margin-left:-28px;border-radius:50%;filter:blur(7px);opacity:0}
.dn-reflect-sun{background:radial-gradient(ellipse at 50% 0%,rgba(255,240,190,.95),rgba(255,220,140,.35) 55%,transparent 75%)}
.dn-reflect-moon{background:radial-gradient(ellipse at 50% 0%,rgba(235,240,255,.9),rgba(190,205,255,.3) 55%,transparent 75%)}
.dn-ripples{position:absolute;left:0;right:0;top:54%;bottom:0;opacity:.5;background:repeating-linear-gradient(180deg,transparent 0 14px,rgba(255,255,255,.16) 14px 15px,transparent 15px 30px);animation:dnRipple 2.6s linear infinite}
.dn-stars{position:absolute;inset:0 0 46% 0;opacity:0}
.dn-stars i{position:absolute;background:#fff;border-radius:50%;animation:dnTwinkle 1.8s ease-in-out infinite alternate}
.dn-shoot{position:absolute;top:14%;right:16%;width:90px;height:2px;border-radius:2px;opacity:0;background:linear-gradient(90deg,transparent,#fff);transform:rotate(-24deg)}
.dn-cloud{position:absolute;background:rgba(255,255,255,.85);border-radius:999px;filter:blur(2px)}
.dn-cloud::before,.dn-cloud::after{content:"";position:absolute;background:inherit;border-radius:50%}
.dn-c1{width:120px;height:26px;top:16%;left:8%}
.dn-c1::before{width:52px;height:52px;top:-26px;left:16px}
.dn-c1::after{width:38px;height:38px;top:-18px;right:14px}
.dn-c2{width:92px;height:20px;top:30%;right:6%;opacity:.75}
.dn-c2::before{width:40px;height:40px;top:-20px;left:12px}
.dn-c2::after{width:30px;height:30px;top:-14px;right:10px}
.dn-boat{position:absolute;left:50%;top:calc(54% - 15px);margin-left:-13px;opacity:.8}
.dn-scene.to-night .dn-sky-night,.dn-scene.to-night .dn-sea-night{animation:dnFadeIn 1.1s ease .1s both}
.dn-scene.to-night .dn-moon{animation:dnMoonRise 1.35s cubic-bezier(.22,.8,.36,1) .05s both}
.dn-scene.to-night .dn-reflect-moon{animation:dnReflectIn 1.2s ease .35s both}
.dn-scene.to-night .dn-stars{animation:dnFadeIn 1s ease .3s both}
.dn-scene.to-night .dn-shoot{animation:dnShoot .9s ease .55s both}
.dn-scene.to-night .dn-cloud{animation:dnCloudNight 1.2s ease both}
.dn-scene.to-day .dn-sky-night,.dn-scene.to-day .dn-sea-night{animation:dnFadeOut 1.1s ease .1s both}
.dn-scene.to-day .dn-sun{animation:dnSunRise 1.35s cubic-bezier(.22,.8,.36,1) .05s both}
.dn-scene.to-day .dn-reflect-sun{animation:dnReflectIn 1.2s ease .35s both}
.dn-scene.to-day .dn-stars{animation:dnFadeOut .7s ease both}
.dn-scene.to-day .dn-cloud{animation:dnCloudDay 1.2s ease both}
@keyframes dnSceneFade{0%{opacity:0}14%{opacity:1}78%{opacity:1}100%{opacity:0}}
@keyframes dnFadeIn{from{opacity:0}to{opacity:1}}
@keyframes dnFadeOut{from{opacity:1}to{opacity:0}}
@keyframes dnRipple{from{background-position:0 0}to{background-position:0 30px}}
@keyframes dnTwinkle{from{opacity:.35}to{opacity:1}}
@keyframes dnMoonRise{0%{opacity:0;transform:translate(-130px,26px) rotate(-24deg) scale(.85)}30%{opacity:1}100%{opacity:1;transform:translate(-86px,-118px) rotate(-24deg) scale(1)}}
@keyframes dnSunRise{0%{opacity:0;transform:translate(0,44px) scale(.85)}30%{opacity:1}100%{opacity:1;transform:translate(0,-128px) scale(1)}}
@keyframes dnReflectIn{0%{opacity:0;transform:scaleY(.4)}100%{opacity:.95;transform:scaleY(1)}}
@keyframes dnShoot{0%{opacity:0;transform:rotate(-24deg) translateX(60px)}35%{opacity:1}100%{opacity:0;transform:rotate(-24deg) translateX(-150px)}}
@keyframes dnCloudNight{to{background:rgba(190,198,235,.4);transform:translateX(26px)}}
@keyframes dnCloudDay{from{background:rgba(190,198,235,.4)}to{background:rgba(255,255,255,.85);transform:translateX(-18px)}}
@media (prefers-reduced-motion:reduce){.dn-scene{display:none}}
</style>
