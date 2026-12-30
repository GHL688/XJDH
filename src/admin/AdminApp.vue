<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

// ---- API 层：复刻旧 admin-config 推导（同域 /api，pages.dev 预览，localhost 代理）----
function apiBase(): string {
  const { hostname, protocol } = window.location
  if (hostname === 'localhost' || hostname === '127.0.0.1') return '/api'
  if (hostname.includes('.pages.dev')) return `https://api-${hostname.replace('.pages.dev', '')}.pages.dev`
  return `${protocol}//${hostname}/api`
}
async function apiFetch<T = any>(endpoint: string, opt: RequestInit = {}): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 15000)
  try {
    const res = await fetch(apiBase() + endpoint, {
      ...opt,
      headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) },
      credentials: 'include',
      signal: ctrl.signal,
    })
    if (!res.ok) {
      if (res.status === 401) throw new Error('未授权，请检查是否已给 API 子域配置 Cloudflare Access')
      let msg = '请求失败'
      try { const d: any = await res.json(); msg = d.error?.message || d.error || msg } catch {}
      throw new Error(msg)
    }
    return (await res.json()) as T
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('请求超时，请检查网络')
    throw e
  } finally { clearTimeout(timer) }
}

// ---- 类型与状态 ----
interface Cat { id: number; name: string; display_order: number }
interface Sub { id: number; category_id: number; name: string; display_order: number }
interface Site { id: number; subcategory_id: number; title: string; url: string; description?: string; icon?: string; display_order: number; is_valid: number; views?: number }
interface Feedback { id: number; site_id?: number; title?: string; url: string; report_time: string | number }
interface InvalidSite { id: number; title?: string; url: string; category_name?: string; subcategory_name?: string; last_detail?: string; consecutive_failures?: number; pending_since?: string; last_checked?: string }
interface Submission { id: number; title: string; url: string; description?: string; icon?: string; contact?: string; submit_time: number }
interface Partner { id: number; name: string; url: string; icon?: string }

const tab = ref<'manage' | 'feedback' | 'submissions' | 'announcement' | 'partners'>('manage')
const categories = ref<Cat[]>([])
const subcategories = ref<Sub[]>([])
const sites = ref<Site[]>([])
const submissions = ref<Submission[]>([])
const feedback = ref<Feedback[]>([])
const pending = ref<InvalidSite[]>([])
const invalid = ref<InvalidSite[]>([])
const invalidTotal = ref(0)
const invalidNote = ref('')
const partners = ref<Partner[]>([])
const partnerIntro = ref('')
const currentCat = ref<number | null>(null)
const currentSub = ref<number | null>(null)
const selected = ref<Set<number>>(new Set())
const loading = ref(true)
const loadError = ref('')
const toast = reactive({ msg: '', type: 'success', show: false })
let toastTimer: any
function showToast(msg: string, type = 'success') {
  toast.msg = msg; toast.type = type; toast.show = true
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (toast.show = false), 2600)
}
function notifyNavRefresh() {
  try {
    localStorage.setItem('nav_refresh_required', String(Date.now()))
    document.dispatchEvent(new CustomEvent('navRefreshRequested'))
  } catch {}
}
const checkUrl = (u: string) => { try { return ['http:', 'https:'].includes(new URL(u).protocol) } catch { return false } }
const normalizeUrl = (u: string) => (u || '').toLowerCase().trim().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
const urlExists = (u: string, excludeId: number | null = null) =>
  sites.value.some(s => s.id !== excludeId && normalizeUrl(s.url) === normalizeUrl(u))
// 排序最小空缺自动补位：优先补删除后空缺的最小值，无空缺才追加末尾
function nextSort(orders: number[]): number {
  const used = new Set(orders.filter(n => n > 0))
  let gap = 1; while (used.has(gap)) gap++
  return gap
}
const subsOf = (cid: number | null) => subcategories.value.filter(s => s.category_id === cid)
const currentSites = computed(() =>
  sites.value.filter(s => s.subcategory_id === currentSub.value).sort((a, b) => a.display_order - b.display_order))
const stats = computed(() => ({
  total: sites.value.length,
  invalid: invalidTotal.value || sites.value.filter(s => s.is_valid === 0).length,
  submissions: submissions.value.length,
  feedback: feedback.value.length,
}))

async function loadAll(keep = false) {
  loading.value = true; loadError.value = ''
  try {
    const [cats, subs, siteList, subList, fbList] = await Promise.all([
      apiFetch('/admin/categories'), apiFetch('/admin/subcategories'), apiFetch('/admin/sites'),
      apiFetch('/admin/submissions'), apiFetch('/admin/dead-link-reports'),
    ])
    categories.value = cats || []; subcategories.value = subs || []; sites.value = siteList || []
    submissions.value = subList || []; feedback.value = fbList || []
    if (!keep || !categories.value.some(c => c.id === currentCat.value)) {
      currentCat.value = categories.value[0]?.id ?? null
      currentSub.value = subsOf(currentCat.value)[0]?.id ?? null
    } else if (!subsOf(currentCat.value).some(s => s.id === currentSub.value)) {
      currentSub.value = subsOf(currentCat.value)[0]?.id ?? null
    }
  } catch (e: any) {
    loadError.value = e.message || '网络错误'
    showToast('数据加载失败: ' + loadError.value, 'error')
  } finally { loading.value = false }
}
function selectCat(cid: number) {
  currentCat.value = cid
  currentSub.value = subsOf(cid)[0]?.id ?? null
  selected.value = new Set()
}

// ---- 通用弹窗 ----
const modal = reactive({ open: false, title: '', kind: '', id: 0, reportId: 0 })
const form = reactive({ name: '', order: 0, title: '', icon: '', url: '', desc: '', targetSub: 0 })
const fetchingInfo = ref(false)
function openModal(kind: string, title: string, id = 0, reportId = 0) {
  modal.kind = kind; modal.title = title; modal.id = id; modal.reportId = reportId; modal.open = true
}
function closeModal() { modal.open = false }
async function fetchSiteInfo() {
  let raw = form.url.trim()
  if (!raw) { showToast('请先输入网址', 'warn'); return }
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw
  fetchingInfo.value = true
  try {
    const res: any = await apiFetch(`/fetch-site-info?url=${encodeURIComponent(raw)}`)
    if (res && (res.title || res.icon || res.description)) {
      if (res.title) form.title = res.title
      if (res.icon) form.icon = res.icon
      if (res.description) form.desc = res.description
      showToast('获取成功')
    } else showToast('未获取到信息，请手动填写', 'warn')
  } catch { showToast('获取失败，请手动填写', 'error') }
  finally { fetchingInfo.value = false }
}
function fillSiteForm(site: Site) {
  form.title = site.title; form.icon = site.icon || 'fas fa-link'; form.url = site.url
  form.desc = site.description || ''; form.order = site.display_order
}
const submitting = ref(false)
async function submitModal() {
  if (submitting.value) return
  submitting.value = true
  try {
    const k = modal.kind
    if (k === 'addCat' || k === 'editCat' || k === 'addSub' || k === 'editSub') {
      if (!form.name.trim()) { showToast('名称不能为空', 'error'); return }
      const body = JSON.stringify({ name: form.name.trim(), display_order: +form.order })
      if (k === 'addCat') await apiFetch('/admin/categories', { method: 'POST', body })
      if (k === 'editCat') await apiFetch(`/admin/categories/${modal.id}`, { method: 'PUT', body })
      if (k === 'addSub') await apiFetch('/admin/subcategories', { method: 'POST', body: JSON.stringify({ category_id: currentCat.value, name: form.name.trim(), display_order: +form.order }) })
      if (k === 'editSub') await apiFetch(`/admin/subcategories/${modal.id}`, { method: 'PUT', body })
      showToast('保存成功'); closeModal(); await loadAll(true)
    } else if (k === 'addSite' || k === 'editSite') {
      if (!form.title.trim() || !form.url.trim()) { showToast('标题和网址必填', 'error'); return }
      if (!checkUrl(form.url.trim())) { showToast('网址格式错误', 'error'); return }
      if (urlExists(form.url.trim(), k === 'editSite' ? modal.id : null)) { showToast('该网址已存在，请勿重复添加', 'error'); return }
      const payload = { title: form.title.trim(), url: form.url.trim(), description: form.desc, icon: form.icon, display_order: +form.order }
      if (k === 'addSite') await apiFetch('/admin/sites', { method: 'POST', body: JSON.stringify({ subcategory_id: currentSub.value, ...payload }) })
      else await apiFetch(`/admin/sites/${modal.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      showToast('保存成功'); closeModal(); await loadAll(true)
    } else if (k === 'replace') {
      if (!form.title.trim() || !form.url.trim()) { showToast('标题和网址不能为空', 'error'); return }
      if (!checkUrl(form.url.trim())) { showToast('网址格式错误', 'error'); return }
      if (urlExists(form.url.trim(), modal.id)) { showToast('新网址已存在，请勿重复添加', 'error'); return }
      await apiFetch('/admin/replace-link', {
        method: 'POST',
        body: JSON.stringify({ reportId: modal.reportId, siteId: modal.id, newUrl: form.url.trim(), newTitle: form.title.trim(), newDescription: form.desc, newIcon: form.icon }),
      })
      showToast('链接已更新'); closeModal(); await Promise.all([loadAll(true), loadFeedback()])
    } else if (k === 'batchMove') {
      if (!form.targetSub) { showToast('请选择目标子分类', 'error'); return }
      const ids = [...selected.value]
      const r: any = await apiFetch('/admin/sites/batch-move', { method: 'POST', body: JSON.stringify({ siteIds: ids, targetSubcategoryId: form.targetSub }) })
      showToast(r?.message || '移动成功'); selected.value = new Set(); closeModal(); await loadAll(true)
    } else if (k === 'editPartner') {
      if (!form.name.trim() || !form.url.trim()) { showToast('名称和链接必填', 'error'); return }
      await apiFetch(`/admin/partners/${modal.id}`, { method: 'PUT', body: JSON.stringify({ name: form.name.trim(), url: form.url.trim(), icon: form.icon.trim() }) })
      showToast('保存成功'); closeModal(); await loadPartners()
    }
    notifyNavRefresh()
  } catch (e: any) { showToast('操作失败: ' + (e.message || '网络错误'), 'error') }
  finally { submitting.value = false }
}
async function deleteInModal() {
  const map: Record<string, string> = {
    editCat: `/admin/categories/${modal.id}`, editSub: `/admin/subcategories/${modal.id}`,
    editSite: `/admin/sites/${modal.id}`, editPartner: `/admin/partners/${modal.id}`,
  }
  const url = map[modal.kind]; if (!url) return
  if (!confirm('确定删除？此操作不可恢复！')) return
  try {
    await apiFetch(url, { method: 'DELETE' })
    showToast('已删除'); closeModal()
    if (modal.kind === 'editPartner') await loadPartners(); else await loadAll(true)
    notifyNavRefresh()
  } catch (e: any) { showToast('删除失败: ' + (e.message || ''), 'error') }
}
function addCat() { form.name = ''; form.order = nextSort(categories.value.map(c => c.display_order)); openModal('addCat', '新增一级分类') }
function editCat(c: Cat) { form.name = c.name; form.order = c.display_order; openModal('editCat', '修改分类', c.id) }
function addSub() {
  if (!currentCat.value) { showToast('请先选择一级分类', 'error'); return }
  form.name = ''; form.order = nextSort(subsOf(currentCat.value).map(s => s.display_order)); openModal('addSub', '新增子分类')
}
function editSub(s: Sub) { form.name = s.name; form.order = s.display_order; openModal('editSub', '修改子分类', s.id) }
function addSite() {
  if (!currentSub.value) { showToast('请先选择子分类', 'error'); return }
  form.title = ''; form.icon = 'fas fa-link'; form.url = ''; form.desc = ''
  form.order = nextSort(sites.value.filter(s => s.subcategory_id === currentSub.value).map(s => s.display_order))
  openModal('addSite', '新增链接')
}
function editSite(site: Site) { fillSiteForm(site); openModal('editSite', '编辑链接', site.id) }
function replaceSite(siteId: number, reportId = 0) {
  const site = sites.value.find(s => s.id === siteId)
  if (!site) { showToast('未找到网站记录', 'error'); return }
  fillSiteForm(site); openModal('replace', '更换', siteId, reportId)
}

// ---- 批量操作 ----
function toggleSelect(id: number, checked: boolean) {
  const next = new Set(selected.value)
  checked ? next.add(id) : next.delete(id)
  selected.value = next
}
function selectAll() {
  const ids = currentSites.value.map(s => s.id)
  selected.value = ids.every(id => selected.value.has(id)) ? new Set() : new Set(ids)
}
async function batchDelete() {
  if (!selected.value.size) { showToast('请先选择要删除的站点', 'warn'); return }
  if (!confirm(`确定要删除选中的 ${selected.value.size} 个站点吗？此操作不可恢复！`)) return
  try {
    const r: any = await apiFetch('/admin/sites/batch-delete', { method: 'POST', body: JSON.stringify({ siteIds: [...selected.value] }) })
    showToast(r?.message || '删除成功'); selected.value = new Set(); await loadAll(true); notifyNavRefresh()
  } catch (e: any) { showToast('批量删除失败: ' + e.message, 'error') }
}
function batchMove() {
  if (!selected.value.size) { showToast('请先选择要移动的站点', 'warn'); return }
  form.targetSub = subcategories.value[0]?.id || 0
  openModal('batchMove', '批量移动站点')
}

// ---- 反馈 / 待确认 / 自检三区 ----
const feedbackGroups = computed(() => {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1)
  const g: { label: string; items: Feedback[] }[] = [
    { label: '今天', items: [] }, { label: '昨天', items: [] }, { label: '更早', items: [] },
  ]
  for (const item of feedback.value) {
    const d = new Date(item.report_time); d.setHours(0, 0, 0, 0)
    if (d.getTime() === today.getTime()) g[0].items.push(item)
    else if (d.getTime() === yesterday.getTime()) g[1].items.push(item)
    else g[2].items.push(item)
  }
  return g.filter(x => x.items.length)
})
async function loadFeedback() {
  const [fb, inv] = await Promise.allSettled([apiFetch('/admin/dead-link-reports'), apiFetch('/admin/invalid-sites')])
  if (fb.status === 'fulfilled') feedback.value = fb.value || []
  else showToast('反馈加载失败', 'error')
  if (inv.status === 'fulfilled') {
    const data: any = inv.value || {}
    // 用户反馈过的站点只在反馈区显示，自检/待确认不重复列出
    const fbIds = new Set(feedback.value.map(i => i.site_id).filter(Boolean))
    const fbUrls = new Set(feedback.value.map(i => i.url).filter(Boolean))
    const dedup = (arr: InvalidSite[]) => (arr || []).filter(i => !fbIds.has(i.id) && !fbUrls.has(i.url))
    invalid.value = dedup(data.sites)
    pending.value = dedup(data.pending)
    invalidTotal.value = data.total_invalid ?? (data.sites || []).length
    invalidNote.value = `每日 04:30 自动巡检：DNS 消失/连接拒绝满 2 轮自动标失效；404/410 先进待确认等站长确认；需过验证、防火墙/WAF/地区拦截、证书问题但能打开的不标失效。用户反馈过的站点只在上方显示，不在此重复。${data.checked_at ? `最近巡检：${new Date(data.checked_at).toLocaleString()}` : ''}`
  } else showToast('自检报告加载失败', 'error')
}
const metaOf = (item: InvalidSite, withPending = false) => [
  [item.category_name, item.subcategory_name].filter(Boolean).join(' / '),
  item.last_detail ? `原因：${item.last_detail}` : '',
  item.consecutive_failures ? `连续失败 ${item.consecutive_failures} 次` : '',
  withPending && item.pending_since ? `待确认自 ${new Date(item.pending_since).toLocaleString()}` : '',
  item.last_checked ? `${withPending ? '最近复查' : '巡检于'} ${new Date(item.last_checked).toLocaleString()}` : '',
].filter(Boolean).join(' · ')
async function deleteSite(siteId: number, title = '该站点') {
  if (!siteId) return
  if (!confirm(`确定删除「${title}」吗？站点将从导航中移除，反馈/待确认/白名单记录一并清除，此操作不可恢复。`)) return
  try {
    await apiFetch(`/admin/sites/${siteId}`, { method: 'DELETE' })
    showToast('已删除'); await Promise.all([loadAll(true), loadFeedback()]); notifyNavRefresh()
  } catch (e: any) { showToast('删除失败: ' + (e.message || ''), 'error') }
}
async function pendingConfirm(siteId: number, action: 'valid' | 'invalid') {
  const msg = action === 'valid'
    ? '确认该网站有效吗？确认后加入巡检白名单（30天后巡检复查），期间自动通过不误报。'
    : '确认该网站已失效吗？确认后将标记为失效。'
  if (!confirm(msg)) return
  try {
    await apiFetch('/admin/pending-confirm', { method: 'POST', body: JSON.stringify({ siteId, action }) })
    showToast(action === 'valid' ? '已确认有效并加入白名单' : '已确认失效')
    await Promise.all([loadAll(true), loadFeedback()]); notifyNavRefresh()
  } catch (e: any) { showToast('操作失败: ' + (e.message || ''), 'error') }
}
async function restoreInvalid(siteId: number) {
  if (!confirm('确定恢复为有效吗？恢复后加入巡检白名单（30天后巡检复查），期间自动通过不误报。')) return
  try {
    await apiFetch('/admin/sites/batch-toggle', { method: 'POST', body: JSON.stringify({ siteIds: [siteId], isValid: true }) })
    showToast('已恢复有效并加入白名单')
    await Promise.all([loadAll(true), loadFeedback()]); notifyNavRefresh()
  } catch (e: any) { showToast('恢复失败: ' + (e.message || ''), 'error') }
}
async function restoreFeedback(item: Feedback) {
  if (!confirm('确定该网站有效吗？确认后删除此反馈、恢复为有效，并加入巡检白名单（30天后巡检复查），期间自动通过不误报。')) return
  try {
    await apiFetch(`/admin/dead-link-reports/${item.id}`, { method: 'DELETE' })
    showToast('已恢复有效并加入白名单')
    await Promise.all([loadAll(true), loadFeedback()]); notifyNavRefresh()
  } catch (e: any) { showToast('恢复失败: ' + (e.message || ''), 'error') }
}

// ---- 待审核投稿 ----
const subModal = reactive({ open: false, item: null as Submission | null, targetSub: 0, order: 0 })
const subForm = reactive({ title: '', url: '', desc: '', icon: '', contact: '' })
function openSubmission(item: Submission) {
  subModal.item = item
  subForm.title = item.title; subForm.url = item.url; subForm.desc = item.description || ''
  subForm.icon = item.icon || ''; subForm.contact = item.contact || ''
  subModal.targetSub = subcategories.value[0]?.id || 0
  subModal.order = nextSort(sites.value.filter(s => s.subcategory_id === subModal.targetSub).map(s => s.display_order))
  subModal.open = true
}
function onSubTargetChange() {
  subModal.order = nextSort(sites.value.filter(s => s.subcategory_id === subModal.targetSub).map(s => s.display_order))
}
async function approveSubmission() {
  const item = subModal.item; if (!item) return
  if (!confirm('确定通过此投稿？')) return
  try {
    await apiFetch(`/admin/submissions/${item.id}`, { method: 'PUT', body: JSON.stringify({ title: subForm.title, description: subForm.desc, icon: subForm.icon }) })
    await apiFetch(`/admin/submissions/${item.id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ subcategory_id: subModal.targetSub, display_order: +subModal.order, sendEmail: true }),
    })
    showToast('已通过'); subModal.open = false; await loadAll(true); notifyNavRefresh()
  } catch (e: any) { showToast('操作失败: ' + (e.message || ''), 'error') }
}
async function rejectSubmission() {
  const item = subModal.item; if (!item) return
  if (!confirm('确定拒绝此投稿？')) return
  try {
    await apiFetch(`/admin/submissions/${item.id}`, { method: 'DELETE', body: JSON.stringify({ sendEmail: true }) })
    showToast('已拒绝'); subModal.open = false; await loadAll(true)
  } catch (e: any) { showToast('操作失败: ' + (e.message || ''), 'error') }
}

// ---- 公告 ----
const ann = reactive({ id: 0, title: '', important: '', date: '', active: true, updates: [] as string[], tags: [] as { text: string; color: string }[] })
async function loadAnnouncement() {
  try {
    const data: any[] = await apiFetch('/admin/announcements')
    ann.updates = []; ann.tags = []
    if (data?.length) {
      const cur = data[0]
      ann.id = cur.id; ann.title = cur.title || ''; ann.important = cur.important || ''
      ann.date = cur.date || new Date().toISOString().slice(0, 10); ann.active = cur.is_active === 1
      let content = cur.content || ''
      if (content.includes('&lt;')) { const t = document.createElement('textarea'); t.innerHTML = content; content = t.value }
      const liRe = /<li[^>]*>(.*?)<\/li>/gi; let m: any; let hasLi = false
      while ((m = liRe.exec(content))) { ann.updates.push(m[1].replace(/<[^>]+>/g, '')); hasLi = true }
      const spanRe = /<span[^>]*style="([^"]*)"[^>]*>(.*?)<\/span>/gi
      while ((m = spanRe.exec(content))) {
        const color = m[1].includes('#15803d') ? 'green' : m[1].includes('#b91c1c') ? 'red' : m[1].includes('#c2410c') ? 'orange' : 'blue'
        ann.tags.push({ text: m[2].replace(/<[^>]+>/g, ''), color })
      }
      if (!hasLi && !content.includes('<span'))
        ann.updates = content.split('\n').map((l: string) => l.trim()).filter(Boolean)
    } else {
      ann.id = 0; ann.title = ''; ann.important = ''; ann.active = true
      ann.date = new Date().toISOString().slice(0, 10)
    }
  } catch (e: any) { showToast('加载公告失败: ' + (e.message || ''), 'error') }
}
async function saveAnnouncement() {
  if (!ann.title.trim()) { showToast('标题不能为空', 'error'); return }
  const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!))
  let html = ''
  const items = ann.updates.map(s => s.trim()).filter(Boolean)
  if (items.length) {
    html += '<ul style="padding-left: 20px; margin: 0 0 16px 0; font-size: 13px; color: #475569; list-style-type: disc;">'
    for (const val of items) {
      const sep = val.includes('：') ? '：' : val.includes(':') ? ':' : ''
      const disp = sep ? `<b style="color:#1e293b;">${esc(val.split(sep)[0])}</b>：${esc(val.split(sep).slice(1).join(sep))}` : esc(val)
      html += `<li style="margin-bottom: 8px; line-height: 1.5;">${disp}</li>`
    }
    html += '</ul>'
  }
  const tags = ann.tags.filter(t => t.text.trim())
  if (tags.length) {
    const styles: Record<string, string> = {
      blue: 'background: #e0e7ff; color: #4338ca;', green: 'background: #dcfce7; color: #15803d;',
      red: 'background: #fee2e2; color: #b91c1c;', orange: 'background: #ffedd5; color: #c2410c;',
    }
    html += '<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px;">'
    for (const t of tags) html += `<span style="${styles[t.color]} padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold; display: inline-block;">${esc(t.text.trim())}</span>`
    html += '</div>'
  }
  if (!html) { showToast('更新内容和标签不能同时为空', 'error'); return }
  const payload = { title: ann.title.trim(), important: ann.important.trim(), content: html, date: ann.date || new Date().toISOString().slice(0, 10), is_active: ann.active ? 1 : 0 }
  try {
    if (ann.id) { await apiFetch(`/admin/announcements/${ann.id}`, { method: 'PUT', body: JSON.stringify(payload) }); showToast('公告已更新') }
    else { const r: any = await apiFetch('/admin/announcements', { method: 'POST', body: JSON.stringify(payload) }); ann.id = r.id; showToast('公告已发布') }
    notifyNavRefresh()
  } catch (e: any) { showToast('保存失败: ' + (e.message || ''), 'error') }
}
function clearAnnouncement() {
  ann.title = ''; ann.important = ''; ann.updates = []; ann.tags = []
  ann.date = new Date().toISOString().slice(0, 10); ann.active = true
}

// ---- 合作伙伴 ----
const partnerForm = reactive({ name: '', url: '', icon: '' })
async function loadPartners() {
  try {
    const [settings, list] = await Promise.all([apiFetch('/admin/partner-settings'), apiFetch('/admin/partners')])
    partnerIntro.value = (settings as any)?.intro || ''
    partners.value = list || []
  } catch (e: any) { showToast('合作伙伴加载失败: ' + (e.message || ''), 'error') }
}
async function savePartnerIntro() {
  try {
    await apiFetch('/admin/partner-settings', { method: 'PUT', body: JSON.stringify({ intro: partnerIntro.value.trim() }) })
    showToast('介绍已保存'); notifyNavRefresh()
  } catch (e: any) { showToast('保存失败: ' + (e.message || ''), 'error') }
}
async function addPartner() {
  if (!partnerForm.name.trim() || !partnerForm.url.trim()) { showToast('名称和链接必填', 'error'); return }
  try {
    await apiFetch('/admin/partners', { method: 'POST', body: JSON.stringify({ name: partnerForm.name.trim(), url: partnerForm.url.trim(), icon: partnerForm.icon.trim() }) })
    partnerForm.name = ''; partnerForm.url = ''; partnerForm.icon = ''
    showToast('添加成功'); await loadPartners(); notifyNavRefresh()
  } catch (e: any) { showToast('添加失败: ' + (e.message || ''), 'error') }
}
async function deletePartner(p: Partner) {
  if (!confirm(`确定删除合作伙伴「${p.name}」吗？`)) return
  try { await apiFetch(`/admin/partners/${p.id}`, { method: 'DELETE' }); showToast('已删除'); await loadPartners(); notifyNavRefresh() }
  catch (e: any) { showToast('删除失败: ' + (e.message || ''), 'error') }
}
function editPartner(p: Partner) { form.name = p.name; form.url = p.url; form.icon = p.icon || ''; openModal('editPartner', '编辑合作伙伴', p.id) }

// ---- 刷新缓存 ----
const refreshing = ref(false)
async function refreshCache() {
  refreshing.value = true
  try {
    await apiFetch('/admin/refresh-navigation', { method: 'POST' })
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && (key.startsWith('starlink_nav_data_') || key === 'nav_icon_cache')) keys.push(key)
    }
    keys.forEach(k => localStorage.removeItem(k))
    localStorage.removeItem('nav_cache_version')
    notifyNavRefresh()
    await loadAll(true)
    showToast('所有缓存已刷新，数据已更新')
  } catch (e: any) { showToast('刷新失败：' + (e.message || '网络错误'), 'error') }
  finally { refreshing.value = false }
}

function switchTab(t: typeof tab.value) {
  tab.value = t
  if (t === 'feedback') loadFeedback()
  if (t === 'partners') loadPartners()
  if (t === 'announcement') loadAnnouncement()
}
onMounted(async () => { await loadAll(); await loadAnnouncement() })
</script>

<template>
  <div class="admin">
    <header class="top glass">
      <div class="brand"><img src="/assets/logo-192.png" alt="">星聚导航 · 后台</div>
      <button class="btn" :disabled="refreshing" @click="refreshCache">{{ refreshing ? '刷新中...' : '刷新缓存' }}</button>
    </header>

    <section class="stats">
      <div class="stat glass"><span class="num">{{ stats.total }}</span><label>站点总数</label></div>
      <div class="stat glass"><span class="num danger-text">{{ stats.invalid }}</span><label>已失效</label></div>
      <div class="stat glass"><span class="num">{{ stats.submissions }}</span><label>待审核</label></div>
      <div class="stat glass"><span class="num">{{ stats.feedback }}</span><label>用户反馈</label></div>
    </section>

    <nav class="tabs">
      <button v-for="t in ([['manage','数据管理'],['feedback','用户反馈'],['submissions','待审核'],['announcement','公告编辑'],['partners','合作伙伴']] as const)"
        :key="t[0]" class="tab" :class="{ active: tab === t[0] }" @click="switchTab(t[0])">{{ t[1] }}</button>
    </nav>

    <div v-if="loading" class="empty">加载中...</div>
    <div v-else-if="loadError" class="empty">加载失败：{{ loadError }}<br><button class="btn primary" @click="loadAll()">重试</button></div>

    <!-- 数据管理 -->
    <section v-else-if="tab === 'manage'">
      <div class="bar">
        <div class="cat-bar">
          <div v-for="c in categories" :key="c.id" class="chip" :class="{ active: c.id === currentCat }" @click="selectCat(c.id)">
            <span>{{ c.name }}</span><button class="mini" @click.stop="editCat(c)">修改</button>
          </div>
          <span v-if="!categories.length" class="empty-inline">暂无分类</span>
        </div>
        <button class="btn sm" @click="addCat">+ 一级分类</button>
      </div>
      <div class="manage-grid">
        <aside class="sub-list glass">
          <div v-for="s in subsOf(currentCat)" :key="s.id" class="sub-item" :class="{ active: s.id === currentSub }"
            @click="currentSub = s.id; selected = new Set()">
            <span>{{ s.name }}</span><button class="mini" @click.stop="editSub(s)">修改</button>
          </div>
          <div v-if="!subsOf(currentCat).length" class="empty">暂无子分类</div>
          <button class="btn sm block" @click="addSub">+ 子分类</button>
        </aside>
        <div class="site-pane">
          <div class="batch-bar glass">
            <span>已选 <b class="num">{{ selected.size }}</b> 个</span>
            <button class="btn sm" @click="selectAll">全选</button>
            <button class="btn sm" @click="selected = new Set()">清空</button>
            <button class="btn sm" :disabled="!selected.size" @click="batchMove">批量移动</button>
            <button class="btn sm danger" :disabled="!selected.size" @click="batchDelete">批量删除</button>
            <span class="spacer"></span>
            <button class="btn sm primary" @click="addSite">+ 新增链接</button>
          </div>
          <div v-if="!currentSites.length" class="empty">暂无站点</div>
          <div v-else class="site-grid">
            <div v-for="site in currentSites" :key="site.id" class="site-card glass" @click="editSite(site)">
              <input type="checkbox" :checked="selected.has(site.id)" @click.stop
                @change="toggleSelect(site.id, ($event.target as HTMLInputElement).checked)">
              <span class="site-title" :class="{ invalid: site.is_valid === 0 }">{{ site.title }}</span>
              <span v-if="site.is_valid === 0" class="invalid-badge">已失效</span>
              <span class="num order">#{{ site.display_order }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 用户反馈 / 待确认 / 自检三区 -->
    <section v-else-if="tab === 'feedback'" class="zones">
      <div class="zone glass">
        <div class="zone-head"><h3>用户反馈 <span v-if="feedback.length" class="num">({{ feedback.length }})</span></h3>
          <button class="btn sm" @click="loadFeedback">刷新</button></div>
        <div v-if="!feedback.length" class="empty">暂无反馈</div>
        <template v-for="g in feedbackGroups" :key="g.label">
          <h4 class="group-label">{{ g.label }}</h4>
          <div v-for="item in g.items" :key="item.id" class="link-item">
            <div class="card-head">
              <strong class="card-title">{{ item.title || '无标题' }}</strong>
              <div class="link-actions">
                <button class="btn sm primary" @click="item.site_id && replaceSite(item.site_id, item.id)">更换</button>
                <button class="btn sm" @click="restoreFeedback(item)">恢复</button>
                <button v-if="item.site_id" class="btn sm danger" @click="deleteSite(item.site_id, item.title || '该站点')">删除</button>
              </div>
            </div>
            <div class="meta">于 {{ new Date(item.report_time).toLocaleString() }}</div>
          </div>
        </template>
      </div>

      <div class="zone glass">
        <div class="zone-head"><h3>待确认 · 疑似失效 <span v-if="pending.length" class="num">({{ pending.length }})</span></h3></div>
        <div v-if="!pending.length" class="empty">暂无待确认 🎉</div>
        <div v-for="item in pending" :key="item.id" class="link-item">
          <div class="card-head">
            <strong class="card-title">{{ item.title || '无标题' }}</strong>
            <div class="link-actions">
              <button class="btn sm primary" @click="pendingConfirm(item.id, 'valid')">确认有效</button>
              <button class="btn sm danger" @click="pendingConfirm(item.id, 'invalid')">确认失效</button>
              <button class="btn sm" @click="replaceSite(item.id)">更换</button>
              <button class="btn sm danger" @click="deleteSite(item.id, item.title || '该站点')">删除</button>
            </div>
          </div>
          <div><a class="url" :href="checkUrl(item.url) ? item.url : '#'" target="_blank" rel="noopener noreferrer">{{ item.url }}</a></div>
          <div v-if="metaOf(item, true)" class="meta">{{ metaOf(item, true) }}</div>
        </div>
      </div>

      <div class="zone glass">
        <div class="zone-head"><h3>自检报告 · 无效链接 <span v-if="invalid.length" class="num">({{ invalid.length }})</span></h3></div>
        <p v-if="invalidNote" class="note">{{ invalidNote }}</p>
        <div v-if="!invalid.length" class="empty">暂无自检无效链接 🎉</div>
        <!-- 自检区不显示链接与描述，只显示标题/按钮/巡检元信息 -->
        <div v-for="item in invalid" :key="item.id" class="link-item">
          <div class="card-head">
            <strong class="card-title">{{ item.title || '无标题' }}</strong>
            <div class="link-actions">
              <button class="btn sm primary" @click="replaceSite(item.id)">更换</button>
              <button class="btn sm" @click="restoreInvalid(item.id)">恢复</button>
              <button class="btn sm danger" @click="deleteSite(item.id, item.title || '该站点')">删除</button>
            </div>
          </div>
          <div v-if="metaOf(item)" class="meta">{{ metaOf(item) }}</div>
        </div>
      </div>
    </section>

    <!-- 待审核 -->
    <section v-else-if="tab === 'submissions'" class="zone glass">
      <div v-if="!submissions.length" class="empty">暂无待审核投稿</div>
      <div v-for="item in [...submissions].sort((a, b) => b.submit_time - a.submit_time)" :key="item.id" class="link-item row">
        <div class="grow">
          <strong>{{ item.title }}</strong>
          <span class="meta inline">{{ new Date(item.submit_time).toLocaleString() }}</span>
          <span class="meta inline">{{ item.url }}</span>
        </div>
        <button class="btn sm primary" @click="openSubmission(item)">编辑</button>
      </div>
    </section>

    <!-- 公告 -->
    <section v-else-if="tab === 'announcement'" class="zone glass form-zone">
      <label>标题<input v-model="ann.title" class="input"></label>
      <label>重要提示<textarea v-model="ann.important" class="input" rows="2"></textarea></label>
      <div>
        <div class="zone-head"><h4>更新内容</h4><button class="btn sm" @click="ann.updates.push('')">+ 添加一条</button></div>
        <div v-for="(_, i) in ann.updates" :key="i" class="inline-row">
          <input v-model="ann.updates[i]" class="input grow" placeholder="例如：全新界面设计：更加现代化">
          <button class="btn sm danger" @click="ann.updates.splice(i, 1)">×</button>
        </div>
      </div>
      <div>
        <div class="zone-head"><h4>标签</h4><button class="btn sm" @click="ann.tags.push({ text: '', color: 'blue' })">+ 添加标签</button></div>
        <div v-for="(t, i) in ann.tags" :key="i" class="inline-row">
          <input v-model="t.text" class="input grow" placeholder="例如：邀请码：688">
          <select v-model="t.color" class="input narrow">
            <option value="blue">蓝色</option><option value="green">绿色</option>
            <option value="red">红色</option><option value="orange">橙色</option>
          </select>
          <button class="btn sm danger" @click="ann.tags.splice(i, 1)">×</button>
        </div>
      </div>
      <div class="inline-row">
        <label class="grow">日期<input v-model="ann.date" type="date" class="input"></label>
        <label class="check"><input v-model="ann.active" type="checkbox"> 启用</label>
      </div>
      <div class="actions">
        <button class="btn" @click="clearAnnouncement">清空</button>
        <button class="btn primary" @click="saveAnnouncement">发布公告</button>
      </div>
    </section>

    <!-- 合作伙伴 -->
    <section v-else-if="tab === 'partners'" class="zones">
      <div class="zone glass form-zone">
        <label>介绍文案<textarea v-model="partnerIntro" class="input" rows="2"></textarea></label>
        <div class="actions"><button class="btn primary" @click="savePartnerIntro">保存介绍</button></div>
      </div>
      <div class="zone glass form-zone">
        <h3>添加合作伙伴</h3>
        <label>网站标题<input v-model="partnerForm.name" class="input" maxlength="100"></label>
        <label>网站链接<input v-model="partnerForm.url" class="input" maxlength="500"></label>
        <label>完整图标<input v-model="partnerForm.icon" class="input" maxlength="500" placeholder="https://example.com/icon.png"></label>
        <div class="actions"><button class="btn primary" @click="addPartner">添加</button></div>
      </div>
      <div class="zone glass">
        <h3>合作伙伴列表</h3>
        <div v-if="!partners.length" class="empty">🎉 期待你的加入...</div>
        <div v-for="p in partners" :key="p.id" class="link-item row">
          <img v-if="p.icon && checkUrl(p.icon)" :src="p.icon" class="partner-icon" alt="" @error="($event.target as HTMLImageElement).style.display = 'none'">
          <span class="grow">{{ p.name }}</span>
          <button class="btn sm" @click="editPartner(p)">编辑</button>
          <button class="btn sm danger" @click="deletePartner(p)">删除</button>
        </div>
      </div>
    </section>

    <!-- 通用弹窗 -->
    <div v-if="modal.open" class="mask" @click.self="closeModal">
      <div class="modal glass">
        <div class="modal-head"><h3>{{ modal.title }}</h3><button class="mini" @click="closeModal">×</button></div>
        <div class="modal-body">
          <template v-if="['addCat','editCat','addSub','editSub'].includes(modal.kind)">
            <label>名称<input v-model="form.name" class="input"></label>
            <label>排序值（数字越小越靠前）<input v-model.number="form.order" type="number" step="1" class="input num"></label>
          </template>
          <!-- 更换/新增/编辑链接：字段顺序 标题 / 图标 / 网址 / 描述 -->
          <template v-else-if="['addSite','editSite','replace'].includes(modal.kind)">
            <label>标题<input v-model="form.title" class="input"></label>
            <label>图标<input v-model="form.icon" class="input"></label>
            <label>网址
              <span class="inline-row">
                <input v-model="form.url" class="input grow">
                <button type="button" class="btn sm" :disabled="fetchingInfo" @click="fetchSiteInfo">{{ fetchingInfo ? '获取中...' : '自动获取信息' }}</button>
              </span>
            </label>
            <label>描述<textarea v-model="form.desc" class="input" rows="3"></textarea></label>
            <label v-if="modal.kind !== 'replace'">排序值<input v-model.number="form.order" type="number" step="1" class="input num"></label>
          </template>
          <template v-else-if="modal.kind === 'batchMove'">
            <label>选择目标子分类
              <select v-model.number="form.targetSub" class="input">
                <optgroup v-for="c in categories" :key="c.id" :label="c.name">
                  <option v-for="s in subsOf(c.id)" :key="s.id" :value="s.id">{{ s.name }}</option>
                </optgroup>
              </select>
            </label>
            <p class="meta">将移动 <b class="num">{{ selected.size }}</b> 个站点到选中的子分类</p>
          </template>
          <template v-else-if="modal.kind === 'editPartner'">
            <label>网站标题<input v-model="form.name" class="input" maxlength="100"></label>
            <label>网站链接<input v-model="form.url" class="input" maxlength="500"></label>
            <label>完整图标<input v-model="form.icon" class="input" maxlength="500" placeholder="https://example.com/icon.png"></label>
          </template>
        </div>
        <div class="modal-foot">
          <button v-if="modal.kind.startsWith('edit')" class="btn danger left" @click="deleteInModal">删除</button>
          <button class="btn" @click="closeModal">取消</button>
          <button class="btn primary" :disabled="submitting" @click="submitModal">{{ submitting ? '提交中…' : '确认' }}</button>
        </div>
      </div>
    </div>

    <!-- 投稿详情弹窗 -->
    <div v-if="subModal.open" class="mask" @click.self="subModal.open = false">
      <div class="modal glass">
        <div class="modal-head"><h3>📝 投稿详情</h3><button class="mini" @click="subModal.open = false">×</button></div>
        <div class="modal-body">
          <label>标题<input v-model="subForm.title" class="input"></label>
          <label>网址<input v-model="subForm.url" class="input"></label>
          <label>描述<textarea v-model="subForm.desc" class="input" rows="3"></textarea></label>
          <label>图标<input v-model="subForm.icon" class="input"></label>
          <label>联系方式<input v-model="subForm.contact" class="input"></label>
          <label>目标子分类
            <select v-model.number="subModal.targetSub" class="input" @change="onSubTargetChange">
              <optgroup v-for="c in categories" :key="c.id" :label="c.name">
                <option v-for="s in subsOf(c.id)" :key="s.id" :value="s.id">{{ s.name }}</option>
              </optgroup>
            </select>
          </label>
          <label>排序值（最小空缺自动补位，可手动修改）<input v-model.number="subModal.order" type="number" step="1" min="0" class="input num"></label>
        </div>
        <div class="modal-foot">
          <button class="btn danger left" @click="rejectSubmission">拒绝</button>
          <button class="btn primary" @click="approveSubmission">保存并通过</button>
        </div>
      </div>
    </div>

    <div v-if="toast.show" class="toast" :class="toast.type">{{ toast.msg }}</div>
  </div>
</template>


<style scoped>
.admin { max-width: 1180px; margin: 0 auto; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
.top { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-radius: var(--radius-lg); }
.brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 15px; }
.brand img { width: 26px; height: 26px; border-radius: 6px; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.stat { padding: 12px; border-radius: var(--radius-lg); text-align: center; }
.stat span { display: block; font-size: 22px; font-weight: 700; }
.stat label { color: var(--text-2); font-size: 12px; }
.danger-text { color: #dc2626; }
.tabs { display: flex; gap: 6px; flex-wrap: wrap; }
.tab { padding: 7px 16px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-card); color: var(--text-1); cursor: pointer; transition: all var(--dur) var(--ease); }
.tab.active { background: var(--capsule); border-color: var(--capsule); color: #fff; }
.btn { padding: 7px 14px; border-radius: var(--radius); border: 1px solid var(--border); background: var(--bg-card); color: var(--text-1); cursor: pointer; font-size: 13px; }
.btn.sm { padding: 4px 10px; font-size: 12px; }
.btn.primary { background: var(--capsule); border-color: var(--capsule); color: #fff; }
.btn.danger { color: #dc2626; border-color: #fecaca; background: #fef2f2; }
.btn:disabled { opacity: .45; cursor: not-allowed; }
.btn.block { width: 100%; margin-top: 8px; }
.mini { border: none; background: none; color: var(--text-2); cursor: pointer; font-size: 11px; padding: 2px 4px; }
.bar { display: flex; gap: 8px; align-items: flex-start; margin-bottom: 10px; }
.cat-bar { display: flex; flex-wrap: wrap; gap: 6px; flex: 1; min-width: 0; }
.chip { display: inline-flex; align-items: center; gap: 4px; padding: 5px 12px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg-card); cursor: pointer; }
.chip.active { background: var(--capsule); color: #fff; border-color: var(--capsule); }
.chip.active .mini { color: #e0e7ff; }
.manage-grid { display: grid; grid-template-columns: 190px 1fr; gap: 12px; align-items: start; }
.sub-list { padding: 8px; border-radius: var(--radius-lg); }
.sub-item { display: flex; justify-content: space-between; align-items: center; padding: 7px 10px; border-radius: var(--radius); cursor: pointer; }
.sub-item.active { background: color-mix(in srgb, var(--capsule) 14%, transparent); font-weight: 600; }
.batch-bar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; padding: 8px 10px; border-radius: var(--radius-lg); margin-bottom: 10px; }
.spacer, .grow { flex: 1; min-width: 0; }
.site-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 8px; }
.site-card { display: flex; align-items: center; gap: 7px; padding: 9px 11px; border-radius: var(--radius-lg); cursor: pointer; }
.site-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.site-title.invalid { color: #dc2626; text-decoration: line-through; }
.invalid-badge { color: #dc2626; border: 1px solid #fca5a5; border-radius: 4px; font-size: 10px; padding: 0 4px; }
.order { color: var(--text-2); font-size: 11px; }
.zones { display: flex; flex-direction: column; gap: 12px; }
.zone { padding: 14px; border-radius: var(--radius-lg); }
.zone h3 { font-size: 14px; margin-bottom: 8px; }
.zone-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.group-label { font-size: 12px; color: var(--text-2); margin: 10px 0 6px; }
.link-item { padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius-lg); margin-bottom: 8px; background: var(--bg-card); }
.link-item.row { display: flex; align-items: center; gap: 8px; }
.card-head { display: flex; align-items: center; gap: 8px; }
.card-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.link-actions { display: flex; gap: 6px; flex-shrink: 0; flex-wrap: wrap; justify-content: flex-end; }
.meta { color: var(--text-2); font-size: 11px; margin-top: 4px; word-break: break-all; }
.meta.inline { margin-left: 8px; }
.url { color: var(--primary); font-size: 12px; word-break: break-all; }
.note { color: var(--text-2); font-size: 11px; margin-bottom: 10px; line-height: 1.6; }
.empty { text-align: center; color: var(--text-2); padding: 26px 10px; }
.empty-inline { color: var(--text-2); padding: 5px; }
.form-zone { display: flex; flex-direction: column; gap: 12px; }
label { display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: var(--text-2); }
.input { padding: 8px 10px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--bg-1); color: var(--text-1); font-size: 13px; width: 100%; }
.inline-row { display: flex; gap: 8px; align-items: flex-end; }
.input.narrow { width: 90px; flex-shrink: 0; }
.check { flex-direction: row; align-items: center; padding-bottom: 9px; }
.actions { display: flex; justify-content: flex-end; gap: 8px; }
.partner-icon { width: 32px; height: 32px; border-radius: 6px; object-fit: contain; }
.mask { position: fixed; inset: 0; background: rgba(15, 23, 42, .45); display: flex; align-items: center; justify-content: center; padding: 14px; z-index: 50; }
.modal { width: 100%; max-width: 500px; max-height: 92vh; overflow-y: auto; border-radius: var(--radius-lg); padding: 16px; background: var(--bg-card); }
.modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.modal-body { display: flex; flex-direction: column; gap: 12px; }
.modal-foot { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
.modal-foot .left { margin-right: auto; }
.toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); background: #1e293b; color: #fff; padding: 9px 18px; border-radius: 999px; z-index: 60; font-size: 13px; box-shadow: var(--shadow); max-width: 92vw; text-align: center; }
.toast.error { background: #b91c1c; } .toast.warn { background: #c2410c; }
@media (max-width: 720px) {
  .stats { grid-template-columns: repeat(2, 1fr); }
  .manage-grid { grid-template-columns: 1fr; }
  .sub-list { display: flex; flex-wrap: wrap; gap: 4px; }
  .sub-item { border: 1px solid var(--border); }
  .btn.block { width: auto; margin-top: 0; }
  .card-head { align-items: flex-start; }
  .site-grid { grid-template-columns: 1fr 1fr; }
}
</style>
