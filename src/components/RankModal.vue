<script setup lang="ts">
import { ref, watch } from 'vue'
import FeedbackModal from './FeedbackModal.vue'
import { apiBase } from '../api/client'
// 访问排行榜：旧站 rank.js，GET /topclicks?limit=20，奖牌/名次、N次
const props = defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()
const state = ref<'loading' | 'ok' | 'empty' | 'error'>('loading')
const items = ref<any[]>([])
let seq = 0
async function load() {
  const my = ++seq; state.value = 'loading'
  try {
    const r = await fetch(`${apiBase()}/topclicks?limit=20`)
    if (!r.ok) throw new Error('请求失败')
    const d = await r.json()
    if (my !== seq) return
    items.value = Array.isArray(d) ? d : []
    state.value = items.value.length ? 'ok' : 'empty'
  } catch { if (my === seq) state.value = 'error' }
}
watch(() => props.open, v => { if (v) load() }, { immediate: true })
const medal = (i: number) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`
</script>
<template>
<FeedbackModal :open="open" :max-width="440" max-height="80vh" @close="$emit('close')">
  <template #title><svg class="ui-svg ui-trophy" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v3M8.5 20h7M12 17l-1.5 3h3z"/></svg>访问排行榜</template>
  <div>
    <div v-if="state === 'loading'" class="loading"><span class="spinner"></span> 加载中...</div>
    <div v-else-if="state === 'empty'" class="empty">📊 暂无排行数据</div>
    <div v-else-if="state === 'error'" class="error">❌ 加载失败，请稍后重试</div>
    <div v-else class="rank-list">
      <div v-for="(item, i) in items" :key="item.id ?? i" class="rank-item">
        <span class="rank-number num">{{ medal(i) }}</span>
        <a :href="item.url || '#'" target="_blank" rel="noopener noreferrer" class="rank-title">{{ item.title || '未命名' }}</a>
        <span class="rank-count num">{{ item.count || 0 }}次</span>
      </div>
    </div>
  </div>
</FeedbackModal>
</template>
<style scoped>
.rank-list{display:flex;flex-direction:column;gap:6px}
.rank-item{display:flex;align-items:center;gap:10px;padding:6px 10px;background:var(--bg-2);border-radius:6px}
.rank-number{font-size:14px;min-width:28px;text-align:center;color:var(--text-2);font-weight:700}
.rank-title{flex:1;font-size:12px;text-decoration:none;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rank-count{font-size:11px;color:var(--primary);background:rgba(67,97,238,.1);padding:2px 8px;border-radius:12px}
.loading,.empty,.error{text-align:center;padding:20px 0;color:var(--text-2);font-size:13px}
.spinner{display:inline-block;width:24px;height:24px;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin .8s linear infinite;vertical-align:-6px}
@keyframes spin{to{transform:rotate(360deg)}}
</style>
