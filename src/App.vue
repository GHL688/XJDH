<template><RouterView /></template>
<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
// 兜底：客户端跳到无 Vue 路由的静态旧页（如旧缓存侧栏的烟花/2048）时整页加载，避免白板
function healUnmatched() {
  if (typeof window === 'undefined') return
  if (route.matched.length === 0 && route.path.startsWith('/pages/')) {
    window.location.replace(route.fullPath)
  }
}
watch(() => route.fullPath, healUnmatched)
onMounted(() => { (window as any).__xjdhMounted = true; healUnmatched() })
</script>
