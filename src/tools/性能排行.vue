<script setup lang="ts">
// 性能排行：由旧站 pages/tools/性能排行.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "性能排行 - 星聚导航", meta: [{ name: 'description', content: "性能排行：手机处理器、显卡等硬件性能跑分排行榜查询。" }, { property: 'og:title', content: "性能排行 - 星聚导航" }, { property: 'og:description', content: "性能排行：手机处理器、显卡等硬件性能跑分排行榜查询。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/性能排行" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/性能排行" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"性能排行\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/性能排行\", \"description\": \"性能排行：手机处理器、显卡等硬件性能跑分排行榜查询。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 2px;padding:4px 12px 0;display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n    <div class=\"container\">\n        <header>\n            <h1 id=\"pageTitle\" style=\"font-size:19px;line-height:1.3;margin:0\">性能排行</h1>\n            <p class=\"xjdh-subtitle\" style=\"font-size:11.5px;color:#94a3b8;text-align:center;margin:2px 0 10px\">手机 · 桌面 · 笔记本 CPU / 显卡排行</p>\n            <!-- 切换tab -->\n            <div class=\"tab-nav\">\n                <button class=\"tab-btn active\" data-type=\"cpu\">手机CPU</button>\n                <button class=\"tab-btn\" data-type=\"desktop_cpu\">桌面CPU</button>\n                <button class=\"tab-btn\" data-type=\"laptop_cpu\">笔记本CPU</button>\n                <button class=\"tab-btn\" data-type=\"desktop_gpu\">桌面显卡</button>\n                <button class=\"tab-btn\" data-type=\"laptop_gpu\">笔记本显卡</button>\n            </div>\n            <p class=\"update-time\" id=\"updateTime\">数据更新中...</p>\n        </header>\n\n        <main>\n            <div class=\"loading\" id=\"loading\">正在加载排行榜数据...</div>\n            <div class=\"error\" id=\"error\" style=\"display: none;\">数据加载失败，请刷新页面重试</div>\n            <ul class=\"rank-list\" id=\"rankList\" style=\"display: none;\"></ul>\n        </main>\n\n        <footer>\n            <p>数据每日更新，仅供参考</p>\n        </footer>\n    </div>\n\n    \n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\n        // 接口配置\n        const API_CONFIG = {\n            cpu: {\n                url: 'https://cn.apihz.cn/api/bang/cpu2.php?id=10014221&key=4a7768de1cf2e0f41fc0a4005240c837',\n                title: '手机CPU性能排行榜'\n            },\n            desktop_cpu: {\n                url: 'https://cn.apihz.cn/api/bang/cpu1.php?id=10014221&key=4a7768de1cf2e0f41fc0a4005240c837',\n                title: '桌面CPU性能排行榜'\n            },\n            laptop_cpu: {\n                url: 'https://cn.apihz.cn/api/bang/cpu3.php?id=10014221&key=4a7768de1cf2e0f41fc0a4005240c837',\n                title: '笔记本CPU性能排行榜'\n            },\n            desktop_gpu: {\n                url: 'https://cn.apihz.cn/api/bang/xianka1.php?id=10014221&key=4a7768de1cf2e0f41fc0a4005240c837',\n                title: '桌面显卡性能排行榜'\n            },\n            laptop_gpu: {\n                url: 'https://cn.apihz.cn/api/bang/xianka2.php?id=10014221&key=4a7768de1cf2e0f41fc0a4005240c837',\n                title: '笔记本显卡性能排行榜'\n            }\n        };\n\n        // 元素获取\n        const loadingEl = document.getElementById('loading');\n        const errorEl = document.getElementById('error');\n        const rankListEl = document.getElementById('rankList');\n        const updateTimeEl = document.getElementById('updateTime');\n        const pageTitleEl = document.getElementById('pageTitle');\n        const tabBtns = document.querySelectorAll('.tab-btn');\n\n        // 当前激活的类型\n        let currentType = 'cpu';\n\n        // 切换tab事件绑定\n        tabBtns.forEach(btn => {\n            btn.addEventListener('click', () => {\n                const type = btn.dataset.type;\n                if (type === currentType) return;\n\n                // 更新激活状态\n                tabBtns.forEach(b => b.classList.remove('active'));\n                btn.classList.add('active');\n\n                // 切换类型并重新加载数据\n                currentType = type;\n                loadRankData();\n            });\n        });\n\n        // 加载排行数据\n        async function loadRankData() {\n            // 重置显示状态\n            loadingEl.style.display = 'block';\n            errorEl.style.display = 'none';\n            rankListEl.style.display = 'none';\n\n            try {\n                const response = await fetch(API_CONFIG[currentType].url);\n                if (!response.ok) throw new Error('请求失败');\n                const result = await response.json();\n                if (result.code !== 200) throw new Error(result.msg || '数据获取失败');\n\n                // 渲染列表与更新时间\n                renderRankList(result.data);\n                updateTimeEl.textContent = `数据更新时间：${result.time2}`;\n\n                // 切换显示状态\n                loadingEl.style.display = 'none';\n                rankListEl.style.display = 'flex';\n            } catch (err) {\n                console.error(err);\n                // 显示错误提示\n                loadingEl.style.display = 'none';\n                errorEl.style.display = 'block';\n            }\n        }\n\n        // 渲染排行列表\n        function renderRankList(data) {\n            let html = '';\n            data.forEach(item => {\n                let rankClass = 'rank-other';\n                if (item.top === 1) rankClass = 'rank-1';\n                if (item.top === 2) rankClass = 'rank-2';\n                if (item.top === 3) rankClass = 'rank-3';\n\n                html += `\n                    <li class=\"rank-item\">\n                        <div class=\"rank-num ${rankClass}\">${item.top}</div>\n                        <div class=\"hardware-name\">${item.name}</div>\n                    </li>\n                `;\n            });\n            rankListEl.innerHTML = html;\n        }\n\n        // 页面加载完成后执行\n        document.addEventListener('DOMContentLoaded', loadRankData);\n    "}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}]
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
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background-color: #f5f7fa;
            color: #333;
            line-height: 1.5;
        }.tool-page :deep(.container){
            max-width: 800px;
            margin: 0 auto;
            padding: 8px 15px 20px;
        }.tool-page :deep(header){
            text-align: center;
            margin-bottom: 12px;
        }.tool-page :deep(header h1){
            font-size: 28px;
            color: #2c3e50;
            margin-bottom: 20px;
        }.tool-page :deep(/* 切换tab样式 */
        .tab-nav){
            display: flex;
            justify-content: center;
            gap: 6px;
            margin-bottom: 20px;
            flex-wrap: wrap;
        }.tool-page :deep(.tab-btn){
            padding: 10px 15px;
            border: none;
            border-radius: 8px;
            background-color: #fff;
            color: #666;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }.tool-page :deep(.tab-btn.active){
            background-color: #3498db;
            color: #fff;
        }.tool-page :deep(.tab-btn:hover:not(.active)){
            background-color: #f0f2f5;
        }.tool-page :deep(.update-time){
            color: #666;
            font-size: 14px;
        }.tool-page :deep(.loading),.tool-page :deep(.error){
            text-align: center;
            padding: 50px 20px;
            font-size: 16px;
            color: #666;
        }.tool-page :deep(.error){
            color: #e74c3c;
        }.tool-page :deep(.rank-list){
            list-style: none;
            display: flex;
            flex-direction: column;
            gap: 10px;
        }.tool-page :deep(.rank-item){
            background: #fff;
            border-radius: 8px;
            padding: 15px 20px;
            display: flex;
            align-items: center;
            box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            transition: all 0.3s ease;
        }.tool-page :deep(.rank-item:hover){
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            transform: translateY(-2px);
        }.tool-page :deep(.rank-num){
            width: 40px;
            height: 40px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 18px;
            margin-right: 15px;
            flex-shrink: 0;
        }.tool-page :deep(.rank-1){
            background-color: #FFD700;
            color: #fff;
        }.tool-page :deep(.rank-2){
            background-color: #C0C0C0;
            color: #fff;
        }.tool-page :deep(.rank-3){
            background-color: #CD7F32;
            color: #fff;
        }.tool-page :deep(.rank-other){
            background-color: #f0f2f5;
            color: #666;
        }.tool-page :deep(.hardware-name){
            font-size: 18px;
            font-weight: 500;
            color: #2c3e50;
        }.tool-page :deep(footer){
            text-align: center;
            margin-top: 40px;
            color: #6b7280;
            font-size: 14px;
        }
        @media (max-width: 480px) {.tool-page :deep(header h1){
                font-size: 22px;
            }.tool-page :deep(.tab-btn){
                padding: 8px 10px;
                font-size: 13px;
            }.tool-page :deep(.rank-item){
                padding: 12px 15px;
            }.tool-page :deep(.rank-num){
                width: 35px;
                height: 35px;
                font-size: 16px;
                margin-right: 12px;
            }.tool-page :deep(.hardware-name){
                font-size: 16px;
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
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(.container){padding-top:2px!important}.tool-page :deep(header){margin-bottom:6px!important}

/* 深色补齐（跟随站内 html.dark） */
html.dark .tool-page{background:#111827;color:#e5e7eb}
html.dark .tool-page :deep(header h1),html.dark .tool-page :deep(.hardware-name){color:#f3f4f6}
html.dark .tool-page :deep(.tab-btn),html.dark .tool-page :deep(.rank-item){background:#1f2937;color:#d1d5db;box-shadow:none}
html.dark .tool-page :deep(.tab-btn:hover:not(.active)){background:#273449}
html.dark .tool-page :deep(.tab-btn.active){background:#2563eb;color:#fff}
html.dark .tool-page :deep(.update-time),html.dark .tool-page :deep(.loading),html.dark .tool-page :deep(footer){color:#aeb8c6}
html.dark .tool-page :deep(.rank-other){background:#374151;color:#e5e7eb}
html.dark .tool-page :deep(.rank-1),html.dark .tool-page :deep(.rank-2),html.dark .tool-page :deep(.rank-3){color:#111827}
</style>
