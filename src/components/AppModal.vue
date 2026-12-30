<script setup lang="ts">
defineProps<{ open: boolean; title: string }>()
defineEmits<{ close: [] }>()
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
.panel{background:var(--bg-card);border-radius:var(--radius-lg);padding:18px;max-width:480px;width:100%}
.head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.x{background:none;border:none;cursor:pointer;color:var(--text-2);font-size:15px}
.modal-enter-active,.modal-leave-active{transition:opacity var(--dur) var(--ease)}
.modal-enter-from,.modal-leave-to{opacity:0}
</style>
