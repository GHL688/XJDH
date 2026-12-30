<script setup lang="ts">
// 旧站分类按钮：激活态由父级液体胶囊指示器垫底（#5578f2），文字变白；
// 子分类计数徽标仅激活时显示，镂空白底 + 浅红数字
defineProps<{ label: string; count?: number; active?: boolean }>()
defineEmits<{ select: [] }>()
</script>
<template>
<button type="button" class="level-btn" :class="{ active }" @click="$emit('select')">
  <span class="level-btn-text">{{ label }}</span><span v-if="active && count" class="level-btn-count num">{{ count }}</span>
</button>
</template>
<style scoped>
.level-btn{flex:0 0 auto;padding:6px;font-size:12px;line-height:16px;border:none;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:999px;position:relative;z-index:2;color:var(--text-1);display:inline-flex;align-items:center;transition:color .25s,background .2s,transform .18s cubic-bezier(.34,1.4,.64,1);font-family:inherit}
.level-btn:hover{background:rgba(67,97,238,.08)}
.level-btn:active{transform:scale(.94)}
@media(prefers-reduced-motion:reduce){.level-btn:active{transform:none}}
.level-btn.active{color:#fff;font-weight:700}
.level-btn.active:hover{background:transparent}
.level-btn-count{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-left:5px;padding:0 5px;min-width:18px;height:16px;box-sizing:border-box;border-radius:999px;background:var(--bg-card,#fff);border:none;box-shadow:inset 0 1px 3px rgba(12,14,22,.28),inset 0 -1px 0 rgba(255,255,255,.35);color:#f87171;font-size:10px;font-weight:600;font-variant-numeric:tabular-nums;text-align:center;line-height:1}
</style>
