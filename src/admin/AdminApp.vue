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
  <!-- 旧版布局（2026-12-31 按林要求改回）：container > main-card > 统计/页签/面板，无顶栏 -->
  <div class="container">
    <div class="main-card">
      <div class="stats-cards">
        <div class="stat-card-mini"><div class="stat-number blue">{{ stats.total }}</div><div class="stat-label">总站点</div></div>
        <div class="stat-card-mini"><div class="stat-number green">{{ stats.submissions }}</div><div class="stat-label">待审核</div></div>
        <div class="stat-card-mini"><div class="stat-number orange">{{ stats.feedback }}</div><div class="stat-label">反馈数</div></div>
        <div class="stat-card-mini"><div class="stat-number red">{{ stats.invalid }}</div><div class="stat-label">无效链接</div></div>
      </div>

      <div class="tabs-row"><div class="flex-row">
        <button v-for="t in ([['manage','数据管理'],['feedback','用户反馈'],['submissions','待审核'],['announcement','公告编辑'],['partners','合作伙伴']] as const)"
          :key="t[0]" class="tab-btn" :class="{ active: tab === t[0] }" @click="switchTab(t[0])">{{ t[1] }}</button>
      </div></div>

      <div v-if="loading" class="empty">加载中...</div>
      <div v-else-if="loadError" class="empty">加载失败：{{ loadError }}<br><button class="primary" @click="loadAll()">重试</button></div>

      <!-- 数据管理 -->
      <div v-else-if="tab === 'manage'" class="tab-panel">
        <div class="action-buttons-row">
          <button class="primary" @click="addCat">+ 一级分类</button>
          <button class="primary refresh-btn" :disabled="refreshing" @click="refreshCache">{{ refreshing ? '🔄 刷新中...' : '🔄 刷新缓存' }}</button>
        </div>
        <div class="cat-bar">
          <div v-for="c in categories" :key="c.id" class="cat-item" :class="{ active: c.id === currentCat }" @click="selectCat(c.id)">
            <span>{{ c.name }}</span><button class="rename-text-btn" @click.stop="editCat(c)">修改</button>
          </div>
          <span v-if="!categories.length" class="empty-inline">暂无分类</span>
        </div>
        <div class="batch-toolbar">
          <span class="batch-label">批量操作：</span>
          <span class="batch-count">已选 {{ selected.size }} 个</span>
          <button class="danger sm" :disabled="!selected.size" @click="batchDelete">🗑️ 删除</button>
          <button class="primary sm" :disabled="!selected.size" @click="batchMove">📦 移动</button>
          <button class="secondary sm" @click="selected = new Set()">清除选择</button>
          <button class="secondary sm" @click="selectAll">全选</button>
        </div>
        <div class="content-layout">
          <div class="sidebar">
            <button class="add-btn" @click="addSub">+ 子分类</button>
            <div class="sub-list">
              <div v-for="s in subsOf(currentCat)" :key="s.id" class="sub-item" :class="{ active: s.id === currentSub }"
                @click="currentSub = s.id; selected = new Set()">
                <span>{{ s.name }}</span><button class="rename-text-btn" @click.stop="editSub(s)">修改</button>
              </div>
              <div v-if="!subsOf(currentCat).length" class="empty">暂无子分类</div>
            </div>
          </div>
          <div class="main-content">
            <button class="add-btn" @click="addSite">+ 添加链接</button>
            <div class="site-list">
              <div v-if="!currentSites.length" class="empty">暂无站点</div>
              <div v-else class="site-list-grid">
                <div v-for="site in currentSites" :key="site.id" class="site-card-admin" @click="editSite(site)">
                  <input type="checkbox" class="site-card-admin-checkbox" :checked="selected.has(site.id)" @click.stop
                    @change="toggleSelect(site.id, ($event.target as HTMLInputElement).checked)">
                  <span class="site-card-admin-title" :class="{ invalid: site.is_valid === 0 }">{{ site.title }}<span v-if="site.is_valid === 0" class="invalid-badge">已失效</span></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 用户反馈 / 待确认 / 自检三区（旧版样式，三区功能保留） -->
      <div v-else-if="tab === 'feedback'" class="tab-panel">
        <div class="feedback-scroll">
          <div class="zone-head"><h3>用户反馈 <span v-if="feedback.length">({{ feedback.length }})</span></h3>
            <button class="primary sm" @click="loadFeedback">刷新列表</button></div>
          <div v-if="!feedback.length" class="empty">暂无反馈</div>
          <template v-for="g in feedbackGroups" :key="g.label">
            <h4 class="group-label">📅 {{ g.label }}</h4>
            <div v-for="item in g.items" :key="item.id" class="link-item">
              <div class="link-info"><strong>{{ item.title || '无标题' }}</strong>
                <div class="meta">于 {{ new Date(item.report_time).toLocaleString() }}</div></div>
              <div class="link-actions">
                <button class="primary sm" @click="item.site_id && replaceSite(item.site_id, item.id)">更换</button>
                <button class="secondary sm" @click="restoreFeedback(item)">恢复</button>
                <button v-if="item.site_id" class="danger sm" @click="deleteSite(item.site_id, item.title || '该站点')">删除</button>
              </div>
            </div>
          </template>

          <div class="zone-head zone-gap"><h3>待确认 · 疑似失效 <span v-if="pending.length">({{ pending.length }})</span></h3></div>
          <div v-if="!pending.length" class="empty">暂无待确认 🎉</div>
          <div v-for="item in pending" :key="item.id" class="link-item">
            <div class="link-info"><strong>{{ item.title || '无标题' }}</strong>
              <div><a class="url" :href="checkUrl(item.url) ? item.url : '#'" target="_blank" rel="noopener noreferrer">{{ item.url }}</a></div>
              <div v-if="metaOf(item, true)" class="meta">{{ metaOf(item, true) }}</div></div>
            <div class="link-actions wrap">
              <button class="primary sm" @click="pendingConfirm(item.id, 'valid')">确认有效</button>
              <button class="danger sm" @click="pendingConfirm(item.id, 'invalid')">确认失效</button>
              <button class="secondary sm" @click="replaceSite(item.id)">更换</button>
              <button class="danger sm" @click="deleteSite(item.id, item.title || '该站点')">删除</button>
            </div>
          </div>

          <div class="zone-head zone-gap"><h3>自检报告 · 无效链接 <span v-if="invalid.length">({{ invalid.length }})</span></h3></div>
          <p v-if="invalidNote" class="note">{{ invalidNote }}</p>
          <div v-if="!invalid.length" class="empty">暂无自检无效链接 🎉</div>
          <div v-for="item in invalid" :key="item.id" class="link-item">
            <div class="link-info"><strong>{{ item.title || '无标题' }}</strong>
              <div v-if="metaOf(item)" class="meta">{{ metaOf(item) }}</div></div>
            <div class="link-actions">
              <button class="primary sm" @click="replaceSite(item.id)">更换</button>
              <button class="secondary sm" @click="restoreInvalid(item.id)">恢复</button>
              <button class="danger sm" @click="deleteSite(item.id, item.title || '该站点')">删除</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 待审核 -->
      <div v-else-if="tab === 'submissions'" class="tab-panel">
        <div class="submissions-list">
          <div v-if="!submissions.length" class="empty">暂无待审核投稿</div>
          <div v-for="item in [...submissions].sort((a, b) => b.submit_time - a.submit_time)" :key="item.id" class="link-item">
            <div class="link-info"><strong>{{ item.title }}</strong>
              <div class="meta">{{ new Date(item.submit_time).toLocaleString() }} · {{ item.url }}</div></div>
            <div class="link-actions"><button class="primary sm" @click="openSubmission(item)">编辑</button></div>
          </div>
        </div>
      </div>

      <!-- 公告编辑 -->
      <div v-else-if="tab === 'announcement'" class="tab-panel">
        <div class="announcement-form-container">
          <div class="form-row"><label>公告标题</label><input v-model="ann.title" type="text" placeholder="请输入公告标题" maxlength="200"></div>
          <div class="form-row"><label>重要提示（红色醒目提示，不填则不显示）</label>
            <textarea v-model="ann.important" placeholder="例如：系统升级通知、重要变更等..." rows="2"></textarea></div>
          <div class="form-row">
            <div class="form-row-head"><label>更新内容列表</label>
              <button type="button" class="primary sm add-green" @click="ann.updates.push('')">+ 添加一条</button></div>
            <div class="row-list">
              <div v-for="(_, i) in ann.updates" :key="i" class="inline-row">
                <input v-model="ann.updates[i]" placeholder="例如：全新界面设计：更加现代化">
                <button class="danger sm" @click="ann.updates.splice(i, 1)">×</button>
              </div>
            </div>
          </div>
          <div class="form-row">
            <div class="form-row-head"><label>底部高亮标签（如邀请码）</label>
              <button type="button" class="primary sm" @click="ann.tags.push({ text: '', color: 'blue' })">+ 添加标签</button></div>
            <div class="row-list">
              <div v-for="(t, i) in ann.tags" :key="i" class="inline-row">
                <input v-model="t.text" placeholder="例如：邀请码：688">
                <select v-model="t.color" class="narrow">
                  <option value="blue">蓝色</option><option value="green">绿色</option>
                  <option value="red">红色</option><option value="orange">橙色</option>
                </select>
                <button class="danger sm" @click="ann.tags.splice(i, 1)">×</button>
              </div>
            </div>
          </div>
          <div class="form-row"><label>公告日期</label><input v-model="ann.date" type="date"></div>
        </div>
        <div class="announcement-footer">
          <label class="check"><input v-model="ann.active" type="checkbox">启用公告</label>
          <div class="footer-btns">
            <button class="secondary" @click="clearAnnouncement">清除</button>
            <button class="primary" @click="saveAnnouncement">发布</button>
          </div>
        </div>
      </div>

      <!-- 合作伙伴 -->
      <div v-else-if="tab === 'partners'" class="tab-panel">
        <div class="partners-wrap">
          <div class="partner-box">
            <div class="form-row-head"><label class="box-label">📢 合作公告</label>
              <button class="primary sm" @click="savePartnerIntro">保存</button></div>
            <textarea v-model="partnerIntro" rows="2" maxlength="500"></textarea>
          </div>
          <div class="partner-box">
            <div class="box-label box-gap">🤝 合作伙伴</div>
            <div class="partner-grid">
              <div class="field"><label>网站链接 *</label><input v-model="partnerForm.url" type="text" placeholder="https://example.com" maxlength="500"></div>
              <div class="field"><label>网站标题 *</label><input v-model="partnerForm.name" type="text" placeholder="合作伙伴名称" maxlength="100"></div>
            </div>
            <div class="partner-grid-icon">
              <div class="field"><label>完整图标</label><input v-model="partnerForm.icon" type="text" placeholder="https://example.com/icon.png" maxlength="500"></div>
              <button class="primary add-partner-btn" @click="addPartner">添加</button>
            </div>
          </div>
          <div class="partner-box partner-list-box">
            <div class="box-label box-gap">📋 合作伙伴列表</div>
            <div class="partner-admin-list">
              <div v-if="!partners.length" class="empty">🎉 期待你的加入...</div>
              <div v-for="p in partners" :key="p.id" class="link-item">
                <img v-if="p.icon && checkUrl(p.icon)" :src="p.icon" class="partner-icon" alt="" @error="($event.target as HTMLImageElement).style.display = 'none'">
                <div class="link-info"><strong>{{ p.name }}</strong></div>
                <div class="link-actions">
                  <button class="secondary sm" @click="editPartner(p)">编辑</button>
                  <button class="danger sm" @click="deletePartner(p)">删除</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 通用弹窗（旧版 modal） -->
  <div v-if="modal.open" class="modal show" @click.self="closeModal">
    <div class="modal-body">
      <div class="modal-header"><h3 class="modal-title">{{ modal.title }}</h3>
        <button class="modal-close-btn" @click="closeModal">&times;</button></div>
      <div class="modal-content">
        <template v-if="['addCat','editCat','addSub','editSub'].includes(modal.kind)">
          <div class="form-row"><label>名称</label><input v-model="form.name"></div>
          <div class="form-row"><label>排序值（数字越小越靠前）</label><input v-model.number="form.order" type="number" step="1"></div>
        </template>
        <template v-else-if="['addSite','editSite','replace'].includes(modal.kind)">
          <div class="form-row"><label>标题</label><input v-model="form.title"></div>
          <div class="form-row"><label>图标</label><input v-model="form.icon"></div>
          <div class="form-row"><label>网址</label>
            <div class="inline-row"><input v-model="form.url">
              <button type="button" class="primary fetch-btn" :disabled="fetchingInfo" @click="fetchSiteInfo">{{ fetchingInfo ? '获取中...' : '自动获取信息' }}</button></div>
          </div>
          <div class="form-row"><label>描述</label><textarea v-model="form.desc" rows="3"></textarea></div>
          <div v-if="modal.kind !== 'replace'" class="form-row"><label>排序值</label><input v-model.number="form.order" type="number" step="1"></div>
        </template>
        <template v-else-if="modal.kind === 'batchMove'">
          <div class="form-row"><label>选择目标子分类</label>
            <select v-model.number="form.targetSub">
              <optgroup v-for="c in categories" :key="c.id" :label="c.name">
                <option v-for="s in subsOf(c.id)" :key="s.id" :value="s.id">{{ s.name }}</option>
              </optgroup>
            </select></div>
          <p class="meta">将移动 {{ selected.size }} 个站点到选中的子分类</p>
        </template>
        <template v-else-if="modal.kind === 'editPartner'">
          <div class="form-row"><label>网站标题</label><input v-model="form.name" maxlength="100"></div>
          <div class="form-row"><label>网站链接</label><input v-model="form.url" maxlength="500"></div>
          <div class="form-row"><label>完整图标</label><input v-model="form.icon" maxlength="500" placeholder="https://example.com/icon.png"></div>
        </template>
      </div>
      <div class="modal-footer">
        <button v-if="modal.kind.startsWith('edit')" class="danger left" @click="deleteInModal">删除</button>
        <button class="secondary" @click="closeModal">取消</button>
        <button class="primary" :disabled="submitting" @click="submitModal">{{ submitting ? '提交中…' : '确认' }}</button>
      </div>
    </div>
  </div>

  <!-- 投稿详情弹窗 -->
  <div v-if="subModal.open" class="modal show" @click.self="subModal.open = false">
    <div class="modal-body">
      <div class="modal-header"><h3 class="modal-title">📝 投稿详情</h3>
        <button class="modal-close-btn" @click="subModal.open = false">&times;</button></div>
      <div class="modal-content">
        <div class="form-row"><label>标题</label><input v-model="subForm.title"></div>
        <div class="form-row"><label>网址</label><input v-model="subForm.url"></div>
        <div class="form-row"><label>描述</label><textarea v-model="subForm.desc" rows="3"></textarea></div>
        <div class="form-row"><label>图标</label><input v-model="subForm.icon"></div>
        <div class="form-row"><label>联系方式</label><input v-model="subForm.contact"></div>
        <div class="form-row"><label>目标子分类</label>
          <select v-model.number="subModal.targetSub" @change="onSubTargetChange">
            <optgroup v-for="c in categories" :key="c.id" :label="c.name">
              <option v-for="s in subsOf(c.id)" :key="s.id" :value="s.id">{{ s.name }}</option>
            </optgroup>
          </select></div>
        <div class="form-row"><label>排序值（最小空缺自动补位，可手动修改）</label>
          <input v-model.number="subModal.order" type="number" step="1" min="0"></div>
      </div>
      <div class="modal-footer space-between">
        <button class="danger" @click="rejectSubmission">拒绝</button>
        <button class="primary" @click="approveSubmission">保存修改</button>
      </div>
    </div>
  </div>

  <div v-if="toast.show" class="toast show" :class="toast.type">{{ toast.msg }}</div>
</template>

<style scoped>
.container, .modal, .toast {
    --primary-color: #4361ee;
    --secondary-color: #3a0ca3;
    --success-color: #10b981;
    --warning-color: #f59e0b;
    --error-color: #ef4444;
    --text-primary: #2b2d42;
    --text-secondary: #6c757d;
    --bg-primary: #ffffff;
    --bg-secondary: #f8f9fa;
    --bg-card: #ffffff;
    --border-color: #e9ecef;
    --radius: 6px;
    --transition: all 0.2s ease;
}


.container *, .modal * { box-sizing: border-box; -ms-overflow-style: none; scrollbar-width: none; }
.container ::-webkit-scrollbar, .modal ::-webkit-scrollbar { display: none; width: 0; height: 0; }

.container { height: 100dvh; padding: 10px; background: var(--bg-secondary); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 13px; line-height: 1.5; color: var(--text-primary); display: flex; flex-direction: column; display: flex; flex-direction: column; max-width: 1220px; margin: 0 auto; width: 100%; overflow: hidden; }

.stats-cards { display: flex; flex-direction: row; gap: 8px; margin-bottom: 10px; flex-shrink: 0; }
.stat-card-mini { flex: 1; background: var(--bg-card); border-radius: var(--radius); padding: 6px 4px; border: 1px solid var(--border-color); display: flex; flex-direction: column-reverse; align-items: center; justify-content: center; text-align: center; }
.stat-card-mini .stat-number { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 1px; }
.stat-card-mini .stat-label { font-size: 11px; color: var(--text-secondary); }
.stat-card-mini .stat-number.blue { color: var(--primary-color); }
.stat-card-mini .stat-number.green { color: var(--success-color); }
.stat-card-mini .stat-number.orange { color: var(--warning-color); }
.stat-card-mini .stat-number.red { color: var(--error-color); }

.main-card { background: var(--bg-card); border-radius: var(--radius); padding: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.02); border: 1px solid var(--border-color); flex: 1; display: flex; flex-direction: column; overflow: hidden; }

.tabs-row { margin-bottom: 10px; flex-shrink: 0; overflow-x: auto; white-space: nowrap; }
.tabs-row .flex-row { display: inline-flex; gap: 8px; padding-bottom: 2px; }
.tab-btn { padding: 8px 16px; border-radius: var(--radius); background: var(--bg-secondary); color: var(--text-secondary); cursor: pointer; font-size: 13px; font-weight: 500; transition: var(--transition); border: none; outline: none; }
.tab-btn.active { background: var(--primary-color); color: #fff; }

.tab-panel { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
#manageTab { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

.action-buttons-row { display: flex; gap: 8px; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 8px; margin-bottom: 10px; }
.action-buttons-row button { flex-shrink: 0; min-width: 80px; white-space: nowrap; padding: 8px 12px; font-size: 13px; border-radius: var(--radius); display: inline-flex; align-items: center; justify-content: center; font-weight: 500; }

.cat-bar { width: 100%; padding: 6px 8px; background: var(--bg-secondary); border-radius: var(--radius); margin-bottom: 10px; display: flex; gap: 8px; align-items: center; overflow-x: auto; flex-wrap: nowrap; flex-shrink: 0; border: 1px solid var(--border-color); }

.cat-item { position: relative; flex-shrink: 0; border-radius: var(--radius); background: var(--bg-card); cursor: pointer; white-space: nowrap; font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; border: 1px solid var(--border-color); transition: var(--transition); }
.cat-item.active { background: var(--primary-color); color: #fff; border-color: var(--primary-color); }
.cat-item span { padding: 6px 12px; display: inline-block; }
.cat-item .rename-text-btn { display: none; background: var(--primary-color); color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; padding: 4px 8px; margin-right: 6px; }
.cat-item.active .rename-text-btn { background: #fff; color: var(--primary-color); }
.cat-item.show-edit .rename-text-btn { display: inline-flex; align-items: center; justify-content: center; }

.content-layout { display: flex; gap: 10px; flex: 1; min-height: 0; flex-direction: row; }
.sidebar, .main-content { background: var(--bg-secondary); border-radius: var(--radius); padding: 10px; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--border-color); }
.sidebar { flex: 0 0 240px; }
.main-content { flex: 1; }

.sub-list, .site-list, .feedback-list, .submissions-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }

.sub-item { display: flex; align-items: center; justify-content: space-between; background: var(--bg-card); border-radius: var(--radius); border: 1px solid var(--border-color); cursor: pointer; transition: var(--transition); }
.sub-item span { flex: 1; padding: 8px 12px; font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sub-item.active { background: #e0f2fe; color: #0369a1; border-color: #7dd3fc; }
.sub-item .rename-text-btn { display: none; background: var(--primary-color); color: #fff; border: none; border-radius: 4px; cursor: pointer; font-size: 11px; padding: 4px 8px; margin-right: 6px; }
.sub-item.active .rename-text-btn { background: #fff; color: #0369a1; }
.sub-item.show-edit .rename-text-btn { display: inline-flex; align-items: center; justify-content: center; }

.link-item { background: var(--bg-card); border-radius: var(--radius); padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; gap: 8px; border: 1px solid var(--border-color); }
.link-info { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.link-info strong { font-size: 13px; font-weight: 500; color: var(--text-primary); }
.link-actions { flex-shrink: 0; display: flex; gap: 6px; }

.add-btn { width: 100%; height: 36px; margin-bottom: 8px; font-size: 13px; border-radius: var(--radius); background: var(--primary-color); color: #fff; border: none; cursor: pointer; font-weight: 500; transition: var(--transition); flex-shrink: 0; }
.add-btn:hover { background: var(--secondary-color); }

button { border: none; border-radius: var(--radius); padding: 6px 12px; font-size: 12px; cursor: pointer; transition: var(--transition); font-family: inherit; }
button.primary { background: var(--primary-color); color: #fff; }
button.primary:hover { background: var(--secondary-color); }
button.danger { background: var(--error-color); color: #fff; }
button.danger:hover { background: #dc2626; }
button.secondary { background: var(--text-secondary); color: #fff; }
button.secondary:hover { background: #475569; }
button.success { background: var(--success-color); color: #fff; }
button.success:hover { background: #059669; }
button.warning { background: var(--warning-color); color: #fff; }
button.warning:hover { background: #d97706; }
button.sm { padding: 4px 10px; font-size: 11px; }
button:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }

input, select, .form-input { width: 100%; padding: 8px 12px !important; border: 1px solid var(--border-color); border-radius: var(--radius); font-size: 13px; background: var(--bg-card); color: var(--text-primary); outline: none; font-family: inherit; box-sizing: border-box; transition: border-color 0.2s; }
textarea {
    width: 100%; padding: 8px 12px !important; border: 1px solid var(--border-color); border-radius: var(--radius); 
    font-size: 13px;
    background: var(--bg-card); color: var(--text-primary); outline: none; font-family: inherit; box-sizing: border-box; 
    transition: border-color 0.2s;
    overflow-y: hidden;
    resize: none;
    line-height: 1.5;
    min-height: 36px;
}
input:focus, select:focus, textarea:focus { border-color: var(--primary-color); }

.modal { 
    position: fixed; inset: 0; 
    background: rgba(15,23,42,0.4); 
    backdrop-filter: blur(2px); 
    display: flex; align-items: center; justify-content: center; 
    z-index: 99; opacity: 0; visibility: hidden; 
    transition: var(--transition); 
    padding: 20px; 
    box-sizing: border-box; 
}
.modal.show { opacity: 1; visibility: visible; }

.modal-body { 
    background: var(--bg-card); 
    border-radius: 8px; 
    width: 100%; 
    max-width: 500px; 
    max-height: 85vh; 
    display: flex; 
    flex-direction: column; 
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.2); 
    transform: translateY(10px) scale(0.98); 
    transition: transform 0.2s; 
    border: 1px solid var(--border-color); 
    overflow: hidden; 
}
.modal.show .modal-body { transform: translateY(0) scale(1); }

.modal-header { 
    padding: 16px 20px; 
    border-bottom: 1px solid var(--border-color); 
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    flex-shrink: 0; 
    background: var(--bg-card); 
}
.modal-title { 
    font-size: 15px; 
    font-weight: 600; 
    color: var(--text-primary); 
    margin: 0; 
}
.modal-close-btn { 
    background: none; 
    border: none; 
    font-size: 22px; 
    cursor: pointer; 
    color: var(--text-secondary); 
    padding: 0; 
    line-height: 1; 
}
.modal-close-btn:hover { color: var(--text-primary); }

.modal-content { 
    padding: 20px; 
    overflow-y: auto; 
    flex: 1; 
    min-height: 0; 
}

.modal-footer { 
    padding: 14px 20px; 
    border-top: 1px solid var(--border-color); 
    display: flex; 
    justify-content: flex-end; 
    gap: 10px; 
    flex-shrink: 0; 
    background: var(--bg-card); 
}

.toast { position: fixed; bottom: 20px; left: 50%; transform: translate(-50%, 10px); padding: 10px 20px; border-radius: 20px; font-size: 13px; font-weight: 500; color: #fff; z-index: 9999; opacity: 0; visibility: hidden; transition: var(--transition); white-space: nowrap; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.toast.show { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
.toast.success { background: var(--success-color); }
.toast.error { background: var(--error-color); }
.toast.warn { background: var(--warning-color); }
.toast.info { background: var(--primary-color); }

.hidden { display: none !important; }
.form-row { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
.form-row label { font-size: 12px; font-weight: 500; color: var(--text-secondary); }

.batch-toolbar { display: flex; gap: 8px; flex-wrap: nowrap; overflow-x: auto; padding: 8px 12px; margin-bottom: 10px; background: var(--bg-secondary); border-radius: var(--radius); border: 1px solid var(--border-color); align-items: center; flex-shrink: 0; }
.batch-toolbar .batch-label { font-size: 12px; font-weight: 500; color: var(--text-secondary); flex-shrink: 0; }
.batch-toolbar .batch-count { font-size: 12px; color: var(--primary-color); font-weight: 600; flex-shrink: 0; }
.batch-toolbar button { flex-shrink: 0; padding: 6px 12px; font-size: 12px; border-radius: var(--radius); }

.site-list-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; align-items: stretch; }

.site-card-admin { 
    background: var(--bg-card); 
    border-radius: var(--radius); 
    padding: 10px 12px; 
    border: 1px solid var(--border-color); 
    display: flex; 
    flex-direction: row; 
    align-items: center; 
    gap: 8px; 
    transition: var(--transition); 
    position: relative; 
    cursor: pointer; 
}
.site-card-admin:hover { border-color: var(--primary-color); box-shadow: 0 2px 6px rgba(67,97,238,0.1); transform: translateY(-1px); }

.site-card-admin-checkbox { 
    width: 18px; 
    height: 18px; 
    cursor: pointer; 
    flex-shrink: 0; 
    margin: 0; 
    accent-color: var(--primary-color); 
}

.site-card-admin-title { 
    font-size: 13px; 
    font-weight: 500; 
    text-align: left; 
    color: var(--text-primary); 
    display: -webkit-box; 
    -webkit-line-clamp: 2; 
    -webkit-box-orient: vertical; 
    overflow: hidden; 
    line-height: 1.4; 
    flex: 1; 
}

@media (max-width: 992px) {
    .site-list-grid { grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 8px; }
    .sidebar { flex: 0 0 200px; }
}

@media (max-width: 768px) {
    body { padding: 8px; }
    .main-card { padding: 10px; }
    .stat-card-mini { padding: 4px 2px; }
    .stat-card-mini .stat-number { font-size: 15px; }
    .stat-card-mini .stat-label { font-size: 10px; }
    
    .content-layout { flex-direction: row !important; gap: 8px; }
    .sidebar { flex: 0 0 40%; padding: 8px; }
    .main-content { flex: 1; padding: 8px; }
    
    .site-list-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 8px; }
    .site-card-admin { padding: 8px; }
    .site-card-admin-title { font-size: 12px; }
    
    input, textarea, select { font-size: 16px !important; }
    textarea { font-size: 14px !important; }
    
    .modal-body { padding: 0; max-width: 95%; }
    .modal-header { padding: 14px 16px; }
    .modal-content { padding: 16px; }
    .modal-footer { padding: 12px 16px; }
}

/* 旧版补充：三区/公告/合作伙伴/弹窗细节 */
.refresh-btn { background: var(--success-color) !important; }
.cat-item.active .rename-text-btn, .sub-item.active .rename-text-btn { display: inline-flex; align-items: center; justify-content: center; }
.empty { text-align: center; color: var(--text-secondary); padding: 20px; font-size: 13px; }
.empty-inline { color: var(--text-secondary); padding: 6px; }
.site-card-admin-title.invalid { color: var(--error-color); text-decoration: line-through; }
.invalid-badge { color: var(--error-color); border: 1px solid #fca5a5; border-radius: 4px; font-size: 10px; padding: 0 4px; margin-left: 6px; text-decoration: none; display: inline-block; }
.feedback-scroll { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
.zone-head { display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
.zone-head h3 { font-size: 13px; font-weight: 600; }
.zone-gap { margin-top: 12px; }
.group-label { font-size: 12px; margin: 2px 0; }
.meta { font-size: 11px; color: #999; margin-top: 2px; word-break: break-all; }
.url { color: var(--primary-color); font-size: 12px; word-break: break-all; }
.note { color: var(--text-secondary); font-size: 11px; line-height: 1.6; }
.link-actions.wrap { flex-wrap: wrap; justify-content: flex-end; }
.announcement-form-container { flex: 1; overflow-y: auto; padding-right: 4px; padding-bottom: 10px; }
.form-row-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.form-row-head label { margin: 0; }
.add-green { background: var(--success-color); }
.row-list { display: flex; flex-direction: column; gap: 8px; }
.inline-row { display: flex; gap: 8px; align-items: center; }
.inline-row input { flex: 1; min-width: 0; }
.inline-row select.narrow { width: 90px; flex-shrink: 0; }
.announcement-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border-color); flex-shrink: 0; background: var(--bg-card); }
.check { display: flex; align-items: center; gap: 8px; white-space: nowrap; font-size: 13px; font-weight: 500; cursor: pointer; }
.check input { width: 16px; height: 16px; accent-color: var(--primary-color); }
.footer-btns { display: flex; gap: 10px; }
.partners-wrap { display: flex; flex-direction: column; gap: 16px; height: 100%; overflow: hidden; padding: 4px 0; }
.partner-box { background: var(--bg-secondary); border-radius: var(--radius); padding: 14px; border: 1px solid var(--border-color); flex-shrink: 0; }
.box-label { font-size: 13px; font-weight: 600; color: var(--text-primary); }
.box-gap { margin-bottom: 10px; }
.partner-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; }
.partner-grid-icon { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: end; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 11px; color: var(--text-secondary); }
.add-partner-btn { padding: 8px 20px; font-size: 13px; white-space: nowrap; height: 36px; flex-shrink: 0; }
.partner-list-box { flex: 1; min-height: 0; padding: 12px; overflow: hidden; display: flex; flex-direction: column; }
.partner-admin-list { flex: 1; overflow-y: auto; padding-right: 4px; display: flex; flex-direction: column; gap: 8px; }
.partner-icon { width: 32px; height: 32px; border-radius: 6px; object-fit: contain; flex-shrink: 0; }
.fetch-btn { flex-shrink: 0; white-space: nowrap; }
.modal-footer .left { margin-right: auto; }
.modal-footer.space-between { justify-content: space-between; }
@media (max-width: 768px) { .container { padding: 8px; } }

</style>
