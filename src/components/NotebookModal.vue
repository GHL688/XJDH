<script setup lang="ts">
import { ref, watch } from 'vue'
import FeedbackModal from './FeedbackModal.vue'
import { apiBase } from '../api/client'
// 星聚笔记：旧站 main.js loadNotebookData，GET /notebook，骨架 5 条、按 numid 升序、
// 空/失败文案与旧站一致；无本地存储（数据在后端）
const props = defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()
const state = ref<'loading' | 'ok' | 'empty' | 'error'>('loading')
const items = ref<any[]>([]); const errMsg = ref('')
let seq = 0
async function load() {
  const my = ++seq
  state.value = 'loading'
  try {
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 8000)
    const r = await fetch(`${apiBase()}/notebook`, { signal: ctrl.signal }); clearTimeout(t)
    const d = await r.json()
    if (my !== seq) return
    items.value = (d.items || []).slice().sort((a: any, b: any) => a.numid - b.numid)
    state.value = items.value.length ? 'ok' : 'empty'
  } catch (e: any) {
    if (my !== seq) return
    errMsg.value = e?.message || '网络错误'; state.value = 'error'
  }
}
watch(() => props.open, v => { if (v) load() }, { immediate: true })
</script>
<template>
<FeedbackModal :open="open" :max-width="520" max-height="75vh" @close="$emit('close')">
  <template #title><svg class="ui-svg ui-nib" viewBox="0 0 24 24" aria-hidden="true"><path d="m19 5-9.5 9.5L5 19l.5-4.5L15 5z"/><path d="m15 5 4 4M5 19c2 .5 5-.5 7-2.5"/></svg>星聚笔记</template>
  <div class="notebook-list">
    <template v-if="state === 'loading'"><div v-for="i in 5" :key="i" class="skeleton-notebook-item"></div></template>
    <div v-else-if="state === 'empty'" class="empty">暂无笔记记录<br><small style="color:var(--text-2)">请稍后刷新页面或联系管理员</small></div>
    <div v-else-if="state === 'error'" class="error">加载失败：{{ errMsg }}<br><small>可尝试刷新页面</small></div>
    <div v-else v-for="item in items" :key="item.numid" class="notebook-item">
      <div class="notebook-header">
        <span class="notebook-id num">#{{ item.numid }}</span>
        <span class="notebook-time"><i class="far fa-calendar-alt"></i> {{ item.time || '--' }}</span>
      </div>
      <div class="notebook-title">{{ (item.title || '').trim() }}</div>
      <div class="notebook-content">{{ (item.words || '').trim() }}</div>
    </div>
  </div>
</FeedbackModal>
</template>
<style scoped>
.notebook-list{display:flex;flex-direction:column;gap:8px}
.notebook-item{background:var(--bg-2);border-radius:6px;padding:10px;border:1px solid var(--border)}
.notebook-item:hover{border-color:var(--primary)}
.notebook-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
.notebook-id{font-size:10px;padding:1px 6px;background:var(--bg-card);border-radius:12px;color:var(--text-2)}
.notebook-time{font-size:10px;color:var(--text-2)}
.notebook-title{font-size:13px;font-weight:700;margin-bottom:6px;color:var(--text-1)}
.notebook-content{font-size:12px;line-height:1.5;padding:8px;background:var(--bg-card);border-radius:4px;color:var(--text-2);white-space:pre-line;word-break:break-word}
.skeleton-notebook-item{height:86px;border-radius:6px;background:var(--bg-2);position:relative;overflow:hidden;flex:none}
.skeleton-notebook-item::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);animation:shimmer 1.4s infinite}
@keyframes shimmer{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
.empty,.error{text-align:center;padding:20px 0;color:var(--text-2);font-size:13px}
</style>
