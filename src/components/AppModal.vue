<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
const props = defineProps<{ open: boolean; title: string }>()
const emit = defineEmits<{ close: [] }>()
function onKey(e: KeyboardEvent) { if (e.key === 'Escape' && props.open) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>
<template>
<Teleport to="body">
  <Transition name="modal">
    <div v-if="open" class="overlay" @click.self="$emit('close')">
      <div class="panel glass" role="dialog" aria-modal="true">
        <div class="head"><strong>{{ title }}</strong><button class="x" aria-label="关闭" @click="$emit('close')">✕</button></div>
        <slot />
      </div>
    </div>
  </Transition>
</Teleport>
</template>
<style scoped>
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:10000;padding:16px}
.panel{background:var(--glass-bg);backdrop-filter:var(--glass-blur);-webkit-backdrop-filter:var(--glass-blur);border:1px solid var(--glass-border);border-radius:var(--radius-lg);will-change:transform;padding:18px;max-width:480px;width:100%}
.head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.x{background:none;border:none;cursor:pointer;color:var(--text-2);font-size:15px}
.modal-enter-active,.modal-leave-active{transition:opacity .28s ease}
.modal-enter-active .panel,.modal-leave-active .panel{transition:transform .32s cubic-bezier(.2,.9,.4,1.1),opacity .28s ease}
.modal-enter-from .panel,.modal-leave-to .panel{transform:scale(.85);opacity:0}
.modal-enter-from,.modal-leave-to{opacity:0}
</style>
