<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
const props = defineProps<{ open: boolean; title: string; hideClose?: boolean; centerTitle?: boolean }>()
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
        <div class="head" :class="{center:centerTitle}"><strong>{{ title }}</strong><button v-if="!hideClose" class="x" aria-label="关闭" @click="$emit('close')">✕</button></div>
        <slot />
      </div>
    </div>
  </Transition>
</Teleport>
</template>
<style scoped>
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:10000;padding:16px}
.panel{background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:18px;box-shadow:0 18px 48px rgba(12,14,22,.18);will-change:transform;padding:20px;max-width:440px;box-sizing:border-box;width:100%}
.head.center{justify-content:center}.head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}.head strong{font-size:16px;color:var(--text-1)}
.x{position:relative;background:none;border:none;cursor:pointer;color:var(--text-2);font-size:15px;padding:4px;line-height:1}.x::after{content:'';position:absolute;inset:-10px}
.modal-enter-active{transition:opacity var(--modal-in) var(--modal-ease-out)}
.modal-leave-active{transition:opacity var(--modal-out) var(--modal-ease-in)}
.modal-enter-active .panel{transition:transform var(--modal-in) var(--modal-ease-out),opacity var(--modal-in) var(--modal-ease-out);will-change:transform}
.modal-leave-active .panel{transition:transform var(--modal-out) var(--modal-ease-in),opacity var(--modal-out) var(--modal-ease-in);will-change:transform}
.modal-enter-from .panel,.modal-leave-to .panel{transform:scale(.9);opacity:0}
.modal-enter-from,.modal-leave-to{opacity:0}
</style>
