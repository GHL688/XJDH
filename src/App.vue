<template>
<a class="skip-link" href="#main">跳到主要内容</a>
<div v-if="crashed" class="crash-box" role="alert">
  <p>页面出了点问题</p>
  <button type="button" @click="reload">刷新页面</button>
</div>
<RouterView v-else />
<DayNightScene />
</template>
<script setup lang="ts">
import { onMounted, onErrorCaptured, ref, watch } from 'vue'
import DayNightScene from './components/DayNightScene.vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const crashed = ref(false)
function reload() { window.location.reload() }
// 全局错误兜底：组件崩了显示刷新提示，不整页白屏
onErrorCaptured((err) => { console.error('[xjdh] component error', err); crashed.value = true; return false })
// 兜底：客户端跳到无 Vue 路由的静态旧页（如旧缓存侧栏的烟花/2048）时整页加载，避免白板
function healUnmatched() {
  if (typeof window === 'undefined') return
  if (route.matched.length === 0 && route.path.startsWith('/pages/')) {
    // .html 直访先去掉扩展名走 Vue 路由，避免整页跳转到同一 .html 死循环
    const target = route.path.endsWith('.html') ? route.fullPath.replace(/\.html(?=$|[?#])/, '') : route.fullPath
    if (target !== route.fullPath || !route.path.endsWith('.html')) window.location.replace(target)
  }
}
watch(() => route.fullPath, healUnmatched)
onMounted(() => { (window as any).__xjdhMounted = true; healUnmatched() })
</script>
<style scoped>
.crash-box{min-height:60vh;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;color:var(--text-1);font-size:15px;padding:24px;text-align:center}
.crash-box button{padding:9px 22px;border:none;border-radius:999px;background:var(--primary);color:#fff;font-size:14px;cursor:pointer}
</style>
