<script setup lang="ts">
import { ref, watch } from 'vue'
import AppModal from './AppModal.vue'
import TurnstileBox from './TurnstileBox.vue'
import { apiBase, type Site } from '../api/client'
import { useUiStore } from '../stores/ui'
// 死链反馈确认弹窗：Turnstile 验证通过前确认按钮置灰不可点，通过后激活
const props = defineProps<{ site: Site | null }>()
const emit = defineEmits<{ close: []; reported: [Site] }>()
const ui = useUiStore()
const submitting = ref(false)
const verified = ref(false)
const tsBox = ref<InstanceType<typeof TurnstileBox> | null>(null)
watch(() => props.site, () => { verified.value = false })
async function confirm() {
  if (!props.site || submitting.value || !verified.value) return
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
<AppModal :open="!!site" title="确认反馈" hide-close center-title @close="emit('close')">
  <div class="report-body">
    <p v-if="site" class="text">确定已失效「<strong>{{ site.title }}</strong>」吗？</p>
    <p class="hint" :class="{ ok: verified }">{{ verified ? '验证通过，可以确认反馈' : '完成人机验证后可确认反馈' }}</p>
    <TurnstileBox ref="tsBox" size="compact" :active="!!site" @verified="verified = $event" />
    <div class="buttons">
      <button type="button" class="btn cancel" @click="emit('close')">取消</button>
      <button type="button" class="btn primary" :class="{ ready: verified && !submitting }" :disabled="!verified || submitting" @click="confirm">{{ submitting ? '提交中…' : '确认反馈' }}</button>
    </div>
  </div>
</AppModal>
</template>
<style scoped>
.report-body{display:flex;flex-direction:column}
.text{margin:2px 0 0;font-size:15px;line-height:1.6;color:var(--text-1);text-align:center;word-break:break-all}
.text strong{font-weight:800;color:#e5484d}:global(.dark .text strong){color:#ff8589}
.hint{margin:6px 0 0;font-size:12px;color:var(--text-2);text-align:center;transition:color .2s}
.hint.ok{color:#0a9d6e}
:global(.dark .hint.ok){color:#34d399}
.buttons{display:flex;gap:10px;max-width:300px;margin-left:auto;margin-right:auto;width:100%;margin-top:4px}
.btn{flex:1;display:inline-flex;align-items:center;justify-content:center;line-height:1;height:36px;border:1px solid var(--border);background:var(--bg-2);color:var(--text-1);border-radius:999px;padding:0 18px;font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;transition:transform .16s cubic-bezier(.22,1.2,.36,1),background .2s,color .2s,box-shadow .2s,filter .16s;-webkit-tap-highlight-color:transparent}
.btn.primary{background:var(--bg-2);border-color:var(--border);color:var(--text-2);cursor:not-allowed;box-shadow:none}
.btn.primary.ready{background:var(--capsule);border-color:var(--capsule);color:#fff;cursor:pointer;box-shadow:0 4px 12px rgba(85,120,242,.35)}
.btn:not(:disabled):hover{transform:translateY(-1px);filter:brightness(1.04)}
.btn:not(:disabled):active{transform:scale(.97)}
.btn:focus-visible{outline:2px solid var(--capsule);outline-offset:2px}
.btn:disabled{opacity:1}
@media(max-width:420px){.btn{height:36px;font-size:13px}}
@media(prefers-reduced-motion:reduce){.btn{transition:none}.btn:not(:disabled):hover,.btn:not(:disabled):active{transform:none}}
</style>
