<script setup lang="ts">
// 找表情包：由旧站 pages/tools/找表情包.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "找表情包 - 星聚导航", meta: [{ name: 'description', content: "找表情包：表情包搜索下载，斗图必备，热门表情一键保存。" }, { property: 'og:title', content: "找表情包 - 星聚导航" }, { property: 'og:description', content: "找表情包：表情包搜索下载，斗图必备，热门表情一键保存。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/找表情包" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/找表情包" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"找表情包\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/找表情包\", \"description\": \"找表情包：表情包搜索下载，斗图必备，热门表情一键保存。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "<p>已合并到<a href=\"表情包制作\">找表情包</a>，正在跳转…</p>"
const scripts: {src?:string,code?:string}[] = [{"code": "location.replace('表情包制作')"}]
onMounted(async () => {
  // Vue 挂载时 DOMContentLoaded 可能已触发，旧脚本挂的初始化回调会永远等不到，补发一次
  const origAdd = document.addEventListener.bind(document)
  if (document.readyState !== 'loading') {
    document.addEventListener = ((type: string, fn: unknown, opts?: unknown) => {
      if (type === 'DOMContentLoaded' && typeof fn === 'function') { queueMicrotask(() => (fn as (e: Event) => void)(new Event('DOMContentLoaded'))); return }
      return (origAdd as (t: string, f: unknown, o?: unknown) => void)(type, fn, opts)
    }) as typeof document.addEventListener
  }
  for (const s of scripts) {
    await new Promise<void>((res) => {
      const el = document.createElement('script')
      if (s.src) { el.src = s.src; el.onload = () => res(); el.onerror = () => res() }
      else { el.src = URL.createObjectURL(new Blob([s.code || ''], { type: 'text/javascript' })); el.onload = () => res(); el.onerror = () => res() }
      document.body.appendChild(el)
    })
  }
  document.addEventListener = origAdd
})
</script>
<template>
<div class="tool-page" v-html="bodyHtml"></div>
</template>
<style scoped>

</style>
