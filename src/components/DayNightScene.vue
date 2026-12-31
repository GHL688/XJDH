<template>
<div v-if="ui.themeScene" class="dn-scene" :class="'dn-' + ui.themeScene" aria-hidden="true">
  <div class="dn-sky dn-sky-day"></div><div class="dn-sky dn-sky-dawn"></div><div class="dn-sky dn-sky-night"></div>
  <div class="dn-stars"><i v-for="(s,i) in stars" :key="i" :style="s"></i></div>
  <div class="dn-shoot"></div><div class="dn-shoot dn-s2"></div>
  <div class="dn-birds"><svg width="96" height="30" viewBox="0 0 96 30" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
    <g transform="translate(2,10) scale(1.15)"><path class="dn-wing-l" d="M0 6 Q6 0 12 6"/><path class="dn-wing-r" d="M12 6 Q18 0 24 6"/></g>
    <g transform="translate(38,2) scale(.9)"><path class="dn-wing-l" d="M0 6 Q6 0 12 6"/><path class="dn-wing-r" d="M12 6 Q18 0 24 6"/></g>
    <g transform="translate(66,15) scale(.7)"><path class="dn-wing-l" d="M0 6 Q6 0 12 6"/><path class="dn-wing-r" d="M12 6 Q18 0 24 6"/></g>
  </svg></div>
  <div class="dn-sun"></div><div class="dn-moon"></div>
  <!-- 三朵云不同轮廓：远云长扁 / 中云高积云 / 近云宽波浪底 -->
  <div class="dn-cloud dn-c-far"><svg width="128" height="44" viewBox="0 0 220 76"><path class="dn-shade" d="M14 58 a16 13 0 0 1 8-31 a24 18 0 0 1 40-12 a28 20 0 0 1 48-4 a24 17 0 0 1 44 8 a18 14 0 0 1 34 14 q14 4 12 15 q-2 12-20 12 q-30 4-58 1 q-44 3-74-1 q-26 1-34-2 Z"/><path class="dn-body" d="M18 54 a15 12 0 0 1 8-28 a22 16 0 0 1 37-11 a26 18 0 0 1 44-3 a22 15 0 0 1 40 7 a16 12 0 0 1 30 12 q12 4 10 13 q-2 10-18 10 q-28 3-54 1 q-40 2-68-1 q-22 1-29-0 Z"/><path class="dn-rim" d="M22 58 q50 8 96 4 q44 3 72-4 q-6 8-24 8 q-52 5-104 1 q-30 0-40-9 Z" opacity=".6"/></svg></div>
  <svg class="dn-mountains" viewBox="0 0 430 46" preserveAspectRatio="none"><path class="dn-m-back" d="M0 46 L52 20 L104 34 L168 12 L232 30 L298 16 L362 32 L430 22 L430 46 Z"/><path class="dn-m-front" d="M0 46 L74 28 L138 40 L214 24 L292 38 L366 27 L430 38 L430 46 Z"/></svg>
  <div class="dn-sea dn-sea-day"></div><div class="dn-sea dn-sea-dawn"></div><div class="dn-sea dn-sea-night"></div>
  <div class="dn-wave-glow"></div>
  <div class="dn-glitter dn-glitter-sun"><i v-for="(g,i) in glitSun" :key="i" :style="g"></i></div>
  <div class="dn-glitter dn-glitter-moon"><i v-for="(g,i) in glitMoon" :key="i" :style="g"></i></div>
  <div class="dn-dashes"><i v-for="(d,i) in dashes" :key="i" :style="d"></i></div>
  <div class="dn-beam-spot"></div>
  <div class="dn-beam"></div>
  <svg class="dn-lighthouse" width="30" height="76" viewBox="0 0 30 76"><path class="dn-tower" d="M10 76 L13 22 L17 22 L20 76 Z"/><rect class="dn-tower" x="9" y="16" width="12" height="7" rx="1.5"/><circle class="dn-lamp" cx="15" cy="12" r="4.6"/><path class="dn-tower" d="M8 9 L15 2 L22 9 Z"/><path class="dn-tower" d="M2 76 L28 76 L24 68 L6 68 Z"/></svg>
  <div class="dn-boat-wrap">
    <div class="dn-boat"><svg width="46" height="32" viewBox="0 0 46 32"><path class="dn-sail" d="M24 2 L24 22 L38 22 Z"/><path class="dn-sail2" d="M21 7 L21 22 L9 22 Z"/><rect x="22.6" y="1" width="1.8" height="23" fill="#26304f"/><path class="dn-hull" d="M3 24 L43 24 L36 30 L10 30 Z"/></svg></div>
    <div class="dn-boat-reflect"><div class="dn-boat dn-boat-reflect-inner"><svg width="46" height="32" viewBox="0 0 46 32"><path class="dn-sail" d="M24 2 L24 22 L38 22 Z"/><path class="dn-sail2" d="M21 7 L21 22 L9 22 Z"/><rect x="22.6" y="1" width="1.8" height="23" fill="#26304f"/><path class="dn-hull" d="M3 24 L43 24 L36 30 L10 30 Z"/></svg></div></div>
  </div>
  <div class="dn-cloud dn-c-mid"><svg width="138" height="72" viewBox="0 0 190 100"><path class="dn-shade" d="M34 84 a20 16 0 0 1-6-38 a26 22 0 0 1 18-34 a30 26 0 0 1 52-14 a28 24 0 0 1 44 16 a22 18 0 0 1 22 30 a18 15 0 0 1-12 34 q-8 8-26 7 q-44 3-72 0 q-14 1-20-1 Z"/><path class="dn-body" d="M38 80 a18 14 0 0 1-5-34 a24 20 0 0 1 16-30 a27 23 0 0 1 47-12 a25 21 0 0 1 39 14 a20 16 0 0 1 20 27 a16 13 0 0 1-10 30 q-7 7-23 6 q-40 3-65 0 q-13 1-19-1 Z"/><path class="dn-rim" d="M40 84 q40 6 76 3 q24 1 34-6 q-2 9-20 10 q-44 4-74 0 q-12 0-16-7 Z" opacity=".6"/></svg></div>
  <div class="dn-cloud dn-c-near"><svg width="185" height="66" viewBox="0 0 240 86"><path class="dn-shade" d="M18 64 a20 16 0 0 1 2-39 a30 24 0 0 1 52-16 a34 26 0 0 1 60-8 a30 22 0 0 1 52 10 a22 17 0 0 1 34 18 q16 6 10 20 q-5 13-26 12 q-16 6-34 1 q-18 6-38 1 q-20 6-40 0 q-20 5-38-1 q-20 4-34-2 Z"/><path class="dn-body" d="M22 60 a18 14 0 0 1 2-35 a27 21 0 0 1 47-14 a31 23 0 0 1 54-7 a27 20 0 0 1 47 9 a20 15 0 0 1 30 16 q14 5 9 17 q-4 11-23 10 q-15 5-31 1 q-17 5-35 1 q-18 5-36 0 q-18 5-35-1 q-18 4-29-3 Z"/><path class="dn-rim" d="M26 64 q24 7 48 3 q22 6 44 1 q22 5 44 0 q24 4 42-3 q-4 10-24 11 q-60 6-112 1 q-32 0-42-13 Z" opacity=".6"/></svg></div>
  <div class="dn-particles"><i v-for="(p,i) in particles" :key="i" :style="p"></i></div>
  <div class="dn-horizon dn-horizon-rise"></div>
  <div class="dn-horizon dn-horizon-set"></div>
</div>
</template>
<script setup lang="ts">
import { useUiStore } from '../stores/ui'
const ui = useUiStore()
// 海面日夜左升右落·细节1-17：星分层/波纹短纹/光柱/光粒固定生成一次，播完 DOM 移除
const stars = Array.from({ length: 56 }, () => {
  const top = Math.random() * 94
  const tier = Math.random() // 大小亮度分层：少量亮星带光晕，多数小暗星
  const sz = tier > .92 ? (2.6 + Math.random()).toFixed(1) : tier > .7 ? (1.7 + Math.random() * .7).toFixed(1) : (0.8 + Math.random() * .8).toFixed(1)
  const o = tier > .92 ? 1 : tier > .7 ? .75 : .42
  const glow = tier > .92 ? 'box-shadow:0 0 8px 2px rgba(210,225,255,.85);' : tier > .7 ? 'box-shadow:0 0 4px 1px rgba(210,225,255,.5);' : ''
  const delay = (0.35 + top / 94 * 0.55 + Math.random() * 0.2).toFixed(2)
  return `left:${(Math.random()*100).toFixed(1)}%;top:${top.toFixed(1)}%;width:${sz}px;height:${sz}px;--o:${o};${glow}animation-delay:${delay}s,${(Math.random()*1.8).toFixed(2)}s`
})
function glitter(scale: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const y = 2 + i * 6, w = (14 + Math.random() * (26 + i * 2.6)) * scale
    return `top:${y}%;width:${w.toFixed(0)}px;margin-left:${(Math.random()*16-8).toFixed(0)}px;animation-delay:${(Math.random()*1.1).toFixed(2)}s`
  })
}
const glitSun = glitter(1), glitMoon = glitter(0.85)
// 海面波纹：短横纹分段错落，远密淡近疏宽
const dashes = Array.from({ length: 30 }, () => {
  const depth = Math.pow(Math.random(), 1.4) // 0远 1近
  const w = 9 + depth * 52 + Math.random() * 14
  return `left:${(Math.random()*96).toFixed(1)}%;top:${(3 + depth * 92).toFixed(1)}%;width:${w.toFixed(0)}px;opacity:${(0.05 + depth * 0.17).toFixed(2)};--dx:${(6 + Math.random() * 14).toFixed(0)}px;animation-duration:${(1.6 + Math.random() * 1.6).toFixed(2)}s;animation-delay:${(Math.random() * 1.4).toFixed(2)}s`
})
const particles = Array.from({ length: 26 }, () => {
  const sz = (Math.random() * 7 + 3).toFixed(0)
  return `left:${(6+Math.random()*88).toFixed(1)}%;bottom:${(Math.random()*22).toFixed(0)}%;width:${sz}px;height:${sz}px;--px:${(Math.random()*36-18).toFixed(0)}px;animation-delay:${(0.25+Math.random()*1.05).toFixed(2)}s`
})
</script>
<style scoped>
/* 海面日夜左升右落·细节1-17
   总时长2.9s：淡入0.45s缓入 → 保持 → 2.45s起淡出0.45s；升起天体2.38s走完右落、落下天体1.9s沉完，均在淡出前；页面1.05s换色
   天体轨迹 vw/clamp 适配宽窄屏，正弦参数化近似匀速弧线，左升→弧顶→右落走完 */
.dn-scene{position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden;opacity:0;contain:layout paint;
  --arc-x:clamp(96px,36vw,420px);--arc-y:clamp(112px,19vh,215px);
  animation:dn-sceneLife 2.9s ease-in-out both}
@keyframes dn-sceneLife{0%{opacity:0}15.5%{opacity:1}84.5%{opacity:1}100%{opacity:0}}

/* 天空/海面三层色阶，过渡拉长同步 */
.dn-sky{position:absolute;left:0;right:0;top:0;height:58.5%}
.dn-sky-day{background:linear-gradient(180deg,#3f8fd8 0%,#6db3ee 30%,#a5d6f8 56%,#d9efff 78%,#fdf0d2 93%,#ffe6bf 100%)}
.dn-sky-dawn{background:linear-gradient(180deg,#35448c 0%,#6558a8 26%,#ad679c 48%,#e87f7d 66%,#f7a56b 83%,#ffc98a 94%,#ffeabd 100%)}
.dn-sky-night{background:linear-gradient(180deg,#02051a 0%,#08102e 32%,#14204c 56%,#272a5c 77%,#46336a 91%,#65426f 100%)}
.dn-sea{position:absolute;left:0;right:0;top:58%;bottom:0}
.dn-sea-day{background:linear-gradient(180deg,#c9e7fa 0%,#93c8f0 20%,#5ea4de 52%,#3d83c6 82%,#2f6fb2 100%)}
.dn-sea-dawn{background:linear-gradient(180deg,#f8c184 0%,#d98a7e 24%,#8a6a9e 55%,#474786 85%,#33356e 100%)}
.dn-sea-night{background:linear-gradient(180deg,#54457a 0%,#30346c 28%,#171f4c 60%,#0a1030 88%,#060a24 100%)}
.dn-scene.dn-to-day .dn-sky-night,.dn-scene.dn-to-day .dn-sea-night{animation:dn-fadeOut 1.05s ease-in-out .1s both}
.dn-scene.dn-to-day .dn-sky-dawn,.dn-scene.dn-to-day .dn-sea-dawn{animation:dn-dawnArc 2.7s ease-in-out both}
.dn-scene.dn-to-day .dn-sky-day,.dn-scene.dn-to-day .dn-sea-day{animation:dn-fadeIn 1.5s ease-in-out .8s both}
.dn-scene.dn-to-night .dn-sky-day,.dn-scene.dn-to-night .dn-sea-day{animation:dn-fadeOut 1.05s ease-in-out .1s both}
.dn-scene.dn-to-night .dn-sky-dawn,.dn-scene.dn-to-night .dn-sea-dawn{animation:dn-dawnArc 2.7s ease-in-out both}
.dn-scene.dn-to-night .dn-sky-night,.dn-scene.dn-to-night .dn-sea-night{animation:dn-fadeIn 1.5s ease-in-out .8s both}
@keyframes dn-fadeIn{from{opacity:0}to{opacity:1}}
@keyframes dn-fadeOut{from{opacity:1}to{opacity:0}}
@keyframes dn-dawnArc{0%{opacity:0}30%{opacity:1}74%{opacity:1}100%{opacity:0}}

/* 元素颜色从出发主题渐变到目标主题（动画插值，非终局色出场） */
@keyframes dn-cBody{from{fill:#ffffff}to{fill:#8d97c4}}
@keyframes dn-cShade{from{fill:#dbe9f7}to{fill:#5d679c}}
@keyframes dn-cRim{from{fill:#ffe9c4}to{fill:#e8a58e}}
@keyframes dn-mBack{from{fill:#8fb0d8}to{fill:#3a4478}}
@keyframes dn-mFront{from{fill:#5f84b8}to{fill:#232c58}}
@keyframes dn-tower{from{fill:#4a5d8a}to{fill:#2c3757}}
@keyframes dn-hull{from{fill:#3a4a73}to{fill:#26304f}}
@keyframes dn-sail{from{fill:#5a6fa8}to{fill:#3c4a75}}
@keyframes dn-sail2{from{fill:#7d94c4}to{fill:#54679c}}
.dn-scene.dn-to-night .dn-cloud .dn-body{animation:dn-cBody 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-cloud .dn-shade{animation:dn-cShade 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-cloud .dn-rim{animation:dn-cRim 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-m-back{animation:dn-mBack 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-m-front{animation:dn-mFront 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-tower{animation:dn-tower 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-hull{animation:dn-hull 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-sail{animation:dn-sail 2.1s ease-in-out .15s both}
.dn-scene.dn-to-night .dn-sail2{animation:dn-sail2 2.1s ease-in-out .15s both}
.dn-scene.dn-to-day .dn-cloud .dn-body{animation:dn-cBody 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-cloud .dn-shade{animation:dn-cShade 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-cloud .dn-rim{animation:dn-cRim 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-m-back{animation:dn-mBack 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-m-front{animation:dn-mFront 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-tower{animation:dn-tower 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-hull{animation:dn-hull 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-sail{animation:dn-sail 2.1s ease-in-out .15s both reverse}
.dn-scene.dn-to-day .dn-sail2{animation:dn-sail2 2.1s ease-in-out .15s both reverse}

/* 星星分层渐现+opacity闪烁 */
.dn-stars{position:absolute;left:0;right:0;top:0;height:56%}
.dn-stars i{position:absolute;background:#fff;border-radius:50%;opacity:0}
.dn-scene.dn-to-night .dn-stars i{animation:dn-starIn 1s ease both,dn-tw 1.8s ease-in-out infinite alternate}
.dn-scene.dn-to-day .dn-stars i{opacity:var(--o,1);animation:dn-starOut .85s ease both}
@keyframes dn-starIn{from{opacity:0;transform:scale(.4)}to{opacity:var(--o,1);transform:scale(1)}}
@keyframes dn-starOut{to{opacity:0;transform:scale(.5)}}
@keyframes dn-tw{from{opacity:calc(var(--o,1)*.45)}to{opacity:var(--o,1)}}
/* 流星：32度斜落，亮头光晕在前左下，尾迹右上渐隐，提前入场完整划完 */
.dn-shoot{position:absolute;top:11%;right:14%;width:110px;height:2px;border-radius:2px;opacity:0;
  background:linear-gradient(90deg,rgba(255,255,255,.98),rgba(210,228,255,.5) 30%,transparent 92%);
}
.dn-shoot::before{content:'';position:absolute;left:-3px;top:50%;width:7px;height:7px;margin-top:-3.5px;border-radius:50%;
  background:radial-gradient(circle,#fff 0%,rgba(220,235,255,.85) 45%,transparent 72%)}
.dn-scene.dn-to-night .dn-shoot{animation:dn-shootStar .9s cubic-bezier(.3,.6,.4,1) .9s both}
.dn-scene.dn-to-night .dn-shoot.dn-s2{top:21%;right:36%;width:78px;animation-delay:1.35s}
@keyframes dn-shootStar{0%{opacity:0;transform:rotate(-32deg) translateX(64px)}
  22%{opacity:1}72%{opacity:1}100%{opacity:0;transform:rotate(-32deg) translateX(-230px)}}
/* 飞鸟飞完整屏+扇翅 */
.dn-birds{position:absolute;top:19%;left:-14%;opacity:0;color:#2c3a5e}
.dn-scene.dn-to-day .dn-birds{animation:dn-birdsFly 2.4s cubic-bezier(.3,.5,.4,1) .35s both}
@keyframes dn-birdsFly{0%{opacity:0;transform:translate(0,16px)}14%{opacity:.85}86%{opacity:.85}
  100%{opacity:0;transform:translate(122vw,-38px)}}
.dn-birds svg{display:block;overflow:visible}
.dn-wing-l,.dn-wing-r{transform-box:fill-box}
.dn-wing-l{transform-origin:100% 100%;animation:dn-flapL .42s ease-in-out infinite alternate}
.dn-wing-r{transform-origin:0 100%;animation:dn-flapR .42s ease-in-out infinite alternate}
@keyframes dn-flapL{from{transform:rotate(14deg)}to{transform:rotate(-16deg)}}
@keyframes dn-flapR{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}

/* 太阳三层光晕呼吸 / 月亮满月纹理：同轨迹左升右落顺时针，正弦参数化匀速 */
.dn-sun{position:absolute;left:50%;top:58%;width:78px;height:78px;margin:-39px 0 0 -39px;border-radius:50%;
  background:radial-gradient(circle,#fffdf2 0%,#fff3c4 42%,#ffe08a 72%,#ffc95e 100%);
  box-shadow:0 0 26px 8px rgba(255,226,140,.8);
  opacity:0;will-change:transform,opacity}
.dn-sun::before{content:'';position:absolute;inset:-150%;border-radius:50%;z-index:-1;
  background:radial-gradient(circle,rgba(255,214,120,.5) 0%,rgba(255,200,105,.22) 42%,transparent 68%)}
.dn-scene.dn-to-day .dn-sun{animation:dn-rise 2.3s linear .08s both}
.dn-scene.dn-to-day .dn-sun::before{animation:dn-sunBreath 2.2s ease-in-out .5s both}
.dn-scene.dn-to-night .dn-sun{animation:dn-set 1.85s ease-in .05s both}
.dn-moon{position:absolute;left:50%;top:58%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;
  background:
    radial-gradient(circle at 36% 34%,rgba(190,200,225,.55) 0 6px,transparent 7px),
    radial-gradient(circle at 62% 58%,rgba(190,200,225,.45) 0 8px,transparent 9px),
    radial-gradient(circle at 48% 72%,rgba(190,200,225,.4) 0 4px,transparent 5px),
    radial-gradient(circle at 70% 30%,rgba(190,200,225,.35) 0 3px,transparent 4px),
    radial-gradient(circle at 40% 38%,#ffffff 0%,#eef1fb 55%,#d7def2 100%);
  box-shadow:0 0 20px 6px rgba(220,230,255,.7);
  opacity:0;will-change:transform,opacity}
.dn-moon::before{content:'';position:absolute;inset:-140%;border-radius:50%;z-index:-1;
  background:radial-gradient(circle,rgba(190,208,255,.42) 0%,rgba(160,185,255,.16) 45%,transparent 68%)}
.dn-scene.dn-to-night .dn-moon{animation:dn-rise 2.3s linear .08s both}
.dn-scene.dn-to-day .dn-moon{animation:dn-set 1.85s ease-in .05s both}
/* 升起：x=-A·cos(πt) 横向匀速感，y=-Y·sin(.85πt) 弧顶自然减速，末段向右下行走完 */
@keyframes dn-rise{
  0%{opacity:0;transform:translate(calc(var(--arc-x)*-1),calc(var(--arc-y)*.2)) scale(.9)}
  8%{opacity:1}
  12.5%{opacity:1;transform:translate(calc(var(--arc-x)*-.924),calc(var(--arc-y)*-.327)) scale(.93)}
  25%{opacity:1;transform:translate(calc(var(--arc-x)*-.707),calc(var(--arc-y)*-.618)) scale(.96)}
  37.5%{opacity:1;transform:translate(calc(var(--arc-x)*-.383),calc(var(--arc-y)*-.844)) scale(.98)}
  50%{opacity:1;transform:translate(0,calc(var(--arc-y)*-.972)) scale(1)}
  62.5%{opacity:1;transform:translate(calc(var(--arc-x)*.383),calc(var(--arc-y)*-.995)) scale(1)}
  75%{opacity:1;transform:translate(calc(var(--arc-x)*.707),calc(var(--arc-y)*-.905)) scale(1)}
  87.5%{opacity:1;transform:translate(calc(var(--arc-x)*.924),calc(var(--arc-y)*-.48)) scale(.99)}
  100%{opacity:1;transform:translate(var(--arc-x),calc(var(--arc-y)*-.18)) scale(.98)}}
/* 落下：接续升起终点，继续顺时针沉入右侧海平面 */
@keyframes dn-set{
  0%{opacity:1;transform:translate(var(--arc-x),calc(var(--arc-y)*-.18)) scale(.98)}
  40%{opacity:1;transform:translate(calc(var(--arc-x)*1.05),calc(var(--arc-y)*.02)) scale(.95)}
  75%{opacity:1;transform:translate(calc(var(--arc-x)*1.08),calc(var(--arc-y)*.18)) scale(.92)}
  100%{opacity:0;transform:translate(calc(var(--arc-x)*1.1),calc(var(--arc-y)*.38)) scale(.9)}}
@keyframes dn-sunBreath{0%,100%{opacity:.82;transform:scale(1)}50%{opacity:1;transform:scale(1.07)}}

/* 云层三层视差漂移，近云避开天体轨迹区降低不透明度 */
.dn-cloud{position:absolute;opacity:0}
.dn-cloud svg{display:block;overflow:visible}
@keyframes dn-cloudIn{0%{opacity:0}34%{opacity:var(--co,.9)}100%{opacity:var(--co,.9)}}
.dn-c-far{top:12%;left:4%;--co:.42}
.dn-c-mid{top:23%;right:2%;--co:.55}
.dn-c-near{top:36%;left:-3%;--co:.62}
.dn-scene.dn-to-day .dn-c-far,.dn-scene.dn-to-night .dn-c-far{animation:dn-cloudIn 1.6s ease-in-out both,dn-driftR 2.9s linear both}
.dn-scene.dn-to-day .dn-c-mid,.dn-scene.dn-to-night .dn-c-mid{animation:dn-cloudIn 1.6s ease-in-out both,dn-driftL 2.9s linear both}
.dn-scene.dn-to-day .dn-c-near,.dn-scene.dn-to-night .dn-c-near{animation:dn-cloudIn 1.6s ease-in-out both,dn-driftR2 2.9s linear both}
@keyframes dn-driftR{from{transform:translateX(0)}to{transform:translateX(26px)}}
@keyframes dn-driftL{from{transform:translateX(0)}to{transform:translateX(-34px)}}
@keyframes dn-driftR2{from{transform:translateX(0)}to{transform:translateX(52px)}}
.dn-mountains{position:absolute;left:0;right:0;top:calc(58% - 44px);height:46px}

/* 海面光柱：升起/落下双光柱交叉淡入，与天体同轨迹关键帧+斜向透视 */
.dn-glitter{position:absolute;left:50%;top:58%;height:42%;width:120px;margin-left:-60px;opacity:0;
  transform-origin:50% 0;will-change:transform,opacity;
  -webkit-mask-image:linear-gradient(180deg,#000 0%,transparent 96%);
  mask-image:linear-gradient(180deg,#000 0%,transparent 96%)}
.dn-glitter i{position:absolute;left:50%;height:2px;border-radius:2px;transform:translateX(-50%);
  animation:dn-glit 1.1s ease-in-out infinite alternate}
@keyframes dn-glit{from{opacity:.25}to{opacity:1}}
.dn-glitter-sun i{background:linear-gradient(90deg,transparent,rgba(255,240,190,.95),transparent);
  }
.dn-glitter-moon i{background:linear-gradient(90deg,transparent,rgba(232,240,255,.95),transparent);
  }
.dn-scene.dn-to-day .dn-glitter-sun{animation:dn-glitterRise 2.3s linear .08s both}
.dn-scene.dn-to-night .dn-glitter-moon{animation:dn-glitterRise 2.3s linear .08s both}
.dn-scene.dn-to-night .dn-glitter-sun{animation:dn-glitterSet 1.85s ease-in .05s both}
.dn-scene.dn-to-day .dn-glitter-moon{animation:dn-glitterSet 1.85s ease-in .05s both}
@keyframes dn-glitterRise{
  0%{opacity:0;transform:translateX(calc(var(--arc-x)*-1)) skewX(7deg) scaleX(.8)}
  12.5%{opacity:.8;transform:translateX(calc(var(--arc-x)*-.924)) skewX(6.5deg) scaleX(.84)}
  25%{opacity:.95;transform:translateX(calc(var(--arc-x)*-.707)) skewX(5deg) scaleX(.9)}
  37.5%{opacity:1;transform:translateX(calc(var(--arc-x)*-.383)) skewX(2.7deg) scaleX(.96)}
  50%{opacity:1;transform:translateX(0) skewX(0deg) scaleX(1)}
  62.5%{opacity:1;transform:translateX(calc(var(--arc-x)*.383)) skewX(-2.7deg) scaleX(1.04)}
  75%{opacity:1;transform:translateX(calc(var(--arc-x)*.707)) skewX(-5deg) scaleX(1.08)}
  87.5%{opacity:1;transform:translateX(calc(var(--arc-x)*.924)) skewX(-6.5deg) scaleX(1.12)}
  100%{opacity:.95;transform:translateX(var(--arc-x)) skewX(-7deg) scaleX(1.15)}}
@keyframes dn-glitterSet{
  0%{opacity:.95;transform:translateX(var(--arc-x)) skewX(-7deg) scaleX(1.15)}
  40%{opacity:.7;transform:translateX(calc(var(--arc-x)*1.05)) skewX(-7.5deg) scaleX(1.1)}
  75%{opacity:.35;transform:translateX(calc(var(--arc-x)*1.08)) skewX(-8deg) scaleX(1.02)}
  100%{opacity:0;transform:translateX(calc(var(--arc-x)*1.1)) skewX(-8deg) scaleX(.95)}}
/* 海面波纹短横纹错落漂移 */
.dn-dashes{position:absolute;left:0;right:0;top:58%;bottom:0}
.dn-dashes i{position:absolute;height:2px;border-radius:2px;background:#fff;
  animation:dn-dashDrift ease-in-out infinite alternate}
@keyframes dn-dashDrift{from{transform:translateX(calc(var(--dx,10px)*-.5))}to{transform:translateX(calc(var(--dx,10px)*.5))}}
.dn-wave-glow{position:absolute;left:0;right:0;top:58%;height:44px;opacity:0;
  background:linear-gradient(180deg,rgba(255,255,255,.32),transparent)}
.dn-scene.dn-to-day .dn-wave-glow,.dn-scene.dn-to-night .dn-wave-glow{animation:dn-fadeIn 1.4s ease-in-out .35s both}

/* 灯塔+光束扫海面+海面光斑同步，光束末段自然减弱 */
.dn-lighthouse{position:absolute;right:7%;top:calc(58% - 74px);opacity:0}
.dn-scene.dn-to-day .dn-lighthouse,.dn-scene.dn-to-night .dn-lighthouse{animation:dn-fadeIn 1.1s ease-in-out .25s both}
.dn-lighthouse .dn-lamp{fill:#ffe9a8;opacity:.25}
.dn-scene.dn-to-night .dn-lighthouse .dn-lamp{animation:dn-lampOn .9s ease-in-out 1s both}
@keyframes dn-lampOn{from{opacity:.25}to{opacity:1}}
.dn-beam{position:absolute;right:calc(7% + 9px);top:calc(58% - 70px);width:190px;height:34px;opacity:0;
  transform-origin:100% 50%;transform:rotate(9deg);
  background:linear-gradient(270deg,rgba(255,240,190,.55),rgba(255,240,190,.12) 60%,transparent);
  clip-path:polygon(100% 42%,0 0,0 100%,100% 58%)}
.dn-scene.dn-to-night .dn-beam{animation:dn-beamSweep 1.45s ease-in-out .95s both}
@keyframes dn-beamSweep{0%{opacity:0;transform:rotate(15deg)}26%{opacity:1}
  62%{opacity:1;transform:rotate(2deg)}84%{opacity:.55;transform:rotate(6deg)}100%{opacity:0;transform:rotate(8deg)}}
.dn-beam-spot{position:absolute;right:calc(7% + 118px);top:calc(58% + 20px);width:150px;height:26px;border-radius:50%;
  background:radial-gradient(ellipse,rgba(255,242,196,.75),rgba(255,242,196,.22) 55%,transparent 75%);
  opacity:0}
.dn-scene.dn-to-night .dn-beam-spot{animation:dn-spotSweep 1.45s ease-in-out .95s both}
@keyframes dn-spotSweep{0%{opacity:0;transform:translate(-64px,-8px) scale(.8)}
  26%{opacity:.95}62%{opacity:.95;transform:translate(38px,10px) scale(1.08)}
  84%{opacity:.45;transform:translate(22px,6px) scale(1)}100%{opacity:0;transform:translate(14px,4px) scale(.96)}}
/* 小船+倒影同步晃动：外层翻转，内层晃动，倒影轻微错位模糊 */
.dn-boat-wrap{position:absolute;left:16%;top:calc(58% - 17px);opacity:0}
.dn-scene.dn-to-day .dn-boat-wrap,.dn-scene.dn-to-night .dn-boat-wrap{animation:dn-fadeIn 1.1s ease-in-out .3s both}
.dn-boat{animation:dn-boatBob 2.4s ease-in-out infinite alternate;transform-origin:50% 90%}
@keyframes dn-boatBob{from{transform:rotate(-1.6deg) translateY(0)}to{transform:rotate(1.6deg) translateY(1.5px)}}
.dn-boat-reflect{transform:scaleY(-1) translateX(2px);opacity:.2;margin-top:3px}

/* 光粒：日出暖金上浮，入夜冷白减半缓慢漂移 */
.dn-particles{position:absolute;left:0;right:0;top:30%;height:30%}
.dn-particles i{position:absolute;border-radius:50%;opacity:0}
.dn-scene.dn-to-day .dn-particles i{background:radial-gradient(circle,#fff8e0,rgba(255,230,170,0) 70%);
  animation:dn-particleUp 2.3s ease-out both}
.dn-scene.dn-to-night .dn-particles i{background:radial-gradient(circle,#f2f7ff,rgba(205,225,255,0) 70%);
  animation:dn-particleDrift 2.5s ease-in-out both}
.dn-scene.dn-to-night .dn-particles i:nth-child(even){display:none}
@keyframes dn-particleUp{0%{opacity:0;transform:translate(0,26px) scale(.6)}
  35%{opacity:.95}100%{opacity:0;transform:translate(var(--px,10px),-68px) scale(1.15)}}
@keyframes dn-particleDrift{0%{opacity:0;transform:translate(0,10px) scale(.7)}
  40%{opacity:.8}100%{opacity:0;transform:translate(var(--px,10px),-30px) scale(1)}}
/* 地平线光晕以天体正下方为中心跟随横移，两侧渐隐，升/落双光晕交叉 */
.dn-horizon{position:absolute;left:50%;top:58%;width:min(74vw,580px);height:2px;opacity:0;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.85) 32%,#fff 50%,rgba(255,255,255,.85) 68%,transparent);
  box-shadow:0 0 14px 4px rgba(255,240,210,.45);will-change:transform,opacity}
.dn-scene.dn-to-day .dn-horizon-rise{animation:dn-horizonRise 2.3s linear .08s both}
.dn-scene.dn-to-night .dn-horizon-rise{animation:dn-horizonRise 2.3s linear .08s both}
.dn-scene.dn-to-day .dn-horizon-set,.dn-scene.dn-to-night .dn-horizon-set{animation:dn-horizonSet 1.85s ease-in .05s both}
@keyframes dn-horizonRise{
  0%{opacity:0;transform:translateX(calc(-50% + var(--arc-x)*-1))}
  12.5%{opacity:.9;transform:translateX(calc(-50% + var(--arc-x)*-.924))}
  25%{opacity:1;transform:translateX(calc(-50% + var(--arc-x)*-.707))}
  50%{opacity:1;transform:translateX(-50%)}
  75%{opacity:1;transform:translateX(calc(-50% + var(--arc-x)*.707))}
  100%{opacity:.85;transform:translateX(calc(-50% + var(--arc-x)))}}
@keyframes dn-horizonSet{
  0%{opacity:.85;transform:translateX(calc(-50% + var(--arc-x)))}
  55%{opacity:.5;transform:translateX(calc(-50% + var(--arc-x)*1.06))}
  100%{opacity:0;transform:translateX(calc(-50% + var(--arc-x)*1.1))}}
@media (prefers-reduced-motion:reduce){.dn-scene{display:none!important}}
</style>
