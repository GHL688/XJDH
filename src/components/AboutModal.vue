<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
// 关于网站：旧站 about.js + about.css 逐项复刻（头图/信息卡/logo卡/简介/免责/
// QQ·GitHub·爱发电·站长の空间/关闭），爱发电打开打赏弹窗（QQ/微信/支付宝二维码+说明+支持者名单）
const props = defineProps<{ open: boolean; donate?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const donateOpen = ref(false)
const donateType = ref<'qq' | 'wechat' | 'alipay' | 'help'>('qq')
const qrBroken = ref(false)
const qrSrc = ref('https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=4&data=https%3A%2F%2Fxjdh688.ccwu.cc')
function onQrError() { if (!qrSrc.value.includes('zxki')) qrSrc.value = 'https://api.zxki.cn/api/qr?text=https%3A%2F%2Fxjdh688.ccwu.cc'; else qrBroken.value = true }
const fileEl = ref<HTMLInputElement | null>(null)
const backupMsg = ref('')
// 本地数据备份/恢复：白名单键，排除 device_id、submit_contact 与各类缓存
const BACKUP_KEYS = ['starlink_theme','theme','starlink_recent_sites','recent_visits','search_history','submit_draft','musicPlayer.playMode','musicPlayer.volume','weather_city','weather_manual_city','weather_manual_province','weather_use_auto_location','userLocation','xjdh-hot-platform','xjdh_gomoku_stats','fish_counts','uploadHistory']
const BACKUP_PREFIX = ['starlink_']
const BACKUP_EXCLUDE = ['starlink_nav_data_','device_id','submit_contact','nav_icon_cache','sidebar_wallpaper_cache','holidayDataCache','nav_refresh_required']
function backupAllowed(k: string) { return !BACKUP_EXCLUDE.some(x => k.startsWith(x)) && (BACKUP_KEYS.includes(k) || BACKUP_PREFIX.some(x => k.startsWith(x))) }
function exportLocal() {
  const data: Record<string, string> = {}
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && backupAllowed(k)) data[k] = localStorage.getItem(k) || '' }
  const blob = new Blob([JSON.stringify({ app: 'xjdh', version: 1, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '星聚导航本地备份.json'; a.click(); URL.revokeObjectURL(a.href)
  backupMsg.value = `已导出 ${Object.keys(data).length} 项`
}
async function importLocal(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return
  try {
    const j = JSON.parse(await f.text())
    if (j.app !== 'xjdh' || !j.data || typeof j.data !== 'object') throw new Error('bad')
    let n = 0
    for (const [k, v] of Object.entries(j.data)) if (backupAllowed(k) && typeof v === 'string') { localStorage.setItem(k, v); n++ }
    backupMsg.value = `已恢复 ${n} 项，即将刷新…`
    setTimeout(() => location.reload(), 800)
  } catch { backupMsg.value = '导入失败：不是有效的星聚导航备份文件' }
}
const supporters = ['凪💭','Aurora叙','하늘별','屿风眠','月见·凛','星落6秒','雾栖鹤','Luna禾','云隙光','달빛','晚舟载梦行','橘色风','诗藏雾里','风渡Aurora','安☆','星野の信','山茶吻风','云禾向晚','夏·星眠','雾漫屿','凪の彼方','月叙温柔','光','橘光映雪','星河赴','屿安岁静','风禾叙','晚叙·雪','严一','星落指尖','雾里寻星','하늘길','月见山青','云间藏月','梦渡星河','星眠序','风吻麦','雾屿栖鹤','凪风·夏','晚舟归港']
const qr: Record<string, string> = { qq: '/assets/images/qq.png', wechat: '/assets/images/wx.png', alipay: '/assets/images/zfb.png' }
function openDonate() { emit('close'); setTimeout(() => { donateType.value = 'qq'; donateOpen.value = true }, 300) }
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (donateOpen.value) donateOpen.value = false
  else if (props.open) emit('close')
}
watch(() => props.donate, v => { if (v) { donateType.value = 'qq'; donateOpen.value = true } }, { immediate: true })
onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>
<template>
<Teleport to="body">
  <Transition name="about">
    <div v-if="open" class="about-modal" @click.self="emit('close')">
      <div class="about-modal-content" role="dialog" aria-modal="true" aria-label="关于网站">
        <div class="about-header">
          <div class="about-header-bg"></div>
          <div class="about-header-overlay"></div>
          <div class="about-header-content">
            <div class="about-header-left">
              <div class="info-card">开发者：神木Ai</div>
              <div class="info-card">网站版本：v1.6.8</div>
              <div class="info-card">更新日期：2026-12-01</div>
            </div>
            <div class="about-header-right logo-card">
              <div class="about-brand-logo"><img class="about-logo-img" src="/assets/logo-512.webp" alt="星聚导航Logo"></div>
              <div class="about-brand-title">星聚导航</div>
              <div class="about-brand-subtitle">聚散落星光，抵达每一站</div>
            </div>
          </div>
        </div>
        <div class="about-main-content"><div class="about-cards">
          <div class="about-card">
            <div class="card-icon intro-icon"><i class="fas fa-info-circle"></i></div>
            <div class="card-content"><h3>简介</h3>
              <p>星聚导航是免费的个人导航站，前端开源（MIT）、后端私有，自部署需自备接口。汇聚 750+ 精选网站，每日巡检标注失效；集成搜索、音乐、天气、壁纸与工具，支持投稿、深浅色和 PWA。个人持续维护，优化改良、迭代更新中。</p>
            </div>
          </div>
          <div class="about-card">
            <div class="card-icon qr-icon"><i class="fas fa-qrcode"></i></div>
            <div class="card-content"><h3>扫码访问</h3>
              <p>手机扫码打开星聚导航，或分享给朋友。</p>
              <img v-if="!qrBroken" class="site-qr" :src="qrSrc" alt="星聚导航二维码" width="112" height="112" loading="lazy" @error="onQrError">
              <p v-else>https://xjdh688.ccwu.cc</p>
            </div>
          </div>
          <div class="about-card">
            <div class="card-icon backup-icon"><i class="fas fa-database"></i></div>
            <div class="card-content"><h3>本地数据备份</h3>
              <p>最近访问、主题、搜索记录、投稿草稿、游戏进度等只存在本机浏览器。导出 JSON 可换机恢复（不含设备标识与联系邮箱）。</p>
              <div class="backup-btns">
                <button class="backup-btn" @click="exportLocal">导出备份</button>
                <button class="backup-btn" @click="fileEl?.click()">导入恢复</button>
                <input ref="fileEl" type="file" accept="application/json,.json" hidden @change="importLocal">
              </div>
              <p v-if="backupMsg" class="backup-msg">{{ backupMsg }}</p>
            </div>
          </div>
          <div class="about-card">
            <div class="card-icon disclaimer-icon"><i class="fas fa-exclamation-triangle"></i></div>
            <div class="card-content"><h3>免责声明</h3>
              <p>本站免费使用、前端开源（MIT 协议，后端未开放），链接来自公开网络与访客投稿，投稿经审核后上架；我们会每日巡检并标注失效链接，但不对第三方网站的内容与安全作担保。如有侵权或不当内容，请联系我们核实删除。详情见<a href="/pages/others/privacy-terms.html" target="_blank" rel="noopener">《隐私政策与用户协议》</a>。</p>
            </div>
          </div>
        </div></div>
        <div class="about-footer"><div class="about-action-buttons">
          <div class="about-social-buttons">
            <a class="about-social-btn qq-btn" href="https://wpa.qq.com/msgrd?v=3&uin=1595126534&site=qq&menu=yes" target="_blank" rel="noopener" aria-label="QQ联系"><i class="fab fa-qq"></i><span class="tooltip-text">QQ联系</span></a>
            <a class="about-social-btn github-btn" href="https://github.com/GHL688/XJDH" target="_blank" rel="noopener" aria-label="GitHub仓库"><i class="fab fa-github"></i><span class="tooltip-text">GitHub仓库</span></a>
            <button class="about-social-btn donate-btn" aria-label="爱发电支持" @click="openDonate"><i class="fas fa-heart"></i><span class="tooltip-text">爱发电支持</span></button>
            <a class="about-social-btn space-btn" href="https://zzzskj.ccwu.cc" target="_blank" rel="noopener" aria-label="站长の空间"><i class="fas fa-user-secret"></i><span class="tooltip-text">站长の空间</span></a>
          </div>
          <button class="about-close-btn" @click="emit('close')">关闭</button>
        </div></div>
      </div>
    </div>
  </Transition>
  <Transition name="about">
    <div v-if="donateOpen" class="donate-modal" @click.self="donateOpen = false">
      <div class="donate-modal-content" role="dialog" aria-modal="true" aria-label="爱发电支持">
        <div class="donate-top">
          <div class="donate-card-wrapper"><div class="left-buttons-grid">
            <button class="donate-method-btn" :class="{ active: donateType === 'qq' }" style="color:#6BC5FF;border-color:#6BC5FF" aria-label="QQ" @click="donateType = 'qq'"><svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12z"/><circle cx="8.5" cy="12" r=".7" fill="currentColor"/><circle cx="12" cy="12" r=".7" fill="currentColor"/><circle cx="15.5" cy="12" r=".7" fill="currentColor"/></svg></button>
            <button class="donate-method-btn" :class="{ active: donateType === 'wechat' }" style="color:#7ED321;border-color:#7ED321" aria-label="微信" @click="donateType = 'wechat'"><i class="fab fa-weixin"></i></button>
            <button class="donate-method-btn" :class="{ active: donateType === 'alipay' }" style="color:#1677FF;border-color:#1677FF" aria-label="支付宝" @click="donateType = 'alipay'"><i class="fab fa-alipay"></i></button>
            <button class="donate-method-btn" :class="{ active: donateType === 'help' }" style="color:#FFD166;border-color:#FFD166" aria-label="使用说明" @click="donateType = 'help'"><i class="fas fa-question-circle"></i></button>
          </div></div>
          <div class="donate-card-wrapper">
            <div v-if="donateType !== 'help'" class="qrcode-content"><img :src="qr[donateType]" :alt="donateType"></div>
            <div v-else class="help-content"><div class="help-inner">
              <div class="help-title">📖 使用说明</div>
              <div class="help-steps"><p>1. 选择左侧支付方式</p><p>2. 使用对应App扫描</p><p>3. 输入您想支持的金额</p><p>4. 备注留下您的名字</p></div>
            </div></div>
          </div>
        </div>
        <div class="supporters-wrapper">
          <div class="supporters-header"><div class="supporters-title">🎖️ 支持者名单</div><div class="supporters-thanks">✨ 感谢您的每一份支持 ✨</div></div>
          <div class="supporters-list"><span v-for="n in supporters" :key="n" class="supporter-name">{{ n }}</span></div>
        </div>
      </div>
      <button class="donate-close-btn" aria-label="关闭" @click="donateOpen = false"><i class="fas fa-times"></i></button>
    </div>
  </Transition>
</Teleport>
</template>
<style scoped>
.about-modal{position:fixed;inset:0;background:rgba(0,0,0,.4);backdrop-filter:blur(2px);display:flex;align-items:center;justify-content:center;z-index:10000;padding:12px;box-sizing:border-box}
.about-modal-content{display:flex;flex-direction:column;background:var(--glass-bg);backdrop-filter:var(--glass-blur);-webkit-backdrop-filter:var(--glass-blur);border:1px solid var(--glass-border);border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.15);max-width:420px;width:100%;max-height:90vh}
.about-header{position:relative;padding:12px;min-height:100px;display:flex;align-items:stretch;overflow:hidden}
.about-header-bg{position:absolute;inset:0;background-image:url('/assets/images/wallpaper-about.webp');background-size:cover;background-position:center;z-index:1}
.about-header-overlay{position:absolute;inset:0;background:linear-gradient(135deg,rgba(67,97,238,.4),rgba(58,12,163,.3));z-index:2}
.about-header-content{display:flex;justify-content:space-between;align-items:stretch;width:100%;position:relative;z-index:3;gap:10px}
.about-header-left{flex:1.6;display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-width:0}
.info-card{flex:1;display:flex;align-items:center;background:rgba(0,0,0,.4);border-radius:6px;font-size:10px;font-weight:600;color:#fff;white-space:nowrap;padding:0 8px;width:100%;box-sizing:border-box}
.about-header-right.logo-card{flex:1;aspect-ratio:1/1;display:flex;flex-direction:column;justify-content:center;align-items:center;background:rgba(0,0,0,.3);border-radius:8px;padding:8px 0;min-width:0}
.about-brand-logo{width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;padding:4px;box-sizing:border-box}
.about-logo-img{width:100%;height:100%;border-radius:50%;object-fit:contain;display:block}
.about-brand-title{font-size:13px;font-weight:800;color:#fff;margin:6px 0 2px;text-align:center;white-space:nowrap}
.about-brand-subtitle{font-size:10px;color:rgba(255,255,255,.85);text-align:center;white-space:nowrap}
.about-main-content{flex:1;padding:12px;overflow-y:auto;min-height:0}
.about-cards{display:flex;flex-direction:column;gap:8px}
.about-card{display:flex;align-items:flex-start;gap:10px;padding:10px;background:var(--bg-2);border-radius:8px;border:1px solid var(--border)}
.card-icon{width:24px;height:24px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:11px;flex-shrink:0;color:#fff}
.intro-icon{background:var(--primary)}.disclaimer-icon{background:#ef4444}.qr-icon{background:#0ea5e9}.backup-icon{background:#10b981}
.site-qr{display:block;margin-top:8px;border-radius:8px;background:#fff;padding:4px}
.backup-btns{display:flex;gap:8px;margin-top:8px}.backup-btn{padding:5px 14px;border:1px solid var(--border);border-radius:999px;background:var(--bg-card);color:var(--text-1);font-size:12px;cursor:pointer}.backup-btn:hover{border-color:var(--primary);color:var(--primary)}.backup-msg{margin-top:6px!important;color:var(--primary)!important}
.card-content{flex:1;min-width:0}
.card-content h3{font-size:12px;margin-bottom:4px;color:var(--text-1);font-weight:700}
.card-content p{font-size:11px;line-height:1.5;color:var(--text-2);margin:0}
.about-footer{padding:12px;background:var(--bg-card);border-top:1px solid var(--border)}
.about-action-buttons{display:flex;align-items:center;justify-content:space-between;gap:10px}
.about-social-buttons{display:flex;gap:8px}
.about-social-btn{width:30px;height:30px;border:none;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff;padding:0;flex-shrink:0;position:relative;text-decoration:none}
.about-social-btn .tooltip-text{position:absolute;bottom:100%;left:50%;transform:translateX(-50%) translateY(5px);background:rgba(0,0,0,.8);color:#fff;font-size:10px;padding:3px 8px;border-radius:4px;white-space:nowrap;opacity:0;visibility:hidden;transition:all .2s;pointer-events:none;margin-bottom:6px;z-index:10}
.about-social-btn:hover .tooltip-text{opacity:1;visibility:visible;transform:translateX(-50%) translateY(0)}
.qq-btn{background:#6BC5FF}.github-btn{background:#24292e}.github-btn:hover{background:#1a1e24}
.donate-btn{background:#ef4444}.space-btn{background:#f59e0b}
.about-close-btn{padding:6px 16px;border:none;background:#10b981;color:#fff;border-radius:16px;cursor:pointer;font-size:12px;font-weight:600}
.donate-modal{position:fixed;inset:0;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10002;padding:12px;box-sizing:border-box}
.donate-modal-content{display:flex;flex-direction:column;width:100%;max-width:500px;background:var(--glass-bg);backdrop-filter:var(--glass-blur);-webkit-backdrop-filter:var(--glass-blur);border:1px solid var(--glass-border);border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.1)}
.donate-top{display:flex;gap:16px;padding:16px;min-width:0}
.donate-card-wrapper{flex:1;aspect-ratio:1/1;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--bg-card);border:1px solid var(--border);border-radius:8px;overflow:hidden;min-width:0}
.left-buttons-grid{width:100%;height:100%;display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px;box-sizing:border-box}
.donate-method-btn{width:100%;height:100%;display:flex;align-items:center;justify-content:center;border:2px solid;border-radius:8px;background:var(--bg-card);cursor:pointer;transition:all .2s;box-sizing:border-box;aspect-ratio:1/1}
.donate-method-btn i{font-size:clamp(1.2rem,5vw,1.8rem);transition:transform .2s}
.donate-method-btn .ui-svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.donate-method-btn.active{background:rgba(0,0,0,.08);border-color:transparent!important;box-shadow:0 4px 12px rgba(0,0,0,.1);transform:scale(1.05)}
.qrcode-content{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
.qrcode-content img{width:100%;height:100%;object-fit:cover;display:block}
.help-content{width:100%;height:100%;display:flex;align-items:center;justify-content:center;text-align:center;padding:12px;box-sizing:border-box}
.help-title{font-size:16px;font-weight:600;margin-bottom:12px;color:var(--text-1)}
.help-steps{font-size:12px;color:var(--text-2);line-height:1.6}
.help-steps p{margin:0 0 8px}
.supporters-wrapper{background:var(--bg-card);border:1px solid var(--border);border-radius:8px;padding:12px;margin:0 16px 16px}
.supporters-header{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;margin-bottom:12px;gap:8px}
.supporters-title{font-size:13px;font-weight:600;color:var(--text-1)}
.supporters-thanks{font-size:11px;color:var(--text-2);font-style:italic}
.supporters-list{max-height:110px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(65px,1fr));gap:6px;padding-right:4px;scrollbar-width:thin}
.supporter-name{background:var(--bg-card);color:var(--text-1);padding:4px 8px;border-radius:6px;font-size:10px;text-align:center;white-space:nowrap;border:1px solid var(--border);box-shadow:0 1px 2px rgba(0,0,0,.05);overflow:hidden;text-overflow:ellipsis}
.donate-close-btn{margin-top:12px;background:var(--bg-card);border:1px solid var(--border);border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--text-2);font-size:16px;box-shadow:0 2px 8px rgba(0,0,0,.1)}
@media(max-width:480px){.supporters-list{max-height:90px;grid-template-columns:repeat(auto-fill,minmax(60px,1fr))}.left-buttons-grid{gap:8px;padding:8px}.help-title{font-size:13px}.help-steps{font-size:10px}}
.about-enter-active,.about-leave-active{transition:opacity .3s ease}
.about-enter-active .about-modal-content,.about-leave-active .about-modal-content,.about-enter-active .donate-modal-content,.about-leave-active .donate-modal-content{transition:transform .32s cubic-bezier(.2,.9,.4,1.1),opacity .28s ease;will-change:transform}
.about-enter-from,.about-leave-to{opacity:0}
.about-enter-from .about-modal-content,.about-leave-to .about-modal-content,.about-enter-from .donate-modal-content,.about-leave-to .donate-modal-content{transform:scale(.85);opacity:0}

.about-close-btn{background:#0b8a5f}
:global(.dark .about-card a){color:#93a8ff}

</style>
