<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import FeedbackModal from './FeedbackModal.vue'
import TurnstileBox from './TurnstileBox.vue'
import { apiBase } from '../api/client'
import { useUiStore } from '../stores/ui'
// 投稿弹窗：按钮始终可点、漏填标红抖动聚焦、Turnstile 弹窗显示后再渲染、token 带入请求
// 本地键名兼容现版：submit_draft / submit_contact / device_id；无每日上限（后端 Turnstile+IP 限流）
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: []; submitted: [] }>()
const ui = useUiStore()
const url = ref(''); const title = ref(''); const icon = ref(''); const desc = ref(''); const contact = ref('')
const errors = ref<Record<string, boolean>>({})
const submitting = ref(false); const fetching = ref(false)
const check = ref<{ kind: string; text: string } | null>(null)
const totalCount = ref<number | null>(null)
const tsBox = ref<InstanceType<typeof TurnstileBox> | null>(null)
const urlEl = ref<HTMLInputElement | null>(null); const titleEl = ref<HTMLInputElement | null>(null); const contactEl = ref<HTMLInputElement | null>(null)
let draftTimer: any
const isValidUrl = (s: string) => { try { const u = new URL(s.startsWith('http') ? s : 'https://' + s); return !!u.hostname.includes('.') } catch { return false } }
const isValidEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)
function deviceId() {
  let id = localStorage.getItem('device_id')
  if (!id) { id = 'dev_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15); localStorage.setItem('device_id', id) }
  return id
}
function saveDraft() {
  if (!url.value && !title.value && !icon.value && !desc.value) { localStorage.removeItem('submit_draft'); return }
  try { localStorage.setItem('submit_draft', JSON.stringify({ url: url.value, title: title.value, icon: icon.value, description: desc.value, timestamp: Date.now() })) } catch {}
}
function scheduleDraft() { clearTimeout(draftTimer); draftTimer = setTimeout(saveDraft, 500) }
function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem('submit_draft') || 'null')
    if (!d || Date.now() - d.timestamp > 7 * 24 * 3600 * 1000) { localStorage.removeItem('submit_draft'); return }
    url.value = d.url || ''; title.value = d.title || ''; icon.value = d.icon || ''; desc.value = d.description || ''
  } catch {}
}
async function loadCount() {
  try { const d = await (await fetch(`${apiBase()}/global-submission-count`)).json(); totalCount.value = d.total ?? 0 } catch { totalCount.value = null }
}
watch(() => props.open, (v) => {
  if (!v) { saveDraft(); return }
  errors.value = {}; check.value = null
  loadDraft()
  if (!contact.value) contact.value = localStorage.getItem('submit_contact') || ''
  loadCount()
}, { immediate: true })
function onInput(field: string) { errors.value[field] = false; if (field !== 'contact') scheduleDraft() }
async function fetchInfo() {
  const u = url.value.trim()
  if (!u || !isValidUrl(u)) { ui.showToast('请输入正确的网址'); return }
  if (fetching.value) return
  fetching.value = true
  check.value = { kind: 'checking', text: '正在获取网站信息…' }
  try {
    const safe = u.startsWith('http') ? u : 'https://' + u
    const r = await fetch(`${apiBase()}/fetch-site-info?url=${encodeURIComponent(safe)}`)
    const d = await r.json().catch(() => ({}))
    if (r.status === 409 || d.alreadySubmitted) {
      check.value = { kind: 'unsafe', text: '⚠️ ' + (d.error || '该网站已收录或已在审核中，无法提交') }
    } else if (!r.ok) {
      check.value = { kind: 'checking', text: '获取信息失败，请手动填写' }
    } else {
      if (d.title && !title.value.trim()) title.value = d.title
      if (d.icon && !icon.value.trim()) icon.value = d.icon
      if (d.description && !desc.value.trim()) desc.value = String(d.description).slice(0, 200)
      check.value = { kind: 'safe', text: '✅ 信息获取成功，可提交' }
      saveDraft()
    }
  } catch { check.value = { kind: 'checking', text: '获取信息失败，请手动填写' } }
  finally { fetching.value = false }
}
async function markError(field: string, el: HTMLInputElement | null, msg: string) {
  errors.value = { ...errors.value, [field]: false }
  await nextTick()
  errors.value = { ...errors.value, [field]: true }
  ui.showToast(msg)
  await nextTick(); el?.focus(); el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
async function handleSubmit() {
  if (submitting.value) return
  const u = url.value.trim(), t = title.value.trim(), c = contact.value.trim()
  if (!u || !isValidUrl(u)) return markError('url', urlEl.value, '请填写正确的网站链接')
  if (!t) return markError('title', titleEl.value, '请填写网站名称')
  if (!c || !isValidEmail(c)) return markError('contact', contactEl.value, '请填写有效的邮箱地址，用于接收审核结果通知')
  const payload = {
    title: t,
    url: u.startsWith('http') ? u : 'https://' + u,
    description: desc.value.trim(),
    icon: icon.value.trim(),
    contact: c,
    turnstileToken: tsBox.value?.getToken() || '',
  }
  submitting.value = true
  try {
    const r = await fetch(`${apiBase()}/submit-site`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Device-Id': deviceId() },
      body: JSON.stringify(payload),
    })
    const d = await r.json().catch(() => ({}))
    if (r.ok) {
      ui.showToast('投稿成功！等待管理员审核')
      if (totalCount.value !== null) totalCount.value++
      url.value = title.value = icon.value = desc.value = ''
      localStorage.removeItem('submit_draft')
      emit('submitted'); emit('close')
    } else if (r.status === 429 || String(d.error || '').includes('频繁') || String(d.error || '').includes('限制')) {
      ui.showToast('提交过于频繁，请稍后再试'); tsBox.value?.reset()
    } else {
      ui.showToast(d.error || '提交失败'); tsBox.value?.reset()
    }
  } catch { ui.showToast('提交失败，请重试'); tsBox.value?.reset() }
  finally { submitting.value = false }
}
</script>
<template>
<FeedbackModal :open="open" :max-width="460" max-height="90vh" @close="emit('close')">
  <template #title><svg class="ui-svg ui-plane" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.8 18-3.7-7.5L3 9.8z"/></svg>网站投稿<span class="submission-stats-badge num">总投稿 {{ totalCount === null ? '加载中...' : totalCount + ' 次' }}</span></template>
  <form novalidate @submit.prevent="handleSubmit">
    <div class="row"><label>网站链接 <span class="req">*</span></label>
      <div class="inline"><input aria-label="网站链接" ref="urlEl" v-model="url" type="url" placeholder="https://xjdh688.ccwu.cc" :class="{ err: errors.url }" @input="onInput('url')">
      <button type="button" class="mini" :disabled="fetching" @click="fetchInfo"><i class="fas fa-magic"></i> {{ fetching ? '获取中…' : '获取信息' }}</button></div>
      <p v-if="check" class="check" :class="check.kind">{{ check.text }}</p></div>
    <div class="row"><label>网站名称 <span class="req">*</span></label>
      <input aria-label="网站名称" ref="titleEl" v-model="title" type="text" placeholder="例如：星聚导航" :class="{ err: errors.title }" @input="onInput('title')"></div>
    <div class="row"><label>网站图标</label>
      <div class="inline"><input aria-label="图标链接" v-model="icon" type="text" placeholder="自动获取或手动输入图标URL" @input="onInput('icon')">
      <img v-if="icon.startsWith('http')" :src="icon" class="preview" alt="图标预览"></div></div>
    <div class="row"><label>简短描述</label>
      <textarea aria-label="网站描述" v-model="desc" rows="2" maxlength="200" placeholder="介绍一下这个网站..." @input="onInput('desc')"></textarea></div>
    <div class="row"><label>联系方式<span class="req">*</span>（仅用于审核结果通知）</label>
      <input aria-label="联系邮箱" ref="contactEl" v-model="contact" type="text" placeholder="QQ邮箱地址" :class="{ err: errors.contact }"
        @input="onInput('contact'); localStorage.setItem('submit_contact', contact)"></div>
    <p class="draft-hint">填写内容会自动保存草稿（保留 7 天），误关弹窗不会丢。</p>
    <TurnstileBox ref="tsBox" :active="open" />
    <div class="buttons">
      <button type="button" class="btn" @click="emit('close')">取消</button>
      <button type="submit" class="btn primary" :disabled="submitting">{{ submitting ? '提交中...' : '提交投稿' }}</button>
    </div>
  </form>
</FeedbackModal>
</template>
<style scoped>
.submission-stats-badge{margin-left:12px;font-size:12px;background:rgba(0,0,0,.1);padding:2px 8px;border-radius:20px;font-weight:normal;white-space:nowrap}
.row{margin-bottom:10px}.row label{display:block;font-size:11px;margin-bottom:4px;color:var(--text-2)}
.req{color:#ef4444}
.row input,.row textarea{width:100%;box-sizing:border-box;padding:8px 10px;font-size:12px;border:1px solid var(--border);border-radius:6px;background:var(--bg-card);color:var(--text-1);outline:none}
.row textarea{min-height:50px;resize:none}
.row input:focus,.row textarea:focus{border-color:var(--primary)}
.row input.err{border-color:#ff4d4f!important;box-shadow:0 0 0 2px rgba(255,77,79,.25)!important;animation:shake .3s}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.inline{display:flex;gap:8px;align-items:center}.inline input{flex:1;min-width:0}
.mini{flex-shrink:0;padding:6px 12px;font-size:12px;border-radius:6px;background:var(--bg-card);border:1px solid var(--border);color:var(--text-2);cursor:pointer}
.mini:disabled{opacity:.6}
.preview{width:32px;height:32px;border-radius:6px;flex-shrink:0}
.check{font-size:12px;margin-top:6px}.check.safe{color:#16a34a}.check.unsafe{color:#ef4444}.check.checking{color:var(--text-2)}
.draft-hint{font-size:11px;color:var(--text-2);margin:0 0 8px}
.buttons{margin-top:12px;padding-top:10px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center}
.btn{display:inline-flex;align-items:center;justify-content:center;line-height:1;min-height:32px;padding:0 14px;font-size:12px;border-radius:6px;background:var(--bg-2);color:var(--text-2);border:1px solid var(--border);cursor:pointer}
.btn.primary{background:var(--primary);border-color:var(--primary);color:#fff}
.btn:disabled{opacity:.45;cursor:not-allowed}
</style>
