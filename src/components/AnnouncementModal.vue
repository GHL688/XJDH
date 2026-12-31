<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import DOMPurify from 'dompurify'

// 旧站 announcement.js + announcement.css 逐项复刻：标题喇叭图标、重要提示红区、
// 更新内容、页脚日期+已查阅；富文本经 DOMPurify 消毒（旧站同款），彩色标签 HTML 原样互通
export interface Announcement { id: number; title?: string; content?: string; important?: string; date?: string; created_at?: number | string }
const props = defineProps<{ open: boolean; data: Announcement | null }>()
const emit = defineEmits<{ close: [] }>()

function sanitize(html: string): string {
  if (!html) return ''
  return DOMPurify.sanitize(html)
}
function decodeEntities(html: string): string {
  let out = html
  for (let i = 0; i < 2 && (out.includes('&lt;') || out.includes('&gt;')); i++) {
    const txt = document.createElement('textarea')
    txt.innerHTML = out
    out = txt.value
  }
  return out
}
const focusHtml = computed(() => props.data?.important?.trim() ? sanitize(props.data.important) : '')
const contentHtml = computed(() => {
  let html = decodeEntities(props.data?.content || '')
  if (html && !html.includes('<') && !html.includes('>')) {
    const lines = html.split('\n').map(l => l.trim()).filter(Boolean)
    if (lines.length) {
      const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      html = '<ul style="padding-left: 20px; margin: 0; list-style-type: disc;">' +
        lines.map(l => `<li style="margin-bottom: 6px;">${esc(l)}</li>`).join('') + '</ul>'
    }
  }
  return sanitize(html)
})
const dateText = computed(() => {
  const raw = props.data?.date || props.data?.created_at
  if (!raw) return ''
  const d = new Date(raw as any)
  return isNaN(d.getTime()) ? String(raw) : d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
})
function onKey(e: KeyboardEvent) { if (e.key === 'Escape' && props.open) emit('close') }
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>
<template>
<Teleport to="body">
  <Transition name="ann">
    <div v-if="open" class="announcement-modal-simple" @click.self="$emit('close')">
      <div class="announcement-modal-container" role="dialog" aria-modal="true" aria-label="公告">
        <div class="announcement-header">
          <h3 class="announcement-title">
            <i class="fas fa-bullhorn" style="color: var(--primary)"></i>
            <span>{{ data?.title || '系统公告' }}</span>
          </h3>
          <button class="announcement-close" aria-label="关闭公告" @click="$emit('close')"><i class="fas fa-times"></i></button>
        </div>
        <div class="announcement-body">
          <div v-if="focusHtml" class="focus-section"><p class="focus-content" v-html="focusHtml"></p></div>
          <div class="updates-section">
            <div class="updates-title">
              <i class="fas fa-sync-alt" style="color: #52c41a"></i>
              <span>更新内容</span>
            </div>
            <div class="ann-updates" v-html="contentHtml"></div>
          </div>
        </div>
        <div class="announcement-footer">
          <div class="announcement-date">
            <i class="far fa-calendar-alt"></i>
            <span>{{ dateText }}</span>
          </div>
          <button class="announcement-ack-btn" @click="$emit('close')">已查阅</button>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
</template>
<style scoped>
.announcement-modal-simple{position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.4);z-index:10002;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}
.announcement-modal-container{width:100%;max-width:420px;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.15);overflow:hidden;display:flex;flex-direction:column;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px)}
.ann-enter-active{transition:opacity var(--modal-in) var(--modal-ease-out)}
.ann-leave-active{transition:opacity var(--modal-out) var(--modal-ease-in)}
.ann-enter-active .announcement-modal-container{transition:transform var(--modal-in) var(--modal-ease-elastic),opacity var(--modal-in) var(--modal-ease-out);will-change:transform}
.ann-leave-active .announcement-modal-container{transition:transform var(--modal-out) var(--modal-ease-in),opacity var(--modal-out) var(--modal-ease-in);will-change:transform}
.ann-enter-from .announcement-modal-container,.ann-leave-to .announcement-modal-container{transform:scale(.9);opacity:0}
.announcement-header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid var(--border);color:var(--text-1)}
.announcement-title{display:flex;align-items:center;gap:6px;font-weight:600;font-size:14px;margin:0}
.announcement-title i{font-size:1rem}
.announcement-close{width:26px;height:26px;border-radius:50%;background:var(--bg-2);border:none;color:var(--text-2);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s;font-size:14px;padding:0;flex:none}
.announcement-close:hover{background:var(--border);color:var(--text-1)}
.announcement-body{padding:12px 16px;overflow-y:auto;flex:1}
.focus-section{background:rgba(239,68,68,.08);padding:10px;margin-bottom:12px;border-radius:6px;border-left:3px solid #ef4444}
:global(.dark .focus-section){background:rgba(239,68,68,.15)}
.focus-content{color:#ef4444;font-size:12px;line-height:1.5;margin:0}
.updates-section{margin-bottom:12px}
.updates-title{font-size:12px;font-weight:600;color:var(--text-1);margin-bottom:8px;display:flex;align-items:center;gap:4px}
.ann-updates,.focus-content{word-break:break-word}
.ann-updates{font-size:13px;color:var(--text-2);line-height:1.6}
.ann-updates :deep(img),.focus-content :deep(img){max-width:100%!important;height:auto!important;border-radius:4px;margin:4px 0}
.ann-updates :deep(ul),.focus-content :deep(ul){list-style-type:disc!important;padding-left:20px!important;margin-top:6px;margin-bottom:6px}
.ann-updates :deep(li),.focus-content :deep(li){margin-bottom:6px}
.ann-updates :deep(p),.focus-content :deep(p){margin-bottom:8px}
.ann-updates :deep(a),.focus-content :deep(a){color:var(--primary);text-decoration:none}
.ann-updates :deep(a:hover),.focus-content :deep(a:hover){text-decoration:underline}
.announcement-footer{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:var(--bg-2);border-top:1px solid var(--border)}
.announcement-date{color:var(--text-2);font-size:11px;display:flex;align-items:center;gap:4px}
.announcement-ack-btn{background:var(--primary);border:none;color:#fff;font-size:12px;font-weight:500;padding:6px 16px;border-radius:16px;cursor:pointer;transition:background .2s}
.announcement-ack-btn:hover{background:#5578f2}

:global(.dark .ann-updates li),:global(.dark .ann-updates p),:global(.dark .focus-content li){color:#d7dee9!important}
:global(.dark .ann-updates a),:global(.dark .focus-content a){color:#93a8ff!important}

</style>
