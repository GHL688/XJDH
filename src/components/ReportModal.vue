<script setup lang="ts">
import { ref } from 'vue'
import AppModal from './AppModal.vue'
import TurnstileBox from './TurnstileBox.vue'
import { apiBase, type Site } from '../api/client'
import { useUiStore } from '../stores/ui'
// 死链反馈确认弹窗：Turnstile 弹窗显示后再渲染，token 带入 /report-dead-link
const props = defineProps<{ site: Site | null }>()
const emit = defineEmits<{ close: []; reported: [Site] }>()
const ui = useUiStore()
const submitting = ref(false)
const tsBox = ref<InstanceType<typeof TurnstileBox> | null>(null)
async function confirm() {
  if (!props.site || submitting.value) return
  submitting.value = true
  try {
    const r = await fetch(`${apiBase()}/report-dead-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: props.site.url, title: props.site.title, turnstileToken: tsBox.value?.getToken() || '' }),
    })
    if (r.ok) {
      ui.showToast('已反馈，管理员将处理')
      emit('reported', props.site); emit('close')
    } else {
      const d = await r.json().catch(() => ({}))
      ui.showToast(d.error || '反馈失败'); tsBox.value?.reset()
    }
  } catch { ui.showToast('网络错误'); tsBox.value?.reset() }
  finally { submitting.value = false }
}
</script>
<template>
<AppModal :open="!!site" title="确认反馈" @close="emit('close')">
  <p v-if="site" class="text">确定已失效「<strong>{{ site.title }}</strong>」吗？</p>
  <TurnstileBox ref="tsBox" :active="!!site" />
  <div class="buttons">
    <button type="button" class="btn" @click="emit('close')">取消</button>
    <button type="button" class="btn primary" :disabled="submitting" @click="confirm">{{ submitting ? '提交中…' : '确认反馈' }}</button>
  </div>
</AppModal>
</template>
<style scoped>
.text{font-size:14px;color:var(--text-1)}
.buttons{display:flex;justify-content:space-between;align-items:center;margin-top:6px}
.btn{border:1px solid var(--border);background:var(--bg-card);color:var(--text-1);border-radius:999px;padding:8px 18px;cursor:pointer}
.btn.primary{background:var(--capsule);border-color:var(--capsule);color:#fff}
.btn:disabled{opacity:.6}
</style>
