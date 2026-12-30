<script setup lang="ts">
// 今日黄金：由旧站 pages/tools/今日黄金.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "今日黄金 - 星聚导航", meta: [{ name: 'description', content: "今日黄金：实时金价查询，黄金、白银价格走势与回收价参考。" }, { property: 'og:title', content: "今日黄金 - 星聚导航" }, { property: 'og:description', content: "今日黄金：实时金价查询，黄金、白银价格走势与回收价参考。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/今日黄金" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/今日黄金" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"今日黄金\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/今日黄金\", \"description\": \"今日黄金：实时金价查询，黄金、白银价格走势与回收价参考。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 2px;padding:4px 12px 0;display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n    <div class=\"container\">\n        <header>\n            <h1>今日黄金</h1>\n            <p class=\"subtitle\">银行金条 · 品牌金价 · 回收价</p>\n            <div class=\"header-info\">\n                <span id=\"update-time\">数据更新中...</span>\n                <button id=\"refresh-btn\" class=\"refresh-btn\" disabled>刷新数据</button>\n            </div>\n        </header>\n\n        <main id=\"main-content\" class=\"main-grid\">\n            <div class=\"loading\">正在加载黄金价格数据，请稍候...</div>\n        </main>\n    </div>\n\n    \n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\n        const API_URL = 'https://v2.xxapi.cn/api/goldprice';\n        const mainContent = document.getElementById('main-content');\n        const updateTimeEl = document.getElementById('update-time');\n        const refreshBtn = document.getElementById('refresh-btn');\n\n        // 价格格式化，统一保留两位小数，处理空值\n        function formatPrice(price) {\n            if (price === '-' || price === null || price === undefined) {\n                return '暂无';\n            }\n            const num = parseFloat(price);\n            return isNaN(num) ? '暂无' : num.toFixed(2);\n        }\n\n        // 渲染银行投资金条模块\n        function renderBankGoldBar(data) {\n            if (!data || data.length === 0) return '';\n            \n            const items = data.filter(item => item.bank && item.price).map(item => `\n                <li class=\"price-item\">\n                    <span class=\"item-name\">${item.bank}</span>\n                    <span class=\"item-price\">${formatPrice(item.price)}<span class=\"unit\">元/克</span></span>\n                </li>\n            `).join('');\n\n            return `\n                <div class=\"module-card\">\n                    <div class=\"module-header\">银行投资金条价格</div>\n                    <div class=\"module-content\">\n                        <ul class=\"price-list\">${items}</ul>\n                    </div>\n                </div>\n            `;\n        }\n\n        // 渲染品牌门店贵金属模块（品牌去重）\n        function renderPreciousMetal(data) {\n            if (!data || data.length === 0) return '';\n            \n            // 品牌去重，保留同品牌第一条数据\n            const uniqueBrandMap = new Map();\n            data.forEach(item => {\n                if (!uniqueBrandMap.has(item.brand)) {\n                    uniqueBrandMap.set(item.brand, item);\n                }\n            });\n            const uniqueBrands = Array.from(uniqueBrandMap.values());\n\n            const items = uniqueBrands.map(item => `\n                <div class=\"brand-price-item\">\n                    <div class=\"brand-name\">${item.brand}</div>\n                    <div class=\"brand-price-row\">\n                        <div class=\"brand-price-col\">\n                            <div class=\"price-label\">门店金价</div>\n                            <div class=\"price-value\">${formatPrice(item.gold_price)}<span class=\"unit\">元/克</span></div>\n                        </div>\n                        <div class=\"brand-price-col\">\n                            <div class=\"price-label\">金条价格</div>\n                            <div class=\"price-value\">${formatPrice(item.bullion_price)}<span class=\"unit\">元/克</span></div>\n                        </div>\n                        <div class=\"brand-price-col\">\n                            <div class=\"price-label\">铂金价格</div>\n                            <div class=\"price-value\">${formatPrice(item.platinum_price)}<span class=\"unit\">元/克</span></div>\n                        </div>\n                    </div>\n                </div>\n            `).join('');\n\n            return `\n                <div class=\"module-card\">\n                    <div class=\"module-header\">品牌门店黄金价格</div>\n                    <div class=\"module-content\">\n                        ${items}\n                    </div>\n                </div>\n            `;\n        }\n\n        // 渲染黄金回收模块（同类型取最新日期数据）\n        function renderGoldRecycle(data) {\n            if (!data || data.length === 0) return '';\n            \n            // 回收类型去重，保留同类型最新日期的数据\n            const recycleMap = new Map();\n            data.forEach(item => {\n                const existing = recycleMap.get(item.gold_type);\n                if (!existing || new Date(item.updated_date) > new Date(existing.updated_date)) {\n                    recycleMap.set(item.gold_type, item);\n                }\n            });\n            const uniqueRecycle = Array.from(recycleMap.values());\n\n            const items = uniqueRecycle.map(item => `\n                <li class=\"price-item\">\n                    <span class=\"item-name\">${item.gold_type}</span>\n                    <span class=\"item-price\">${formatPrice(item.recycle_price)}<span class=\"unit\">元/克</span></span>\n                </li>\n            `).join('');\n\n            return `\n                <div class=\"module-card\">\n                    <div class=\"module-header\">黄金回收价格</div>\n                    <div class=\"module-content\">\n                        <ul class=\"price-list\">${items}</ul>\n                    </div>\n                </div>\n            `;\n        }\n\n        // 获取全量数据的最新更新时间\n        function getLatestUpdateTime(data) {\n            const allDates = [];\n            if (data.gold_recycle_price) {\n                data.gold_recycle_price.forEach(item => allDates.push(item.updated_date));\n            }\n            if (data.precious_metal_price) {\n                data.precious_metal_price.forEach(item => allDates.push(item.updated_date));\n            }\n            if (allDates.length === 0) return '暂无更新时间';\n            // 排序取最新日期\n            const latestDate = allDates.sort((a, b) => new Date(b) - new Date(a))[0];\n            return `数据更新时间：${latestDate}`;\n        }\n\n        // 核心数据获取与渲染函数\n        async function fetchGoldPrice() {\n            // 重置加载状态\n            refreshBtn.disabled = true;\n            mainContent.innerHTML = '<div class=\"loading\">正在加载黄金价格数据，请稍候...</div>';\n            updateTimeEl.textContent = '数据更新中...';\n\n            try {\n                const response = await fetch(API_URL);\n                if (!response.ok) {\n                    throw new Error(`请求失败，状态码：${response.status}`);\n                }\n                const result = await response.json();\n                if (result.code !== 200) {\n                    throw new Error(result.msg || '数据获取失败');\n                }\n\n                const data = result.data;\n                // 拼接三个模块的HTML\n                const bankHtml = renderBankGoldBar(data.bank_gold_bar_price);\n                const brandHtml = renderPreciousMetal(data.precious_metal_price);\n                const recycleHtml = renderGoldRecycle(data.gold_recycle_price);\n                // 渲染到页面\n                mainContent.innerHTML = bankHtml + brandHtml + recycleHtml;\n                // 更新页面的更新时间\n                updateTimeEl.textContent = getLatestUpdateTime(data);\n\n            } catch (error) {\n                console.error('获取数据失败：', error);\n                mainContent.innerHTML = `<div class=\"error\">数据加载失败：${error.message}，请点击刷新按钮重试</div>`;\n                updateTimeEl.textContent = '数据更新失败';\n            } finally {\n                refreshBtn.disabled = false;\n            }\n        }\n\n        // 绑定刷新按钮点击事件\n        refreshBtn.addEventListener('click', fetchGoldPrice);\n\n        // 页面加载完成后自动获取数据\n        document.addEventListener('DOMContentLoaded', fetchGoldPrice);\n    "}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}]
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
        }.tool-page{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background-color: #f5f5f5;
            color: #333;
            line-height: 1.6;
        }.tool-page :deep(.container){
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px 15px;
        }.tool-page :deep(/* 头部样式 */
        header){
            text-align: center;
            margin-bottom: 30px;
        }.tool-page :deep(header h1){
            color: #D4AF37;
            font-size: 2rem;
            margin-bottom: 10px;
            font-weight: 600;
        }.tool-page :deep(.header-info){
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
            color: #666;
            font-size: 0.95rem;
        }.tool-page :deep(.refresh-btn){
            background-color: #D4AF37;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 0.9rem;
            transition: background-color 0.3s;
        }.tool-page :deep(.refresh-btn:hover){
            background-color: #b8941f;
        }.tool-page :deep(.refresh-btn:disabled){
            background-color: #ccc;
            cursor: not-allowed;
        }.tool-page :deep(/* 响应式网格布局 */
        .main-grid){
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 25px;
            margin-bottom: 30px;
        }.tool-page :deep(/* 模块卡片样式 */
        .module-card){
            background-color: white;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.08);
            overflow: hidden;
        }.tool-page :deep(.module-header){
            background: linear-gradient(90deg, #D4AF37, #e8c860);
            color: white;
            padding: 15px 20px;
            font-size: 1.2rem;
            font-weight: 600;
        }.tool-page :deep(.module-content){
            padding: 15px;
        }.tool-page :deep(/* 基础价格列表样式 */
        .price-list){
            list-style: none;
        }.tool-page :deep(.price-item){
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 10px;
            border-bottom: 1px solid #f0f0f0;
        }.tool-page :deep(.price-item:last-child){
            border-bottom: none;
        }.tool-page :deep(.item-name){
            font-weight: 500;
            color: #333;
        }.tool-page :deep(.item-price){
            font-size: 1.1rem;
            font-weight: 600;
            color: #D4AF37;
        }.tool-page :deep(.item-price .unit){
            font-size: 0.8rem;
            font-weight: 400;
            color: #666;
            margin-left: 4px;
        }.tool-page :deep(/* 品牌多列价格样式 */
        .brand-price-item){
            padding: 12px 10px;
            border-bottom: 1px solid #f0f0f0;
        }.tool-page :deep(.brand-name){
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
            font-size: 1.05rem;
        }.tool-page :deep(.brand-price-row){
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
            font-size: 0.9rem;
        }.tool-page :deep(.brand-price-col){
            text-align: center;
            flex: 1;
            min-width: 70px;
        }.tool-page :deep(.price-label){
            color: #666;
            font-size: 0.8rem;
            margin-bottom: 4px;
        }.tool-page :deep(.price-value){
            font-weight: 600;
            color: #D4AF37;
            font-size: 1rem;
        }.tool-page :deep(.price-value .unit){
            font-size: 0.7rem;
            font-weight: 400;
            color: #666;
        }.tool-page :deep(/* 加载与错误提示 */
        .loading),.tool-page :deep(.error){
            text-align: center;
            padding: 40px 20px;
            color: #666;
        }.tool-page :deep(.error){
            color: #e53935;
        }.tool-page :deep(/* 移动端适配 */
        @media (max-width: 768px)){
            header h1 {
                font-size: 1.6rem;
            }

            .main-grid {
                grid-template-columns: 1fr;
                gap: 20px;
            }

            .module-header {
                padding: 12px 15px;
                font-size: 1.1rem;
            }

            .price-item {
                padding: 10px 8px;
            }
        }.tool-page :deep(/* 第五批三端适配+体验统一（独立段可回滚） */
.tool-page){overflow-x:clip}.tool-page{min-height:100vh;min-height:100dvh;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.tool-page :deep(button),.tool-page :deep(a),.tool-page :deep([role="button"]),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){touch-action:manipulation}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:40px}.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-size:max(16px,1em)}.tool-page :deep(img),.tool-page :deep(video),.tool-page :deep(canvas){max-width:100%}
@media (max-width:640px){.tool-page{font-size:14px}.tool-page :deep(h1){font-size:clamp(18px,5.5vw,22px)!important;line-height:1.3}.tool-page :deep(h2){font-size:clamp(16px,4.8vw,19px)!important}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:44px}.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:100%!important;padding-left:12px!important;padding-right:12px!important}
}
@media (min-width:641px) and (max-width:1024px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(920px,96vw)!important;margin-left:auto!important;margin-right:auto!important}
}
@media (min-width:1025px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(1080px,94vw)!important;margin-left:auto!important;margin-right:auto!important}.tool-page :deep(button:hover){filter:brightness(1.04)}
}
@media (prefers-reduced-motion:reduce){.tool-page :deep(*){transition:none!important;animation-duration:.01ms!important}}.tool-page{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif!important;font-size:13px;line-height:1.5}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-family:inherit}
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page :deep(/* 今日黄金紧凑版（独立段可回滚） */
.container){max-width:820px!important;padding:4px 12px 20px!important}.tool-page :deep(header){margin-bottom:10px!important}.tool-page :deep(header h1){font-size:19px!important;color:inherit!important;margin:0!important;font-weight:700}.tool-page :deep(.subtitle){font-size:11px;color:#888;margin:2px 0 8px;text-align:center}.tool-page :deep(.header-info){gap:8px!important;font-size:11.5px!important;color:#888!important}.tool-page :deep(.refresh-btn){padding:5px 14px!important;border-radius:999px!important;font-size:12px!important;min-height:32px!important;background:#8a6d1a!important}.tool-page :deep(.main-grid){gap:12px!important;margin-bottom:12px!important;grid-template-columns:1fr!important}.tool-page :deep(.module-card){border-radius:14px!important;box-shadow:0 1px 6px rgba(0,0,0,.06)!important}.tool-page :deep(.module-header){padding:9px 14px!important;font-size:14px!important;background:linear-gradient(90deg,#8a6d1a,#a37f14)!important}.tool-page :deep(.module-content){padding:4px 14px!important}.tool-page :deep(.price-item){padding:8px 2px!important;font-size:13px}.tool-page :deep(.item-price){font-size:15px!important;color:#b8911f!important;white-space:nowrap}.tool-page :deep(.brand-price-item){padding:9px 2px!important}.tool-page :deep(.brand-name){font-size:14px!important;margin-bottom:5px!important}.tool-page :deep(.brand-price-row){flex-wrap:nowrap!important;gap:6px!important}.tool-page :deep(.brand-price-col){min-width:0!important}.tool-page :deep(.price-label){font-size:11px!important;margin-bottom:2px!important}.tool-page :deep(.price-value){font-size:14px!important;color:#b8911f!important;white-space:nowrap}.tool-page :deep(.price-value .unit),.tool-page :deep(.item-price .unit){font-size:10px!important}.tool-page :deep(.loading),.tool-page :deep(.error){padding:24px 12px!important;font-size:13px}
@media(min-width:641px){.tool-page :deep(.main-grid){grid-template-columns:1fr 1fr!important}}
@media(min-width:1025px){.tool-page :deep(.container){max-width:980px!important}}
html.dark .tool-page{background:#111!important;color:#eee!important}html.dark .tool-page :deep(.module-card){background:#1c1c1e!important}html.dark .tool-page :deep(.item-name),html.dark .tool-page :deep(.brand-name){color:#eee!important}html.dark .tool-page :deep(.price-item),html.dark .tool-page :deep(.brand-price-item){border-color:#2c2c2e!important}html.dark .tool-page :deep(.header-info),html.dark .tool-page :deep(.subtitle),html.dark .tool-page :deep(.price-label){color:#999!important}
.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(.container){padding-top:2px!important}.tool-page :deep(header){margin-bottom:6px!important}

html.dark .tool-page :deep(#refresh-btn){color:#1f2937}

</style>
