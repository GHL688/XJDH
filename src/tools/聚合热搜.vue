<script setup lang="ts">
// 聚合热搜：由旧站 pages/tools/聚合热搜.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "聚合热搜 - 星聚导航", meta: [{ name: 'description', content: "聚合热搜：微博、知乎、B站、抖音等平台热搜榜单聚合。" }, { property: 'og:title', content: "聚合热搜 - 星聚导航" }, { property: 'og:description', content: "聚合热搜：微博、知乎、B站、抖音等平台热搜榜单聚合。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/聚合热搜" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/聚合热搜" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"聚合热搜\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/聚合热搜\", \"description\": \"聚合热搜：微博、知乎、B站、抖音等平台热搜榜单聚合。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 2px;padding:4px 12px 0;display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n    <div class=\"container\">\n        <div class=\"hot-sub\">微博 · 知乎 · 抖音等 21 个平台热榜</div>\n        <div class=\"platforms-container\">\n            <div class=\"platform-bar\">\n                <div class=\"platform-select-wrap\">\n                    <button class=\"platform-btn\" id=\"platformBtn\" type=\"button\" aria-haspopup=\"listbox\" aria-expanded=\"false\">\n                        <span id=\"platformBtnText\">微博</span><span class=\"select-arrow\">▾</span>\n                    </button>\n                    <div class=\"platform-panel hidden\" id=\"platformPanel\" role=\"listbox\" aria-label=\"选择平台\"></div>\n                </div>\n                <button class=\"refresh-btn\" id=\"refreshBtn\" type=\"button\">刷新</button>\n            </div>\n        </div>\n        \n        <div class=\"hot-list\">\n            <div class=\"list-header\">\n                <div class=\"list-title\" id=\"currentPlatform\">热门榜单</div>\n                <div class=\"update-time\" id=\"updateTime\">最后更新: --</div>\n            </div>\n            <div class=\"list-content\" id=\"listContent\">\n                <div class=\"loading\" id=\"loading\">加载中...</div>\n                <div class=\"error hidden\" id=\"error\"></div>\n                <!-- 热搜列表将通过JS动态生成 -->\n            </div>\n        </div>\n        \n        <div class=\"footer\">\n            <p>数据来源: 觅知博客——聚合热搜榜</p>\n        </div>\n    </div>\n\n    \n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\n        // API配置\n        const API_BASE = 'https://api.tcslw.cn/api/hotlist';\n        \n        // 平台配置\n        const platforms = [\n            { id: 'weibo', name: '微博', param: '?type=weibo' },\n            { id: 'zhihu', name: '知乎', url: 'https://api.suyanw.cn/api/zhihuresou.php' },\n            { id: 'douyin', name: '抖音', param: '?type=douyin' },\n            { id: 'bilihot', name: 'B站热搜', param: '?type=bilihot' },\n            { id: 'toutiao', name: '头条', param: '?type=toutiao' },\n            { id: 'baidu', name: '百度', param: '?type=baidu' },\n            { id: 'github', name: 'GitHub', param: '?type=github' },\n            { id: 'juejin', name: '掘金', param: '?type=juejin' },\n            { id: 'sspai', name: '少数派', param: '?type=sspai' },\n            { id: 'csdn', name: 'CSDN', param: '?type=csdn' },\n            { id: 'acfun', name: 'A站', param: '?type=acfun' },\n            { id: 'kuaishou', name: '快手', url: 'https://dailyhot-api.vercel.app/kuaishou' },\n            { id: 'tieba', name: '贴吧', url: 'https://dailyhot-api.vercel.app/tieba' },\n            { id: 'sohu', name: '搜狐', param: '?type=sohu' },\n            { id: 'history', name: '历史上的今天', param: '?type=history' },\n            { id: 'newsqq', name: '腾讯新闻', url: 'https://dailyhot-api.vercel.app/newsqq' },\n            { id: 'netease', name: '网易新闻', url: 'https://dailyhot-api.vercel.app/netease' },\n            { id: 'kr36', name: '36氪', url: 'https://dailyhot-api.vercel.app/36kr' },\n            { id: 'ithome', name: 'IT之家', url: 'https://dailyhot-api.vercel.app/ithome' },\n            { id: 'thepaper', name: '澎湃新闻', url: 'https://dailyhot-api.vercel.app/thepaper' },\n            { id: 'weread', name: '微信读书', url: 'https://dailyhot-api.vercel.app/weread' }\n        ];\n        \n        // DOM元素\n        const platformBtnEl = document.getElementById('platformBtn');\n        const platformBtnTextEl = document.getElementById('platformBtnText');\n        const platformPanelEl = document.getElementById('platformPanel');\n        const refreshBtnEl = document.getElementById('refreshBtn');\n        const currentPlatformEl = document.getElementById('currentPlatform');\n        const updateTimeEl = document.getElementById('updateTime');\n        const listContentEl = document.getElementById('listContent');\n        const loadingEl = document.getElementById('loading');\n        const errorEl = document.getElementById('error');\n        \n        // 状态变量\n        let currentData = [];\n        let activePlatform = 'weibo';\n        let loadSeq = 0;\n        try {\n            const saved = localStorage.getItem('xjdh-hot-platform');\n            if (saved && platforms.some(p => p.id === saved)) activePlatform = saved;\n        } catch (e) {}\n        \n        // 初始化\n        function init() {\n            renderPlatformOptions();\n            setupEventListeners();\n            loadPlatformData(activePlatform);\n        }\n        \n        // 渲染自定义平台下拉（分组胶囊网格，不用原生 select）\n        function renderPlatformOptions() {\n            const groups = [\n                { label: '热门榜单', ids: platforms.slice(0, 15).map(p => p.id) },\n                { label: '资讯快讯', ids: platforms.slice(15).map(p => p.id) }\n            ];\n            platformPanelEl.innerHTML = '';\n            groups.forEach(group => {\n                const label = document.createElement('div');\n                label.className = 'platform-group-label';\n                label.textContent = group.label;\n                platformPanelEl.appendChild(label);\n                const grid = document.createElement('div');\n                grid.className = 'platform-grid';\n                group.ids.forEach(id => {\n                    const platform = platforms.find(p => p.id === id);\n                    const chip = document.createElement('button');\n                    chip.type = 'button';\n                    chip.className = 'platform-chip' + (id === activePlatform ? ' active' : '');\n                    chip.textContent = platform.name;\n                    chip.setAttribute('role', 'option');\n                    chip.setAttribute('aria-selected', id === activePlatform ? 'true' : 'false');\n                    chip.addEventListener('click', () => { closePanel(); switchPlatform(id); });\n                    grid.appendChild(chip);\n                });\n                platformPanelEl.appendChild(grid);\n            });\n            const cur = platforms.find(p => p.id === activePlatform);\n            platformBtnTextEl.textContent = cur ? cur.name : '选择平台';\n        }\n\n        function closePanel() {\n            platformPanelEl.classList.add('hidden');\n            platformBtnEl.classList.remove('open');\n            platformBtnEl.setAttribute('aria-expanded', 'false');\n        }\n\n        // 设置事件监听\n        function setupEventListeners() {\n            platformBtnEl.addEventListener('click', (e) => {\n                e.stopPropagation();\n                const willOpen = platformPanelEl.classList.contains('hidden');\n                platformPanelEl.classList.toggle('hidden', !willOpen);\n                platformBtnEl.classList.toggle('open', willOpen);\n                platformBtnEl.setAttribute('aria-expanded', willOpen ? 'true' : 'false');\n            });\n            document.addEventListener('click', (e) => {\n                if (!platformPanelEl.contains(e.target)) closePanel();\n            });\n            document.addEventListener('keydown', (e) => {\n                if (e.key === 'Escape') closePanel();\n            });\n            refreshBtnEl.addEventListener('click', () => {\n                loadPlatformData(activePlatform);\n            });\n        }\n\n        // 切换平台\n        function switchPlatform(platformId) {\n            activePlatform = platformId;\n            renderPlatformOptions();\n            try { localStorage.setItem('xjdh-hot-platform', platformId); } catch (e) {}\n            loadPlatformData(platformId);\n        }\n        \n        // 加载平台数据\n        async function loadPlatformData(platformId) {\n            const seq = ++loadSeq;\n            // 显示加载状态\n            showLoading();\n            \n            // 查找平台参数\n            const platform = platforms.find(p => p.id === platformId);\n            if (!platform) {\n                showError('未找到该平台');\n                return;\n            }\n            \n            // 更新当前平台标题\n            currentPlatformEl.textContent = platform.name;\n            \n            try {\n                // 调用API\n                const apiUrl = platform.url || `${API_BASE}${platform.param}`;\n                const response = await fetch(apiUrl);\n                \n                if (!response.ok) {\n                    throw new Error(`网络响应错误: ${response.status}`);\n                }\n                \n                const rawText = await response.text();\n                const jsonStart = rawText.indexOf('{');\n                const data = JSON.parse(jsonStart > 0 ? rawText.slice(jsonStart) : rawText);\n                if (seq !== loadSeq) return;\n                \n                // 处理API返回的数据\n                if (platformId === 'zhihu') {\n                    const items = Object.keys(data).filter(k => /^Top_\\d+$/.test(k)).sort((a,b)=>parseInt(a.slice(4))-parseInt(b.slice(4))).map(k => ({ title: data[k].title, url: 'https://www.zhihu.com/search?q=' + encodeURIComponent(data[k].title || ''), hot: data[k].hot }));\n                    if (!items.length) throw new Error('知乎热榜暂无数据');\n                    currentData = items;\n                    renderHotList(currentData);\n                    updateTimeEl.textContent = `最后更新: ${new Date().toLocaleTimeString()}`;\n                } else {\n                    // 其他API的处理\n                    if (data && data.data) {\n                        currentData = data.data;\n                        renderHotList(currentData);\n                        updateTimeEl.textContent = `最后更新: ${new Date().toLocaleTimeString()}`;\n                    } else {\n                        throw new Error('API返回数据格式异常');\n                    }\n                }\n            } catch (error) {\n                if (seq !== loadSeq) return;\n                console.error('获取数据失败:', error);\n                showError(`加载失败: ${error.message}`);\n            }\n        }\n        \n        function escapeHtml(value) {\n            return String(value == null ? '' : value)\n                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')\n                .replace(/\"/g, '&quot;').replace(/'/g, '&#39;');\n        }\n\n        // 渲染热搜列表\n        function renderHotList(data) {\n            // 隐藏加载状态和错误状态\n            hideLoading();\n            hideError();\n            \n            // 清空当前内容\n            listContentEl.innerHTML = '';\n            \n            // 检查数据是否为空\n            if (!data || data.length === 0) {\n                const emptyMsg = document.createElement('div');\n                emptyMsg.className = 'loading';\n                emptyMsg.textContent = '暂无数据';\n                listContentEl.appendChild(emptyMsg);\n                return;\n            }\n            \n            // 渲染热搜项\n            data.forEach((item, index) => {\n                const hotItem = document.createElement('div');\n                hotItem.className = 'hot-item compact-row';\n                \n                // 根据不同平台的数据结构适配\n                const title = item.title || item.name || item.query || '未知标题';\n                const url = item.url || item.link || '#';\n                const hotValue = item.hot || item.index || item.count || '';\n                const rank = index + 1;\n                \n                // 设置排名样式\n                let rankClass = '';\n                if (rank === 1) {\n                    rankClass = 'top';\n                } else if (rank <= 3) {\n                    rankClass = 'top-3';\n                }\n                \n                hotItem.innerHTML = `\n                    <div class=\"rank ${rankClass}\">${rank}</div>\n                    <div class=\"content\">\n                        <div class=\"title\">\n                            <a href=\"${escapeHtml(url)}\" target=\"_blank\" rel=\"noopener noreferrer\">${escapeHtml(title)}</a>\n                        </div>\n                        <div class=\"metrics\">\n                            ${hotValue ? `<div class=\"hot-value\">${escapeHtml(formatHotValue(hotValue))}</div>` : ''}\n                        </div>\n                    </div>\n                `;\n                \n                listContentEl.appendChild(hotItem);\n            });\n        }\n        \n        // 格式化热度值\n        function formatHotValue(value) {\n            if (value >= 10000) {\n                return (value / 10000).toFixed(1) + '万';\n            }\n            return value.toString();\n        }\n        \n        // 显示加载状态\n        function showLoading() {\n            listContentEl.innerHTML = '';\n            loadingEl.classList.remove('hidden');\n            listContentEl.appendChild(loadingEl);\n            hideError();\n        }\n        \n        // 隐藏加载状态\n        function hideLoading() {\n            loadingEl.classList.add('hidden');\n        }\n        \n        // 显示错误状态\n        function showError(message) {\n            errorEl.textContent = message;\n            listContentEl.innerHTML = '';\n            errorEl.classList.remove('hidden');\n            listContentEl.appendChild(errorEl);\n            hideLoading();\n        }\n        \n        // 隐藏错误状态\n        function hideError() {\n            errorEl.classList.add('hidden');\n        }\n        \n        // 页面加载完成后初始化\n        document.addEventListener('DOMContentLoaded', init);\n    "}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}]
onMounted(async () => {
  // Vue 挂载时 DOMContentLoaded 可能已触发，旧脚本挂的初始化回调会永远等不到，补发一次
  const origAdd = document.addEventListener.bind(document)
  if (document.readyState !== 'loading') {
    document.addEventListener = ((type: string, fn: unknown, opts?: unknown) => {
      if (type === 'DOMContentLoaded' && typeof fn === 'function') { queueMicrotask(() => (fn as (e: Event) => void)(new Event('DOMContentLoaded'))); return }
      return (origAdd as (t: string, f: unknown, o?: unknown) => void)(type, fn, opts)
    }) as typeof document.addEventListener
  }
  for (const s of scripts) {
    await new Promise<void>((res) => {
      const el = document.createElement('script')
      if (s.src) { el.src = s.src; el.onload = () => res(); el.onerror = () => res() }
      else { el.src = URL.createObjectURL(new Blob([s.code || ''], { type: 'text/javascript' })); el.onload = () => res(); el.onerror = () => res() }
      document.body.appendChild(el)
    })
  }
  document.addEventListener = origAdd
})
</script>
<template>
<div class="tool-page" v-html="bodyHtml"></div>
</template>
<style scoped>
.tool-page :deep(*){
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
        }.tool-page{
            background-color: #f8fafc;
            color: #334155;
            line-height: 1.5;
            padding: 0;
            margin: 0;
        }.tool-page :deep(.container){
            max-width: 1000px;
            margin: 0 auto;
            padding: 20px;
        }.tool-page :deep(.platforms-container){
            position: relative;
            margin-bottom: 25px;
        }.tool-page :deep(.hot-list){
            background: white;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            overflow: hidden;
            margin-bottom: 30px;
        }.tool-page :deep(.list-header){
            padding: 18px 24px;
            background: #f8fafc;
            border-bottom: 1px solid #f1f5f9;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }.tool-page :deep(.list-title){
            font-size: 1.1rem;
            font-weight: 600;
            color: #1e293b;
        }.tool-page :deep(.update-time){
            color: #94a3b8;
            font-size: 0.8rem;
        }.tool-page :deep(.list-content){
            padding: 0;
        }.tool-page :deep(.hot-item){
            display: flex;
            padding: 16px 24px;
            border-bottom: 1px solid #f1f5f9;
            transition: background 0.2s;
            align-items: flex-start;
        }.tool-page :deep(.hot-item:last-child){
            border-bottom: none;
        }.tool-page :deep(.hot-item:hover){
            background: #f8fafc;
        }.tool-page :deep(.rank){
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 0.9rem;
            color: #64748b;
            background: #f1f5f9;
            border-radius: 6px;
            margin-right: 16px;
            flex-shrink: 0;
        }.tool-page :deep(.rank.top){
            background: #fee2e2;
            color: #dc2626;
        }.tool-page :deep(.rank.top-3){
            background: #ffedd5;
            color: #ea580c;
        }.tool-page :deep(.content){
            flex: 1;
        }.tool-page :deep(.title){
            margin-bottom: 6px;
            font-size: 0.95rem;
            line-height: 1.4;
        }.tool-page :deep(.title a){
            color: #1e293b;
            text-decoration: none;
            transition: color 0.2s;
        }.tool-page :deep(.title a:hover){
            color: #3b82f6;
        }.tool-page :deep(.metrics){
            display: flex;
            color: #94a3b8;
            font-size: 0.8rem;
        }.tool-page :deep(.hot-value){
            margin-right: 15px;
        }.tool-page :deep(.description){
            color: #64748b;
            font-size: 0.85rem;
            line-height: 1.4;
            margin-top: 4px;
        }.tool-page :deep(.news-image){
            width: 80px;
            height: 60px;
            border-radius: 8px;
            object-fit: cover;
            margin-left: 16px;
            flex-shrink: 0;
        }.tool-page :deep(.loading){
            text-align: center;
            padding: 40px;
            color: #94a3b8;
        }.tool-page :deep(.error){
            text-align: center;
            padding: 40px;
            color: #dc2626;
        }.tool-page :deep(.hidden){
            display: none;
        }.tool-page :deep(.footer){
            text-align: center;
            padding: 20px 0;
            color: #94a3b8;
            font-size: 0.8rem;
        }.tool-page :deep(/* 响应式设计 */
        @media (max-width: 768px)){
            .container {
                padding: 16px;
            }
            
            .hot-item {
                padding: 14px 16px;
            }
            
            .title {
                font-size: 0.9rem;
            }
            
            .list-header {
                padding: 14px 16px;
            }
            
            .list-title {
                font-size: 1rem;
            }
            
            .update-time {
                font-size: 0.75rem;
            }
            
            .rank {
                width: 24px;
                height: 24px;
                font-size: 0.8rem;
                margin-right: 12px;
            }
            
            .news-image {
                width: 60px;
                height: 45px;
                margin-left: 12px;
            }
        }.tool-page :deep(/* 动画效果 */
        @keyframes fadeIn){
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }.tool-page :deep(.hot-item){
            animation: fadeIn 0.3s ease forwards;
        }.tool-page :deep(.hot-item:nth-child(1)){ animation-delay: 0.05s; }.tool-page :deep(.hot-item:nth-child(2)){ animation-delay: 0.1s; }.tool-page :deep(.hot-item:nth-child(3)){ animation-delay: 0.15s; }.tool-page :deep(.hot-item:nth-child(4)){ animation-delay: 0.2s; }.tool-page :deep(.hot-item:nth-child(5)){ animation-delay: 0.25s; }.tool-page :deep(.hot-item:nth-child(6)){ animation-delay: 0.3s; }.tool-page :deep(.hot-item:nth-child(7)){ animation-delay: 0.35s; }.tool-page :deep(.hot-item:nth-child(8)){ animation-delay: 0.4s; }.tool-page :deep(.hot-item:nth-child(9)){ animation-delay: 0.45s; }.tool-page :deep(.hot-item:nth-child(10)){ animation-delay: 0.5s; }.tool-page :deep(/* xjdh-local-css: Tailwind/FontAwesome 外链已本地化 */
.fa),.tool-page :deep(.fas),.tool-page :deep(.far),.tool-page :deep(.fab),.tool-page :deep(.fa-solid),.tool-page :deep(.fa-regular),.tool-page :deep(.fa-brands){display:inline-block;font-style:normal;font-variant:normal;line-height:1;text-rendering:auto;-webkit-font-smoothing:antialiased}.tool-page :deep(.fa-spin){animation:tw-spin 1s linear infinite}
@keyframes tw-spin{to{transform:rotate(360deg)}}
@keyframes tw-pulse{50%{opacity:.5}}
@keyframes tw-bounce{0%,100%{transform:translateY(-25%);animation-timing-function:cubic-bezier(.8,0,1,1)}50%{transform:none;animation-timing-function:cubic-bezier(0,0,.2,1)}}
@keyframes tw-ping{75%,100%{transform:scale(2);opacity:0}}@keyframes tw-fade{from{opacity:0}to{opacity:1}}@keyframes tw-slide-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.tool-page :deep(.fa-chevron-right::before){content:"›"}.tool-page :deep(/* 第五批三端适配+体验统一（独立段可回滚） */
.tool-page){overflow-x:clip}.tool-page{min-height:100vh;min-height:100dvh;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.tool-page :deep(button),.tool-page :deep(a),.tool-page :deep([role="button"]),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){touch-action:manipulation}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:40px}.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-size:max(16px,1em)}.tool-page :deep(img),.tool-page :deep(video),.tool-page :deep(canvas){max-width:100%}
@media (max-width:640px){.tool-page{font-size:14px}.tool-page :deep(h1){font-size:clamp(18px,5.5vw,22px)!important;line-height:1.3}.tool-page :deep(h2){font-size:clamp(16px,4.8vw,19px)!important}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:44px}.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:100%!important;padding-left:12px!important;padding-right:12px!important}
}
@media (min-width:641px) and (max-width:1024px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(920px,96vw)!important;margin-left:auto!important;margin-right:auto!important}
}
@media (min-width:1025px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(1080px,94vw)!important;margin-left:auto!important;margin-right:auto!important}.tool-page :deep(button:hover){filter:brightness(1.04)}
}
@media (prefers-reduced-motion:reduce){.tool-page :deep(*){transition:none!important;animation-duration:.01ms!important}}.tool-page{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif!important;font-size:13px;line-height:1.5}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-family:inherit}
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page{--hot-bg:#f3f4f6;--hot-card:#fff;--hot-text:#111827;--hot-sub:#6b7280;--hot-line:#e5e7eb;--hot-blue:#2563eb}
html.dark .tool-page{--hot-bg:#111827;--hot-card:#1f2937;--hot-text:#f3f4f6;--hot-sub:#9ca3af;--hot-line:#374151}.tool-page{background:var(--hot-bg);color:var(--hot-text)}.tool-page :deep(.container){max-width:640px;padding:2px 12px 16px}
@media(min-width:768px){.tool-page :deep(.container){max-width:820px}}
@media(min-width:1025px){.tool-page :deep(.container){max-width:980px}}.tool-page :deep(.xjdh-title-mid h1){font-size:19px!important}.tool-page :deep(.hot-sub){text-align:center;color:var(--hot-sub);font-size:11px;margin:0 0 10px}.tool-page :deep(.platforms-container){margin-bottom:10px}.tool-page :deep(.platform-bar){display:flex;gap:8px;align-items:center}.tool-page :deep(.platform-select-wrap){position:relative;flex:1;min-width:0}.tool-page :deep(.platform-select-wrap select){width:100%;height:38px;padding:0 34px 0 14px;border:1px solid var(--hot-line);border-radius:999px;background:var(--hot-card);color:var(--hot-text);font-size:14px;outline:none;appearance:none;-webkit-appearance:none;cursor:pointer}.tool-page :deep(.platform-select-wrap select:focus){border-color:var(--hot-blue)}.tool-page :deep(.platform-select-wrap .select-arrow){position:absolute;right:14px;top:50%;transform:translateY(-50%);color:var(--hot-sub);font-size:12px;pointer-events:none}.tool-page :deep(.platform-bar .refresh-btn){height:38px;min-height:38px;padding:0 16px;border:0;border-radius:999px;background:var(--hot-blue);color:#fff;font-size:13px;cursor:pointer;white-space:nowrap}.tool-page :deep(.platform-bar .refresh-btn:active){opacity:.85}.tool-page :deep(.hot-list){background:var(--hot-card);border-radius:14px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,.08)}.tool-page :deep(.list-header){padding:10px 14px;background:transparent;border-bottom:1px solid var(--hot-line)}.tool-page :deep(.list-title){font-size:15px;color:var(--hot-text)}.tool-page :deep(.update-time){font-size:11px;color:var(--hot-sub)}.tool-page :deep(.hot-item){padding:10px 14px;border-bottom:1px solid var(--hot-line);align-items:center}.tool-page :deep(.hot-item:hover){background:transparent}.tool-page :deep(.rank){width:22px;height:22px;font-size:12px;border-radius:6px;margin-right:10px;background:var(--hot-bg);color:var(--hot-sub)}.tool-page :deep(.rank.top){background:#fee2e2;color:#dc2626}.tool-page :deep(.rank.top-3){background:#ffedd5;color:#ea580c}.tool-page :deep(.title){font-size:14px;margin-bottom:2px}.tool-page :deep(.title a){color:var(--hot-text)}.tool-page :deep(.title a:hover){color:var(--hot-blue)}.tool-page :deep(.metrics){font-size:11.5px;color:var(--hot-sub)}.tool-page :deep(.description){font-size:12.5px;color:var(--hot-sub)}.tool-page :deep(.news-image){width:64px;height:48px;margin-left:10px}.tool-page :deep(.hot-item.compact-row .content){display:flex;align-items:baseline;justify-content:space-between;gap:10px;min-width:0}.tool-page :deep(.hot-item.compact-row .title){margin-bottom:0;min-width:0}.tool-page :deep(.hot-item.compact-row .metrics){flex-shrink:0}.tool-page :deep(.hot-item.compact-row .hot-value){margin-right:0}.tool-page :deep(.loading),.tool-page :deep(.error){padding:28px 16px;font-size:13px}.tool-page :deep(.footer){padding:4px 0 8px;font-size:11px;color:var(--hot-sub)}.tool-page :deep(.platform-btn){width:100%;height:38px;min-height:38px;padding:0 14px;border:1px solid var(--hot-line);border-radius:999px;background:var(--hot-card);color:var(--hot-text);font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px}.tool-page :deep(.platform-btn .select-arrow){position:static;transform:none;transition:transform .2s;color:var(--hot-sub);font-size:12px}.tool-page :deep(.platform-btn.open .select-arrow){transform:rotate(180deg)}.tool-page :deep(.platform-panel){position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:60;background:var(--hot-card);border:1px solid var(--hot-line);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.16);padding:12px;max-height:min(62dvh,520px);overflow-y:auto;-webkit-overflow-scrolling:touch}.tool-page :deep(.platform-group-label){font-size:11px;color:var(--hot-sub);margin:2px 2px 8px}.tool-page :deep(.platform-group-label:not(:first-child)){margin-top:14px}.tool-page :deep(.platform-grid){display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
@media(max-width:380px){.tool-page :deep(.platform-grid){grid-template-columns:repeat(3,1fr)}}.tool-page :deep(.platform-chip){height:36px;min-height:36px;padding:0 6px;border:1px solid var(--hot-line);border-radius:999px;background:var(--hot-bg);color:var(--hot-text);font-size:13px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tool-page :deep(.platform-chip:active){opacity:.8}.tool-page :deep(.platform-chip.active){background:var(--hot-blue);border-color:var(--hot-blue);color:#fff;font-weight:600}.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(.container){padding-top:0!important}
</style>
