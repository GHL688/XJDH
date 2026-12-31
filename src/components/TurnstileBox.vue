<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { loadTurnstile, TURNSTILE_SITEKEY } from './turnstile'
// active=true（弹窗已显示）后才渲染验证框，规避历史 bug：弹窗动效/隐藏状态下渲染不出框
const props = defineProps<{ active: boolean; size?: 'normal'|'compact'|'flexible' }>()
const emit = defineEmits<{ verified: [boolean] }>()
function setToken(t: string) { token = t; emit('verified', !!t) }
const box = ref<HTMLElement | null>(null)
const error = ref('')
let widgetId: string | null = null
let token = ''
async function render() {
  error.value = ''
  try { await loadTurnstile() } catch { error.value = '人机验证加载失败（脚本被拦截）'; return }
  if (!props.active || !box.value) return
  const ts = (window as any).turnstile
  if (widgetId !== null) { setToken(''); try { ts.reset(widgetId) } catch {} return }
  widgetId = ts.render(box.value, {
    sitekey: TURNSTILE_SITEKEY,
    appearance: 'always',
    size: props.size || 'normal',
    theme: 'auto',
    callback: (t: string) => { error.value=''; setToken(t) },
    'expired-callback': () => { setToken('') },
    'error-callback': (code: string) => { setToken(''); error.value = '人机验证出错：' + code },
  })
}
watch(() => props.active, async (v) => {
  if (!v) { setToken(''); return }
  await nextTick()
  requestAnimationFrame(() => { if (props.active) render() })
}, { immediate: true })
onBeforeUnmount(() => {
  if (widgetId !== null) { try { (window as any).turnstile?.remove(widgetId) } catch {} widgetId = null }
})
defineExpose({
  getToken: () => token,
  reset: () => { setToken(''); if (widgetId !== null) { try { (window as any).turnstile?.reset(widgetId) } catch {} } },
})
</script>
<template>
<div class="ts-wrap"><div ref="box" class="ts-box"></div><p v-if="error" class="ts-err">{{ error }}</p></div>
</template>
<style scoped>
.ts-wrap{margin:10px auto;width:min(300px,100%);height:65px;min-height:65px;max-height:65px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.ts-box{display:flex;justify-content:center;align-items:center;width:300px;max-width:100%;height:65px;max-height:65px;overflow:hidden}
.ts-box :deep(iframe){max-width:100%!important;max-height:65px!important}
.ts-err{color:#ef4444;font-size:12px;margin-top:6px}
</style>
