<template>
<div v-if="ui.themeScene" class="dn-scene" :class="'dn-' + ui.themeScene" aria-hidden="true">
  <div class="dn-sky dn-sky-day"></div><div class="dn-sky dn-sky-dawn"></div><div class="dn-sky dn-sky-night"></div>
  <div class="dn-stars"><i v-for="(s,i) in stars" :key="i" :style="s"></i></div>
  <div class="dn-shoot"></div><div class="dn-shoot dn-s2"></div>
  <div class="dn-birds"><svg width="86" height="26" viewBox="0 0 86 26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 14 Q11 6 18 14 Q25 6 32 14"/><path d="M38 8 Q44 2 50 8 Q56 2 62 8"/><path d="M62 18 Q67 12 72 18 Q77 12 82 18"/></svg></div>
  <div class="dn-sun"></div><div class="dn-moon"></div>
  <div class="dn-cloud dn-c-far"><svg width="115" height="48" viewBox="0 0 200 84"><path class="dn-shade" d="M28 72 a24 20 0 0 1 4-47 a34 28 0 0 1 62-12 a30 24 0 0 1 52 6 a22 18 0 0 1 26 24 a18 15 0 0 1-8 29 Z"/><path class="dn-body" d="M30 66 a22 18 0 0 1 5-42 a32 26 0 0 1 58-11 a28 22 0 0 1 49 5 a20 16 0 0 1 24 22 a16 13 0 0 1-7 26 Z"/><path class="dn-rim" d="M34 68 a20 15 0 0 1 3-38 a30 24 0 0 1 20-8 a26 20 0 0 0-14 46 Z" opacity=".55"/></svg></div>
  <svg class="dn-mountains" viewBox="0 0 430 46" preserveAspectRatio="none"><path class="dn-m-back" d="M0 46 L52 20 L104 34 L168 12 L232 30 L298 16 L362 32 L430 22 L430 46 Z" fill="#8fb0d8"/><path class="dn-m-front" d="M0 46 L74 28 L138 40 L214 24 L292 38 L366 27 L430 38 L430 46 Z" fill="#5f84b8"/></svg>
  <div class="dn-sea dn-sea-day"></div><div class="dn-sea dn-sea-dawn"></div><div class="dn-sea dn-sea-night"></div>
  <div class="dn-wave-glow"></div>
  <div class="dn-glitter dn-glitter-sun"><i v-for="(g,i) in glitSun" :key="i" :style="g"></i></div>
  <div class="dn-glitter dn-glitter-moon"><i v-for="(g,i) in glitMoon" :key="i" :style="g"></i></div>
  <div class="dn-ripples"></div>
  <div class="dn-beam"></div>
  <svg class="dn-lighthouse" width="30" height="76" viewBox="0 0 30 76"><path class="dn-tower" d="M10 76 L13 22 L17 22 L20 76 Z"/><rect class="dn-tower" x="9" y="16" width="12" height="7" rx="1.5"/><circle class="dn-lamp" cx="15" cy="12" r="4.6"/><path class="dn-tower" d="M8 9 L15 2 L22 9 Z"/><path class="dn-tower" d="M2 76 L28 76 L24 68 L6 68 Z"/></svg>
  <div class="dn-boat-wrap">
    <div class="dn-boat"><svg width="46" height="32" viewBox="0 0 46 32"><path class="dn-sail" d="M24 2 L24 22 L38 22 Z"/><path class="dn-sail2" d="M21 7 L21 22 L9 22 Z"/><rect x="22.6" y="1" width="1.8" height="23" fill="#26304f"/><path class="dn-hull" d="M3 24 L43 24 L36 30 L10 30 Z"/></svg></div>
    <div class="dn-boat dn-boat-reflect"><svg width="46" height="32" viewBox="0 0 46 32"><path class="dn-sail" d="M24 2 L24 22 L38 22 Z"/><path class="dn-sail2" d="M21 7 L21 22 L9 22 Z"/><rect x="22.6" y="1" width="1.8" height="23" fill="#26304f"/><path class="dn-hull" d="M3 24 L43 24 L36 30 L10 30 Z"/></svg></div>
  </div>
  <div class="dn-cloud dn-c-mid"><svg width="145" height="61" viewBox="0 0 200 84"><path class="dn-shade" d="M28 72 a24 20 0 0 1 4-47 a34 28 0 0 1 62-12 a30 24 0 0 1 52 6 a22 18 0 0 1 26 24 a18 15 0 0 1-8 29 Z"/><path class="dn-body" d="M30 66 a22 18 0 0 1 5-42 a32 26 0 0 1 58-11 a28 22 0 0 1 49 5 a20 16 0 0 1 24 22 a16 13 0 0 1-7 26 Z"/><path class="dn-rim" d="M34 68 a20 15 0 0 1 3-38 a30 24 0 0 1 20-8 a26 20 0 0 0-14 46 Z" opacity=".55"/></svg></div>
  <div class="dn-cloud dn-c-near"><svg width="175" height="74" viewBox="0 0 200 84"><path class="dn-shade" d="M28 72 a24 20 0 0 1 4-47 a34 28 0 0 1 62-12 a30 24 0 0 1 52 6 a22 18 0 0 1 26 24 a18 15 0 0 1-8 29 Z"/><path class="dn-body" d="M30 66 a22 18 0 0 1 5-42 a32 26 0 0 1 58-11 a28 22 0 0 1 49 5 a20 16 0 0 1 24 22 a16 13 0 0 1-7 26 Z"/><path class="dn-rim" d="M34 68 a20 15 0 0 1 3-38 a30 24 0 0 1 20-8 a26 20 0 0 0-14 46 Z" opacity=".55"/></svg></div>
  <div class="dn-particles"><i v-for="(p,i) in particles" :key="i" :style="p"></i></div>
  <div class="dn-horizon"></div>
</div>
</template>
<script setup lang="ts">
import { useUiStore } from '../stores/ui'
const ui = useUiStore()
// 海面日夜优化版左升右落：星/光柱/光粒固定生成一次，场景播完 DOM 移除不常驻
const stars = Array.from({ length: 90 }, () => {
  const top = Math.random() * 94, sz = (Math.random() * 2 + 0.8).toFixed(1)
  const delay = (0.25 + top / 94 * 0.55 + Math.random() * 0.18).toFixed(2)
  return `left:${(Math.random()*100).toFixed(1)}%;top:${top.toFixed(1)}%;width:${sz}px;height:${sz}px;--o:${(0.45+Math.random()*0.55).toFixed(2)};animation-delay:${delay}s,${(Math.random()*1.5).toFixed(2)}s`
})
function glitter(scale: number) {
  return Array.from({ length: 26 }, (_, i) => {
    const y = 2 + i * 3.7, w = (14 + Math.random() * (26 + i * 2.6)) * scale
    return `top:${y}%;width:${w.toFixed(0)}px;margin-left:${(Math.random()*16-8).toFixed(0)}px;animation-delay:${(Math.random()*0.9).toFixed(2)}s`
  })
}
const glitSun = glitter(1), glitMoon = glitter(0.85)
const particles = Array.from({ length: 42 }, () => {
  const sz = (Math.random() * 7 + 3).toFixed(0)
  return `left:${(6+Math.random()*88).toFixed(1)}%;bottom:${(Math.random()*22).toFixed(0)}%;width:${sz}px;height:${sz}px;--px:${(Math.random()*36-18).toFixed(0)}px;animation-delay:${(0.15+Math.random()*0.75).toFixed(2)}s`
})
</script>
<style scoped>
/* 海面日夜优化版左升右落
   地平线 58%。图层：天空x3 → 星/流星/飞鸟 → 太阳/月亮 → 远云 → 远山
   → 海面x3（遮天体下半）→ 光柱反光/波纹 → 灯塔/小船 → 近云 → 光粒 → 地平线光 */
.dn-scene{position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden;opacity:0;
  animation:dn-sceneLife 1.75s cubic-bezier(.45,0,.25,1) both}
@keyframes dn-sceneLife{0%{opacity:0}11%{opacity:1}79%{opacity:1}100%{opacity:0}}

/* 天空/海面三层色阶 */
.dn-sky{position:absolute;left:0;right:0;top:0;height:58.5%}
.dn-sky-day{background:linear-gradient(180deg,#3f8fd8 0%,#6db3ee 30%,#a5d6f8 56%,#d9efff 78%,#fdf0d2 93%,#ffe6bf 100%)}
.dn-sky-dawn{background:linear-gradient(180deg,#35448c 0%,#6558a8 26%,#ad679c 48%,#e87f7d 66%,#f7a56b 83%,#ffc98a 94%,#ffeabd 100%)}
.dn-sky-night{background:linear-gradient(180deg,#02051a 0%,#08102e 32%,#14204c 56%,#272a5c 77%,#46336a 91%,#65426f 100%)}
.dn-sea{position:absolute;left:0;right:0;top:58%;bottom:0}
.dn-sea-day{background:linear-gradient(180deg,#c9e7fa 0%,#93c8f0 20%,#5ea4de 52%,#3d83c6 82%,#2f6fb2 100%)}
.dn-sea-dawn{background:linear-gradient(180deg,#f8c184 0%,#d98a7e 24%,#8a6a9e 55%,#474786 85%,#33356e 100%)}
.dn-sea-night{background:linear-gradient(180deg,#54457a 0%,#30346c 28%,#171f4c 60%,#0a1030 88%,#060a24 100%)}
.dn-scene.dn-to-day .dn-sky-night,.dn-scene.dn-to-day .dn-sea-night{animation:dn-fadeOut .62s ease .04s both}
.dn-scene.dn-to-day .dn-sky-dawn,.dn-scene.dn-to-day .dn-sea-dawn{animation:dn-dawnArc 1.5s ease both}
.dn-scene.dn-to-day .dn-sky-day,.dn-scene.dn-to-day .dn-sea-day{animation:dn-fadeIn .85s ease .55s both}
.dn-scene.dn-to-night .dn-sky-day,.dn-scene.dn-to-night .dn-sea-day{animation:dn-fadeOut .62s ease .04s both}
.dn-scene.dn-to-night .dn-sky-dawn,.dn-scene.dn-to-night .dn-sea-dawn{animation:dn-dawnArc 1.5s ease both}
.dn-scene.dn-to-night .dn-sky-night,.dn-scene.dn-to-night .dn-sea-night{animation:dn-fadeIn .9s ease .5s both}
@keyframes dn-fadeIn{from{opacity:0}to{opacity:1}}
@keyframes dn-fadeOut{from{opacity:1}to{opacity:0}}
@keyframes dn-dawnArc{0%{opacity:0}34%{opacity:1}72%{opacity:1}100%{opacity:0}}

/* 星星分批渐现（延迟由JS按高度给）+闪烁 */
.dn-stars{position:absolute;left:0;right:0;top:0;height:56%}
.dn-stars i{position:absolute;background:#fff;border-radius:50%;opacity:0;
  box-shadow:0 0 6px 1px rgba(210,225,255,.8)}
.dn-scene.dn-to-night .dn-stars i{animation:dn-starIn .8s ease both,dn-tw 1.5s ease-in-out infinite alternate}
.dn-scene.dn-to-day .dn-stars i{opacity:1;animation:dn-starOut .55s ease both}
@keyframes dn-starIn{from{opacity:0;transform:scale(.4)}to{opacity:var(--o,1);transform:scale(1)}}
@keyframes dn-starOut{to{opacity:0;transform:scale(.5)}}
@keyframes dn-tw{from{filter:brightness(.55)}to{filter:brightness(1.3)}}
/* 流星：向左下滑落，亮头在前方左下端，尾迹向右上渐隐（与运动方向对齐） */
.dn-shoot{position:absolute;top:12%;right:13%;width:100px;height:2px;border-radius:2px;opacity:0;
  background:linear-gradient(90deg,rgba(255,255,255,.98),rgba(210,228,255,.55) 34%,transparent);
  filter:drop-shadow(0 0 6px rgba(200,220,255,.9))}
.dn-scene.dn-to-night .dn-shoot{animation:dn-shootStar .95s cubic-bezier(.3,.6,.4,1) .72s both}
.dn-scene.dn-to-night .dn-shoot.dn-s2{top:22%;right:34%;width:70px;animation-delay:1.02s}
@keyframes dn-shootStar{0%{opacity:0;transform:rotate(-22deg) translateX(70px)}
  30%{opacity:1}100%{opacity:0;transform:rotate(-22deg) translateX(-200px)}}
/* 飞鸟日出掠过 */
.dn-birds{position:absolute;top:20%;left:-12%;opacity:0;color:#2c3a5e}
.dn-scene.dn-to-day .dn-birds{animation:dn-birdsFly 1.5s cubic-bezier(.3,.5,.4,1) .25s both}
@keyframes dn-birdsFly{0%{opacity:0;transform:translate(0,14px)}18%{opacity:.85}
  100%{opacity:0;transform:translate(62vw,-34px)}}
.dn-birds svg{display:block;animation:dn-flap .5s ease-in-out infinite alternate}
@keyframes dn-flap{from{transform:translateY(0)}to{transform:translateY(-3px)}}

/* 太阳：三层光晕呼吸 */
.dn-sun{position:absolute;left:50%;top:58%;width:78px;height:78px;margin:-39px 0 0 -39px;border-radius:50%;
  background:radial-gradient(circle,#fffdf2 0%,#fff3c4 42%,#ffe08a 72%,#ffc95e 100%);
  box-shadow:0 0 34px 12px rgba(255,226,140,.85),0 0 90px 44px rgba(255,205,110,.45),0 0 190px 100px rgba(255,190,100,.22);
  opacity:0}
.dn-scene.dn-to-day .dn-sun{animation:dn-sunRise 1.45s cubic-bezier(.25,.75,.3,1) .08s both,dn-sunBreath 1.6s ease-in-out .5s both}
.dn-scene.dn-to-night .dn-sun{animation:dn-sunSet .8s cubic-bezier(.4,.2,.6,1) both}
/* 左升右落顺时针弧线：左海平面升起→弧顶居中→向右侧行进；落下时在右侧沉入海平面 */
@keyframes dn-sunRise{0%{opacity:0;transform:translate(-142px,46px) scale(.88)}
  18%{opacity:1;transform:translate(-128px,-38px) scale(.94)}
  42%{opacity:1;transform:translate(-72px,-118px) scale(.98)}
  68%{opacity:1;transform:translate(18px,-152px) scale(1)}
  100%{opacity:1;transform:translate(118px,-118px) scale(1)}}
@keyframes dn-sunSet{0%{opacity:1;transform:translate(118px,-118px)}
  45%{opacity:1;transform:translate(140px,-52px) scale(.97)}
  78%{opacity:1;transform:translate(148px,8px) scale(.93)}
  100%{opacity:0;transform:translate(150px,52px) scale(.9)}}
@keyframes dn-sunBreath{0%,100%{filter:brightness(1)}50%{filter:brightness(1.09)}}
/* 月亮：满月带环形山纹理+柔光晕，弧线升起 */
.dn-moon{position:absolute;left:50%;top:58%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:50%;
  background:
    radial-gradient(circle at 36% 34%,rgba(190,200,225,.55) 0 6px,transparent 7px),
    radial-gradient(circle at 62% 58%,rgba(190,200,225,.45) 0 8px,transparent 9px),
    radial-gradient(circle at 48% 72%,rgba(190,200,225,.4) 0 4px,transparent 5px),
    radial-gradient(circle at 70% 30%,rgba(190,200,225,.35) 0 3px,transparent 4px),
    radial-gradient(circle at 40% 38%,#ffffff 0%,#eef1fb 55%,#d7def2 100%);
  box-shadow:0 0 26px 8px rgba(220,230,255,.75),0 0 80px 36px rgba(180,200,255,.32),0 0 160px 80px rgba(150,175,255,.16);
  opacity:0}
.dn-scene.dn-to-night .dn-moon{animation:dn-moonRise 1.45s cubic-bezier(.25,.75,.3,1) .12s both}
.dn-scene.dn-to-day .dn-moon{animation:dn-moonSet .8s cubic-bezier(.4,.2,.6,1) both}
/* 月亮同为左升右落顺时针弧线，与太阳轨迹方向一致 */
@keyframes dn-moonRise{0%{opacity:0;transform:translate(-142px,42px) scale(.88)}
  18%{opacity:1;transform:translate(-128px,-34px) scale(.94)}
  42%{opacity:1;transform:translate(-70px,-108px) scale(.98)}
  68%{opacity:1;transform:translate(20px,-140px) scale(1)}
  100%{opacity:1;transform:translate(118px,-108px) scale(1)}}
@keyframes dn-moonSet{0%{opacity:1;transform:translate(118px,-108px)}
  45%{opacity:1;transform:translate(140px,-46px) scale(.97)}
  78%{opacity:1;transform:translate(148px,10px) scale(.93)}
  100%{opacity:0;transform:translate(150px,48px) scale(.9)}}

/* 云层：SVG云形三层视差+染光，颜色随天色 */
.dn-cloud{position:absolute;opacity:0;filter:blur(1px)}
.dn-cloud svg{display:block;overflow:visible}
.dn-cloud path{transition:fill 1s ease}
.dn-scene.dn-to-day .dn-cloud{animation:dn-cloudIn 1.5s ease both}
.dn-scene.dn-to-night .dn-cloud{animation:dn-cloudIn 1.5s ease both}
@keyframes dn-cloudIn{0%{opacity:0}30%{opacity:var(--co,.9)}100%{opacity:var(--co,.9)}}
.dn-c-far{top:13%;left:4%;--co:.45;animation:cloudDriftFar 1.75s linear both}
.dn-c-mid{top:24%;right:2%;--co:.6}
.dn-c-near{top:35%;left:-3%;--co:.75}
.dn-scene.dn-to-day .dn-c-far{animation:dn-cloudIn 1.5s ease both,dn-driftR 1.75s linear both}
.dn-scene.dn-to-night .dn-c-far{animation:dn-cloudIn 1.5s ease both,dn-driftR 1.75s linear both}
.dn-scene.dn-to-day .dn-c-mid{animation:dn-cloudIn 1.5s ease both,dn-driftL 1.75s linear both}
.dn-scene.dn-to-night .dn-c-mid{animation:dn-cloudIn 1.5s ease both,dn-driftL 1.75s linear both}
.dn-scene.dn-to-day .dn-c-near{animation:dn-cloudIn 1.5s ease both,dn-driftR2 1.75s linear both}
.dn-scene.dn-to-night .dn-c-near{animation:dn-cloudIn 1.5s ease both,dn-driftR2 1.75s linear both}
@keyframes dn-driftR{from{transform:translateX(0)}to{transform:translateX(22px)}}
@keyframes dn-driftL{from{transform:translateX(0)}to{transform:translateX(-30px)}}
@keyframes dn-driftR2{from{transform:translateX(0)}to{transform:translateX(46px)}}
.dn-cloud .dn-body{fill:#ffffff}.dn-cloud .dn-shade{fill:#dbe9f7}.dn-cloud .dn-rim{fill:#ffe9c4}
.dn-scene.dn-to-night .dn-cloud .dn-body{fill:#8d97c4}.dn-scene.dn-to-night .dn-cloud .dn-shade{fill:#5d679c}.dn-scene.dn-to-night .dn-cloud .dn-rim{fill:#e8a58e}
.dn-scene.dn-to-day .dn-cloud .dn-body{fill:#ffffff}.dn-scene.dn-to-day .dn-cloud .dn-shade{fill:#dbe9f7}.dn-scene.dn-to-day .dn-cloud .dn-rim{fill:#ffe9c4}

/* 远山两层剪影随天色 */
.dn-mountains{position:absolute;left:0;right:0;top:calc(58% - 44px);height:46px}
.dn-mountains path{transition:fill 1.1s ease}
.dn-scene.dn-to-night .dn-m-back{fill:#3a4478}.dn-scene.dn-to-night .dn-m-front{fill:#232c58}
.dn-scene.dn-to-day .dn-m-back{fill:#8fb0d8}.dn-scene.dn-to-day .dn-m-front{fill:#5f84b8}

/* 海面光柱反光细纹：分段横纹闪烁流动 */
.dn-glitter{position:absolute;top:58%;height:42%;width:120px;margin-left:-60px;opacity:0;
  -webkit-mask-image:linear-gradient(180deg,#000 0%,transparent 96%);
  mask-image:linear-gradient(180deg,#000 0%,transparent 96%)}
.dn-glitter i{position:absolute;left:50%;height:2px;border-radius:2px;transform:translateX(-50%);
  animation:dn-glit .9s ease-in-out infinite alternate}
@keyframes dn-glit{from{opacity:.25}to{opacity:1}}
.dn-glitter-sun{left:50%}
.dn-glitter-sun i{background:linear-gradient(90deg,transparent,rgba(255,240,190,.95),transparent);
  box-shadow:0 0 8px 1px rgba(255,225,150,.7)}
.dn-glitter-moon{left:50%}
.dn-glitter-moon i{background:linear-gradient(90deg,transparent,rgba(232,240,255,.95),transparent);
  box-shadow:0 0 8px 1px rgba(200,218,255,.7)}
/* 光柱跟随天体左升右落横移 */
.dn-scene.dn-to-day .dn-glitter-sun{animation:dn-glitterTrack 1.45s cubic-bezier(.25,.75,.3,1) .08s both}
.dn-scene.dn-to-night .dn-glitter-moon{animation:dn-glitterTrack 1.45s cubic-bezier(.25,.75,.3,1) .12s both}
@keyframes dn-glitterTrack{0%{opacity:0;transform:translateX(-142px)}
  30%{opacity:.85;transform:translateX(-104px)}
  68%{opacity:1;transform:translateX(18px)}
  100%{opacity:1;transform:translateX(118px)}}
/* 全海面细波纹 */
.dn-ripples{position:absolute;left:0;right:0;top:58%;bottom:0;opacity:.55;
  background:
    repeating-linear-gradient(180deg,transparent 0 13px,rgba(255,255,255,.14) 13px 14px,transparent 14px 27px),
    repeating-linear-gradient(180deg,transparent 0 41px,rgba(255,255,255,.08) 41px 42px,transparent 42px 83px);
  animation:dn-rippleMove 2.8s linear infinite}
@keyframes dn-rippleMove{from{background-position:0 0,0 0}to{background-position:0 27px,0 83px}}
.dn-wave-glow{position:absolute;left:0;right:0;top:58%;height:44px;opacity:0;
  background:linear-gradient(180deg,rgba(255,255,255,.35),transparent)}
.dn-scene.dn-to-day .dn-wave-glow,.dn-scene.dn-to-night .dn-wave-glow{animation:dn-fadeIn 1.1s ease .3s both}

/* 灯塔剪影+入夜灯光束扫海面 */
.dn-lighthouse{position:absolute;right:7%;top:calc(58% - 74px);opacity:0}
.dn-scene.dn-to-day .dn-lighthouse,.dn-scene.dn-to-night .dn-lighthouse{animation:dn-fadeIn .9s ease .15s both}
.dn-lighthouse .dn-tower{fill:#2c3757;transition:fill 1s}
.dn-scene.dn-to-day .dn-lighthouse .dn-tower{fill:#4a5d8a}
.dn-lighthouse .dn-lamp{fill:#ffe9a8;opacity:.25}
.dn-scene.dn-to-night .dn-lighthouse .dn-lamp{animation:dn-lampOn .8s ease .7s both}
@keyframes dn-lampOn{from{opacity:.25}to{opacity:1}}
.dn-beam{position:absolute;right:calc(7% + 9px);top:calc(58% - 70px);width:190px;height:34px;opacity:0;
  transform-origin:100% 50%;transform:rotate(9deg);
  background:linear-gradient(270deg,rgba(255,240,190,.55),rgba(255,240,190,.12) 60%,transparent);
  clip-path:polygon(100% 42%,0 0,0 100%,100% 58%);filter:blur(2px)}
.dn-scene.dn-to-night .dn-beam{animation:dn-beamSweep 1.6s ease-in-out .65s both}
@keyframes dn-beamSweep{0%{opacity:0;transform:rotate(14deg)}30%{opacity:1}
  70%{opacity:1;transform:rotate(2deg)}100%{opacity:.85;transform:rotate(7deg)}}
/* 小船剪影+倒影+轻晃 */
.dn-boat-wrap{position:absolute;left:16%;top:calc(58% - 17px);opacity:0}
.dn-scene.dn-to-day .dn-boat-wrap,.dn-scene.dn-to-night .dn-boat-wrap{animation:dn-fadeIn .9s ease .2s both}
.dn-boat{animation:dn-boatBob 2.2s ease-in-out infinite alternate;transform-origin:50% 90%}
@keyframes dn-boatBob{from{transform:rotate(-1.6deg) translateY(0)}to{transform:rotate(1.6deg) translateY(1.5px)}}
.dn-boat .dn-hull{fill:#26304f}.dn-boat .dn-sail{fill:#3c4a75}.dn-boat .dn-sail2{fill:#54679c}
.dn-scene.dn-to-day .dn-boat .dn-hull{fill:#3a4a73}.dn-scene.dn-to-day .dn-boat .dn-sail{fill:#5a6fa8}.dn-scene.dn-to-day .dn-boat .dn-sail2{fill:#7d94c4}
.dn-boat-reflect{transform:scaleY(-1);opacity:.28;filter:blur(1.5px);margin-top:2px}

/* 光粒自海平面上浮 */
.dn-particles{position:absolute;left:0;right:0;top:30%;height:30%}
.dn-particles i{position:absolute;border-radius:50%;opacity:0;
  background:radial-gradient(circle,#fff8e0,rgba(255,230,170,0) 70%)}
.dn-scene.dn-to-day .dn-particles i,.dn-scene.dn-to-night .dn-particles i{animation:dn-particleUp 1.5s ease-out both}
@keyframes dn-particleUp{0%{opacity:0;transform:translate(0,26px) scale(.6)}
  35%{opacity:.95}100%{opacity:0;transform:translate(var(--px,10px),-64px) scale(1.15)}}
/* 地平线细亮线+光晕 */
.dn-horizon{position:absolute;left:0;right:0;top:58%;height:2px;opacity:0;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.9) 30%,#fff 50%,rgba(255,255,255,.9) 70%,transparent);
  box-shadow:0 0 22px 6px rgba(255,240,210,.55)}
.dn-scene.dn-to-day .dn-horizon,.dn-scene.dn-to-night .dn-horizon{animation:dn-horizonArc 1.6s ease both}
@keyframes dn-horizonArc{0%{opacity:0}30%{opacity:1}75%{opacity:1}100%{opacity:.55}}
@media (prefers-reduced-motion:reduce){.dn-scene{display:none!important}}
</style>
