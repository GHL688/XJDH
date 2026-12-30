<script setup lang="ts">
// 找表情包：由旧站 pages/tools/找表情包.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "找表情包 - 星聚导航", meta: [{ name: 'description', content: "" }] })
const bodyHtml = "<p>已合并到<a href=\"表情包制作\">找表情包</a>，正在跳转…</p>"
const scripts: {src?:string,code?:string}[] = [{"code": "location.replace('表情包制作')"}]
onMounted(async () => {
  for (const s of scripts) {
    await new Promise<void>((res) => {
      const el = document.createElement('script')
      if (s.src) { el.src = s.src; el.onload = () => res(); el.onerror = () => res() }
      else { el.textContent = s.code || '' }
      document.body.appendChild(el)
      if (!s.src) res()
    })
  }
})
</script>
<template>
<div class="tool-page" v-html="bodyHtml"></div>
</template>
<style scoped>

</style>
