<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
// 旧站 .feedback-modal 通用弹窗壳（style.css）：遮罩 blur、scale .95→1、顶距 50px
// keepAlive：首次打开后只隐藏不销毁 DOM（评论等第三方挂载内容关闭再开不能丢）
const props = withDefaults(defineProps<{ open: boolean; maxWidth?: number; maxHeight?: string; keepAlive?: boolean }>(), { maxWidth: 540, maxHeight: '100%', keepAlive: false })
const everOpened = ref(false)
watch(() => props.open, v => { if (v) everOpened.value = true }, { immediate: true })
const emit = defineEmits<{ close: [] }>()
function onKey(e: KeyboardEvent) { if (e.key === 'Escape' && props.open) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>
<template>
<Teleport to="body">
  <Transition name="fb">
    <div v-if="open || (keepAlive && everOpened)" v-show="open" class="feedback-modal" @click.self="emit('close')">
      <div class="feedback-modal-content" role="dialog" aria-modal="true" :style="{ maxWidth: maxWidth + 'px', maxHeight }">
        <div class="feedback-modal-header">
          <h3><slot name="title" /></h3>
          <button class="feedback-modal-close" aria-label="关闭" @click="emit('close')">&times;</button>
        </div>
        <div class="feedback-modal-body"><slot /></div>
      </div>
    </div>
  </Transition>
</Teleport>
</template>
<style scoped>
.feedback-modal{position:fixed;inset:0;background:rgba(15,23,42,.4);z-index:10000;display:flex;align-items:center;justify-content:center;padding:50px 12px 12px;box-sizing:border-box}
.feedback-modal-content{background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.12);width:100%;display:flex;flex-direction:column;overflow:hidden}
.feedback-modal-header{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1px solid var(--border);color:var(--text-1);flex-shrink:0}
.feedback-modal-header h3{font-size:13px;font-weight:600;display:flex;align-items:center;margin:0;min-width:0}
.feedback-modal-header h3 :deep(.ui-svg){width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:-4px;flex:none;margin-right:6px}
.feedback-modal-header h3 :deep(i){margin-right:6px;font-size:14px}
.feedback-modal-close{width:26px;height:26px;border-radius:50%;background:var(--bg-2);border:none;color:var(--text-2);font-size:14px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}
.feedback-modal-body{padding:16px;overflow:hidden;flex:1;display:flex;flex-direction:column;min-height:0}
.feedback-modal-body>:deep(*){flex:1;overflow-y:auto;overflow-x:hidden;min-height:0}
.feedback-modal-body>:deep(*)::-webkit-scrollbar{width:4px}
.feedback-modal-body>:deep(*)::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}
.fb-enter-active{transition:opacity var(--modal-in) var(--modal-ease-out)}
.fb-leave-active{transition:opacity var(--modal-out) var(--modal-ease-in)}
.fb-enter-active .feedback-modal-content{transition:transform var(--modal-in) var(--modal-ease-out),opacity var(--modal-in) var(--modal-ease-out);will-change:transform}
.fb-leave-active .feedback-modal-content{transition:transform var(--modal-out) var(--modal-ease-in),opacity var(--modal-out) var(--modal-ease-in);will-change:transform}
.fb-enter-from,.fb-leave-to{opacity:0}
.fb-enter-from .feedback-modal-content,.fb-leave-to .feedback-modal-content{transform:scale(.9);opacity:0}
</style>
