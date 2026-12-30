<script setup lang="ts">
// 命理运势：由旧站 pages/tools/命理运势.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "命理运势 - 星聚导航", meta: [{ name: 'description', content: "命理运势：星座运势、生肖运势与每日运势查询参考。" }, { property: 'og:title', content: "命理运势 - 星聚导航" }, { property: 'og:description', content: "命理运势：星座运势、生肖运势与每日运势查询参考。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/命理运势" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/命理运势" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"命理运势\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/命理运势\", \"description\": \"命理运势：星座运势、生肖运势与每日运势查询参考。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 2px;padding:4px 12px 0;display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n<!-- 优化后的标题区域 -->\n<div class=\"text-center my-6 md:my-10\">\n  <h1 class=\"text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900\">命理运势</h1>\n  <p class=\"mt-2 text-sm md:text-base text-gray-500\">解梦 · 灵签 · 测字 · 生肖 · 星座</p>\n</div>\n<div class=\"tab-bar mb-4 md:mb-6\">\n<div class=\"tab-item active\" data-target=\"zhougong\">周公解梦</div>\n<div class=\"tab-item\" data-target=\"guanyin\">观音灵签</div>\n<div class=\"tab-item\" data-target=\"zhuge\">诸葛神签</div>\n<div class=\"tab-item\" data-target=\"guandi\">关帝灵签</div>\n<div class=\"tab-item\" data-target=\"yuelao\">月老灵签</div>\n<div class=\"tab-item\" data-target=\"cezi\">诸葛测字</div>\n<div class=\"tab-item\" data-target=\"lifespan\">寿命计算</div>\n<div class=\"tab-item\" data-target=\"zodiac\">生肖运势</div>\n<div class=\"tab-item\" data-target=\"xingzuo\">星座运势</div>\n</div>\n<!-- 周公解梦 -->\n<div class=\"tab-content show\" id=\"zhougong\">\n    <div class=\"card mb-4 md:mb-6\">\n        <div class=\"flex flex-col sm:flex-row gap-2 items-stretch sm:items-center\">\n            <input type=\"text\" class=\"input flex-1\" id=\"dream_word\" placeholder=\"输入梦境关键词\">\n            <div class=\"w-full sm:w-16 h-10 sm:h-9 flex items-center justify-center border border-gray-200 rounded-lg cursor-pointer\" id=\"dream_page_btn\">1</div>\n            <button class=\"btn w-full sm:w-auto\" id=\"dream_search\">查询</button>\n        </div>\n    </div>\n    <div id=\"dream_result\" class=\"grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4\"></div>\n</div>\n<!-- 观音灵签 -->\n<div class=\"tab-content\" id=\"guanyin\">\n    <div class=\"card text-center\">\n        <button class=\"btn w-full sm:w-auto\" id=\"guanyin_draw\">求观音灵签</button>\n        <div class=\"small-tip\" id=\"guanyin_tip\"></div>\n        <div id=\"guanyin_result\" class=\"mt-4 md:mt-6 text-left\"></div>\n    </div>\n</div>\n<!-- 诸葛神签 -->\n<div class=\"tab-content\" id=\"zhuge\">\n    <div class=\"card text-center\">\n        <button class=\"btn w-full sm:w-auto\" id=\"zhuge_draw\">求诸葛神签</button>\n        <div class=\"small-tip\" id=\"zhuge_tip\"></div>\n        <div id=\"zhuge_result\" class=\"mt-4 md:mt-6 text-left\"></div>\n    </div>\n</div>\n<!-- 关帝灵签 -->\n<div class=\"tab-content\" id=\"guandi\">\n    <div class=\"card text-center\">\n        <button class=\"btn w-full sm:w-auto\" id=\"guandi_draw\">求关帝灵签</button>\n        <div class=\"small-tip\" id=\"guandi_tip\"></div>\n        <div id=\"guandi_result\" class=\"mt-4 md:mt-6 text-left\"></div>\n    </div>\n</div>\n<!-- 月老灵签 -->\n<div class=\"tab-content\" id=\"yuelao\">\n    <div class=\"card text-center\">\n        <button class=\"btn w-full sm:w-auto\" id=\"yuelao_draw\">求月老灵签</button>\n        <div class=\"small-tip\" id=\"yuelao_tip\"></div>\n        <div id=\"yuelao_result\" class=\"mt-4 md:mt-6 text-left\"></div>\n    </div>\n</div>\n<!-- 诸葛测字 -->\n<div class=\"tab-content\" id=\"cezi\">\n    <div class=\"card mb-4 md:mb-6\">\n        <div class=\"flex flex-col sm:flex-row gap-2 items-stretch sm:items-center\">\n            <input type=\"text\" class=\"input flex-1\" id=\"cezi_word\" placeholder=\"请输入三个字\">\n            <button class=\"btn w-full sm:w-auto\" id=\"cezi_search\">测字</button>\n        </div>\n    </div>\n    <div id=\"cezi_result\"></div>\n</div>\n<!-- 寿命计算 -->\n<div class=\"tab-content\" id=\"lifespan\">\n    <div class=\"card mb-4 md:mb-6\">\n        <div class=\"grid grid-cols-1 md:grid-cols-2 gap-3\">\n            <div>\n                <label class=\"text-sm text-gray-600 mb-1 block\">出生日期</label>\n                <input type=\"date\" class=\"input\" id=\"lifespanBirthDate\">\n            </div>\n            <div>\n                <label class=\"text-sm text-gray-600 mb-1 block\">预期寿命(年)</label>\n                <input type=\"number\" class=\"input\" id=\"expectedLifespan\" value=\"80\" min=\"1\" max=\"120\">\n            </div>\n        </div>\n        <button class=\"btn w-full mt-3\" id=\"lifespan_calc\">计算寿命信息</button>\n    </div>\n    <div id=\"lifespan_result\"></div>\n</div>\n<!-- 生肖运势 -->\n<div class=\"tab-content\" id=\"zodiac\">\n    <div class=\"card mb-4 md:mb-6\">\n        <div class=\"chip-grid\" id=\"zodiacChips\"></div>\n    </div>\n    <div id=\"zodiac_result\"></div>\n</div>\n<!-- 星座运势 -->\n<div class=\"tab-content\" id=\"xingzuo\">\n    <div class=\"card mb-4 md:mb-6\">\n        <div class=\"chip-grid\" id=\"xingzuoChips\"></div>\n    </div>\n    <div id=\"xingzuo_result\"></div>\n</div>\n<!-- 分页弹窗 -->\n<div class=\"page-modal\" id=\"page_modal\">\n    <div class=\"page-box\">\n        <div class=\"page-wheel\" id=\"page_wheel\"></div>\n    </div>\n</div>\n<div id=\"loading\" class=\"loading hidden\">请求中...</div>\n<div class=\"toast\" id=\"toast\"></div>\n\n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\nconst API_ID = '10014221'\nconst API_KEY = '4a7768de1cf2e0f41fc0a4005240c837'\nlet toastTimer = null\n// 提示\nfunction showToast(msg) {\n    const t = document.getElementById('toast')\n    t.textContent = msg\n    t.classList.add('show')\n    clearTimeout(toastTimer)\n    toastTimer = setTimeout(()=>t.classList.remove('show'),1600)\n}\n// 加载\nfunction showLoading(show){\n    document.getElementById('loading').classList.toggle('hidden',!show)\n}\n// 日期\nfunction getToday(){\n    return new Date().toISOString().split('T')[0]\n}\n// 格式化日期为YYYY-MM-DD\nfunction formatDate(date) {\n    const year = date.getFullYear();\n    const month = String(date.getMonth() + 1).padStart(2, '0');\n    const day = String(date.getDate()).padStart(2, '0');\n    return `${year}-${month}-${day}`;\n}\n// 存储：日期 + 签文数据\nfunction getQianData(key){\n    const today = getToday()\n    const lastDate = localStorage.getItem(key+'_date')\n    if(lastDate !== today) return null\n    const data = localStorage.getItem(key+'_data')\n    return data ? JSON.parse(data) : null\n}\nfunction saveQianData(key,data){\n    localStorage.setItem(key+'_date',getToday())\n    localStorage.setItem(key+'_data',JSON.stringify(data))\n}\n// 标签切换\ndocument.querySelectorAll('.tab-item').forEach(tab=>{\n    tab.addEventListener('click',()=>{\n        document.querySelectorAll('.tab-item').forEach(t=>t.classList.remove('active'))\n        document.querySelectorAll('.tab-content').forEach(c=>c.classList.remove('show'))\n        tab.classList.add('active')\n        document.getElementById(tab.dataset.target).classList.add('show')\n    })\n})\n// ------------------------------\n// 自定义下拉选择器逻辑\n// ------------------------------\nfunction initCustomSelect() {\n    const allSelects = document.querySelectorAll('.custom-select');\n    \n    allSelects.forEach(select => {\n        const trigger = select.querySelector('.custom-select-trigger');\n        const optionsWrapper = select.querySelector('.custom-select-options');\n        const options = select.querySelectorAll('.custom-select-option');\n        const valueEl = trigger.querySelector('.custom-select-value');\n        \n        // 存储选中的值\n        select.dataset.selectedValue = '';\n        \n        // 点击触发框切换展开/收起\n        trigger.addEventListener('click', (e) => {\n            e.stopPropagation();\n            // 先关闭其他所有下拉\n            allSelects.forEach(otherSelect => {\n                if(otherSelect !== select) {\n                    otherSelect.querySelector('.custom-select-trigger').classList.remove('open');\n                    otherSelect.querySelector('.custom-select-options').classList.remove('open');\n                }\n            });\n            // 切换当前下拉\n            trigger.classList.toggle('open');\n            optionsWrapper.classList.toggle('open');\n        });\n        \n        // 点击选项选中\n        options.forEach(option => {\n            option.addEventListener('click', (e) => {\n                e.stopPropagation();\n                const value = option.dataset.value;\n                const text = option.textContent;\n                \n                // 更新选中状态\n                options.forEach(opt => opt.classList.remove('selected'));\n                option.classList.add('selected');\n                \n                // 更新触发框显示\n                valueEl.textContent = text;\n                if(value === '') {\n                    valueEl.classList.add('placeholder');\n                } else {\n                    valueEl.classList.remove('placeholder');\n                }\n                \n                // 存储选中值\n                select.dataset.selectedValue = value;\n                \n                // 收起下拉\n                trigger.classList.remove('open');\n                optionsWrapper.classList.remove('open');\n            });\n        });\n    });\n    \n    // 点击页面其他地方收起所有下拉\n    document.addEventListener('click', () => {\n        allSelects.forEach(select => {\n            select.querySelector('.custom-select-trigger').classList.remove('open');\n            select.querySelector('.custom-select-options').classList.remove('open');\n        });\n    });\n}\n// 初始化自定义下拉\ninitCustomSelect();\n// ------------------------------\n// 周公解梦\n// ------------------------------\nconst dreamPageBtn = document.getElementById('dream_page_btn')\nconst pageModal = document.getElementById('page_modal')\nconst pageWheel = document.getElementById('page_wheel')\nlet dreamCurrentPage = 1\nconst maxPage = 50\nfunction initDreamPage(){\n    let html=''\n    for(let i=1;i<=maxPage;i++){\n        html+=`<div class=\"page-item ${i===dreamCurrentPage?'active':''}\" data-page=\"${i}\">${i}</div>`\n    }\n    pageWheel.innerHTML=html\n}\ninitDreamPage()\ndreamPageBtn.addEventListener('click',()=>{\n    pageModal.style.display='flex'\n    pageWheel.querySelector('.active')?.scrollIntoView({block:'center'})\n})\npageModal.addEventListener('click',e=>{\n    if(e.target===pageModal)pageModal.style.display='none'\n})\npageWheel.addEventListener('click',e=>{\n    if(!e.target.classList.contains('page-item'))return\n    pageWheel.querySelectorAll('.page-item').forEach(i=>i.classList.remove('active'))\n    e.target.classList.add('active')\n    dreamCurrentPage=parseInt(e.target.dataset.page)\n    dreamPageBtn.textContent=dreamCurrentPage\n    pageModal.style.display='none'\n    searchDream()\n})\nasync function searchDream(){\n    const word=document.getElementById('dream_word').value.trim()\n    if(!word)return showToast('请输入梦境关键词')\n    showLoading(true)\n    document.getElementById('dream_result').innerHTML=''\n    try{\n        const url=`https://cn.apihz.cn/api/mingli/zhougong.php?id=${API_ID}&key=${API_KEY}&word=${encodeURIComponent(word)}&page=${dreamCurrentPage}`\n        const data=await(await fetch(url)).json()\n        if(data.code!==200)return showToast(data.msg)\n        if(!data.data?.length)return showToast('暂无结果')\n        let html=''\n        data.data.forEach(item=>{\n            html+=`<div class=\"card p-3 md:p-4\">`\n            html+=`<div class=\"result-item\"><div class=\"label\">梦境</div><div class=\"content\">${item.title}</div></div>`\n            const list=item.res.split('|').filter(t=>t.trim())\n            list.forEach((t,i)=>{\n                html+=`<div class=\"result-item\"><div class=\"label\">释义${i+1}</div><div class=\"content\">${t.trim()}</div></div>`\n            })\n            html+=`</div>`\n        })\n        document.getElementById('dream_result').innerHTML=html\n    }catch(e){\n        showToast('请求失败')\n    }finally{\n        showLoading(false)\n    }\n}\ndocument.getElementById('dream_search').onclick=searchDream\ndocument.getElementById('dream_word').onkeypress=e=>e.key==='Enter'&&searchDream()\n// ------------------------------\n// 字段中文映射\n// ------------------------------\nconst guanyinMap={xuhao:'序号',gongwei:'宫位',qianming:'签名',qianwen:'签文',qianyu:'签语',jieyue:'解曰',xianji:'仙机',diangu:'典故'}\nconst zhugeMap={res1:'签号',res2:'签文',res3:'解签'}\nconst guandiMap={res1:'签号',res2:'吉凶',res3:'诗曰',res4:'现代解曰',res5:'现代断曰',res6:'传统圣意',res7:'传统解曰',res8:'传统释义',res9:'传统解签',res10:'东坡解',res11:'碧仙注',res12:'占验'}\nconst yuelaoMap={res1:'签号',res2:'吉凶',res3:'签文',res4:'解签'}\nconst ceziMap={char1:'第一个字',char1num:'笔画',char2:'第二个字',char2num:'笔画',char3:'第三个字',char3num:'笔画',number:'数字签号',res1:'签号',res2:'签等级',res3:'八宫',res4:'卦象',res5:'爻位',res6:'签文',res7:'解签',res8:'详细解签'}\n// 统一整齐渲染\nfunction renderResult(elId,data,fieldMap){\n    let html=''\n    if(data.img)html+=`<img src=\"${data.img}\" class=\"qian-img\">`\n    for(let k in data){\n        if(['code','msg','img'].includes(k))continue\n        const name=fieldMap[k]||k\n        const val=data[k].toString().replace(/\\|/g,'\\n').trim()\n        html+=`<div class=\"result-item\"><div class=\"label\">${name}</div><div class=\"content\">${val}</div></div>`\n    }\n    document.getElementById(elId).innerHTML=html\n}\n// ------------------------------\n// 抽签功能（带数据持久化）\n// ------------------------------\nasync function draw(api,key,tipId,resId,map){\n    const oldData = getQianData(key)\n    if(oldData){\n        renderResult(resId,oldData,map)\n        document.getElementById(tipId).textContent='今日已抽签'\n        return showToast('今日已抽取过签文')\n    }\n    showLoading(true)\n    try{\n        const data=await(await fetch(api)).json()\n        if(data.code!==200)return showToast(data.msg)\n        saveQianData(key,data)\n        document.getElementById(tipId).textContent='今日已抽签'\n        renderResult(resId,data,map)\n    }catch(e){\n        showToast('请求失败')\n    }finally{\n        showLoading(false)\n    }\n}\n// 绑定抽签\ndocument.getElementById('guanyin_draw').onclick=()=>draw(`https://cn.apihz.cn/api/mingli/guanyin.php?id=${API_ID}&key=${API_KEY}`,'gy','guanyin_tip','guanyin_result',guanyinMap)\ndocument.getElementById('zhuge_draw').onclick=()=>draw(`https://cn.apihz.cn/api/mingli/zhuge.php?id=${API_ID}&key=${API_KEY}`,'zg','zhuge_tip','zhuge_result',zhugeMap)\ndocument.getElementById('guandi_draw').onclick=()=>draw(`https://cn.apihz.cn/api/mingli/guandi.php?id=${API_ID}&key=${API_KEY}`,'gd','guandi_tip','guandi_result',guandiMap)\ndocument.getElementById('yuelao_draw').onclick=()=>draw(`https://cn.apihz.cn/api/mingli/yuelao.php?id=${API_ID}&key=${API_KEY}`,'yl','yuelao_tip','yuelao_result',yuelaoMap)\n// ------------------------------\n// 测字\n// ------------------------------\nasync function searchCezi(){\n    const words=document.getElementById('cezi_word').value.trim()\n    if(words.length!==3)return showToast('请输入三个字')\n    showLoading(true)\n    try{\n        const url=`https://cn.apihz.cn/api/mingli/zhuge2.php?id=${API_ID}&key=${API_KEY}&words=${encodeURIComponent(words)}`\n        const data=await(await fetch(url)).json()\n        if(data.code!==200)return showToast(data.msg)\n        renderResult('cezi_result',data,ceziMap)\n    }catch(e){\n        showToast('请求失败')\n    }finally{\n        showLoading(false)\n    }\n}\ndocument.getElementById('cezi_search').onclick=searchCezi\ndocument.getElementById('cezi_word').onkeypress=e=>e.key==='Enter'&&searchCezi()\n// ------------------------------\n// 寿命计算\n// ------------------------------\nasync function calcLifespan(){\n    const birthDate=document.getElementById('lifespanBirthDate').value.trim()\n    const expectedLifespan=document.getElementById('expectedLifespan').value.trim()\n    if(!birthDate)return showToast('请选择出生日期')\n    showLoading(true)\n    try{\n        const dateStr=birthDate.replace(/-/g,'')\n        const url=`https://api.qhsou.com/api/lifespan.php?出生日期=${dateStr}&预期寿命=${expectedLifespan}`\n        const data=await(await fetch(url)).json()\n        let html=''\n        // 进度条\n        html+=`<div class=\"card mb-3 md:mb-4\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">生命进度</div>`\n        html+=`<div class=\"mb-3 text-sm md:text-base\">已度过 <span class=\"text-orange-500 font-bold\">${data.已度过百分比}%</span> | 剩余 <span class=\"text-blue-500 font-bold\">${data.剩余百分比}%</span></div>`\n        html+=`<div class=\"w-full h-6 md:h-7 bg-gray-100 rounded-full overflow-hidden\"><div class=\"h-full bg-orange-500 rounded-full flex items-center justify-center text-white text-xs md:text-sm font-bold\" style=\"width:${data.已度过百分比}%\">${data.已度过百分比}%</div></div>`\n        html+=`</div>`\n        // 时间统计\n        html+=`<div class=\"card mb-3 md:mb-4\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">时间统计</div>`\n        html+=`<div class=\"grid-4responsive\">`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">已存活天数</div><div class=\"font-bold text-blue-500 text-lg\">${data.已存活天数}</div><div class=\"text-xs md:text-sm text-gray-500\">天</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">已存活周数</div><div class=\"font-bold text-blue-500 text-lg\">${data.已存活周数}</div><div class=\"text-xs md:text-sm text-gray-500\">周</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">已存活月数</div><div class=\"font-bold text-blue-500 text-lg\">${data.已存活月数}</div><div class=\"text-xs md:text-sm text-gray-500\">月</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">已存活小时</div><div class=\"font-bold text-blue-500 text-lg\">${data.已存活小时数}</div><div class=\"text-xs md:text-sm text-gray-500\">小时</div></div>`\n        html+=`</div></div>`\n        // 剩余统计\n        html+=`<div class=\"card mb-3 md:mb-4\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">剩余统计</div>`\n        html+=`<div class=\"grid grid-cols-1 sm:grid-cols-3 gap-3\">`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">剩余饭次数</div><div class=\"font-bold text-blue-500 text-lg\">${data.剩余饭次数}</div><div class=\"text-xs md:text-sm text-gray-500\">次</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">剩余周末数</div><div class=\"font-bold text-blue-500 text-lg\">${data.剩余周末数}</div><div class=\"text-xs md:text-sm text-gray-500\">个</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3 text-center\"><div class=\"text-xs md:text-sm text-gray-500\">剩余夜晚数</div><div class=\"font-bold text-blue-500 text-lg\">${data.剩余夜晚数}</div><div class=\"text-xs md:text-sm text-gray-500\">个</div></div>`\n        html+=`</div></div>`\n        // 提示\n        html+=`<div class=\"card\">`\n        html+=`<div class=\"result-item\"><div class=\"label\">温馨提示</div><div class=\"content\">${data[\"数据仅供参考\"] || '以上数据仅供参考，请珍惜时间，享受生活。'}</div></div>`\n        html+=`</div>`\n        document.getElementById('lifespan_result').innerHTML=html\n    }catch(e){\n        showToast('请求失败')\n    }finally{\n        showLoading(false)\n    }\n}\ndocument.getElementById('lifespan_calc').onclick=calcLifespan\n// ------------------------------\n// 生肖运势\n// ------------------------------\nasync function searchZodiac(zodiac){\n    if(!zodiac)return showToast('请选择生肖')\n    showLoading(true)\n    try{\n        const url=`https://api.qhsou.com/api/sxys.php?msg=${encodeURIComponent(zodiac)}`\n        const data=await(await fetch(url)).json()\n        if(data.状态!==\"成功\")return showToast('查询失败，请稍后重试')\n        const result=data.数据\n        let html=''\n        // 综合运势\n        html+=`<div class=\"card mb-3 md:mb-4\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">${result.属相}今日运势</div>`\n        html+=`<div class=\"result-item\"><div class=\"label\">综合运势</div><div class=\"content\">评分：${result.综合运势.评分}分\\n${result.综合运势.简要描述}\\n${result.综合运势.详细描述}</div></div>`\n        html+=`</div>`\n        // 详细运势\n        html+=`<div class=\"card mb-3 md:mb-4\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">详细运势</div>`\n        html+=`<div class=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3\">`\n        html+=`<div class=\"bg-gray-50 rounded p-3\"><div class=\"text-xs md:text-sm text-gray-500\">事业运势</div><div class=\"font-bold text-blue-500 text-lg\">${result.事业运势.百分比}</div><div class=\"text-xs md:text-sm text-gray-600 mt-2\">${result.事业运势.详细描述}</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3\"><div class=\"text-xs md:text-sm text-gray-500\">爱情运势</div><div class=\"font-bold text-blue-500 text-lg\">${result.爱情运势.百分比}</div><div class=\"text-xs md:text-sm text-gray-600 mt-2\">${result.爱情运势.详细描述}</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3\"><div class=\"text-xs md:text-sm text-gray-500\">健康运势</div><div class=\"font-bold text-blue-500 text-lg\">${result.健康运势.百分比}</div><div class=\"text-xs md:text-sm text-gray-600 mt-2\">${result.健康运势.详细描述}</div></div>`\n        html+=`<div class=\"bg-gray-50 rounded p-3\"><div class=\"text-xs md:text-sm text-gray-500\">财运运势</div><div class=\"font-bold text-blue-500 text-lg\">${result.财运运势.百分比}</div><div class=\"text-xs md:text-sm text-gray-600 mt-2\">${result.财运运势.详细描述}</div></div>`\n        html+=`</div></div>`\n        // 其他信息\n        html+=`<div class=\"card mb-3 md:mb-4\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">其他信息</div>`\n        html+=`<div class=\"grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3\">`\n        for(let k in result.其他信息){\n            html+=`<div class=\"bg-gray-50 rounded p-3 border-l-3 border-orange-500\"><div class=\"text-xs text-gray-500\">${k}</div><div class=\"font-medium\">${result.其他信息[k]}</div></div>`\n        }\n        html+=`</div></div>`\n        // 宜忌\n        html+=`<div class=\"card\">`\n        html+=`<div class=\"text-base md:text-lg font-semibold mb-3 md:mb-4\">今日宜忌</div>`\n        html+=`<div class=\"flex gap-3 flex-wrap\"><span class=\"bg-green-50 text-green-700 px-3 py-2 rounded-full text-sm\">宜：${result.宜忌.宜}</span><span class=\"bg-red-50 text-red-700 px-3 py-2 rounded-full text-sm\">忌：${result.宜忌.忌}</span></div>`\n        html+=`</div>`\n        document.getElementById('zodiac_result').innerHTML=html\n    }catch(e){\n        showToast('请求失败')\n    }finally{\n        showLoading(false)\n    }\n}\n\n// ------------------------------\n// 星座运势\n// ------------------------------\nfunction esc(t){return String(t==null?'':t).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]))}\nasync function searchXingzuo(xingzuo){\n    if(!xingzuo)return showToast('请选择星座')\n    showLoading(true)\n    try{\n        const url=`https://cn.apihz.cn/api/mingli/xzys.php?id=${API_ID}&key=${API_KEY}&xz=${encodeURIComponent(xingzuo)}`\n        const res=await(await fetch(url)).json()\n        if(res.code!==200||!res.data)return showToast('查询失败，请稍后重试')\n        const d=res.data,lk=d.lucky||{}\n        const dims=[['爱情运势',d.love],['事业运势',d.career],['学业运势',d.study],['财富运势',d.wealth],['健康运势',d.health]]\n        let html=''\n        html+=`<div class=\"card mb-3 md:mb-4\"><div class=\"text-base md:text-lg font-semibold mb-3\">${esc(d.constellation)}今日运势 <span class=\"text-sm text-gray-500\">${esc(d.date||'')}</span></div>`\n        if(d.overall)html+=`<div class=\"result-item\"><div class=\"label\">综合 ${esc(d.overall.stars||'')}</div><div class=\"content\">${esc(d.overall.text)}</div></div>`\n        if(lk.note)html+=`<div class=\"result-item\"><div class=\"label\">今日提示</div><div class=\"content\">${esc(lk.note)}</div></div>`\n        html+=`</div>`\n        html+=`<div class=\"card mb-3 md:mb-4\"><div class=\"text-base md:text-lg font-semibold mb-3\">详细运势</div><div class=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3\">`\n        dims.forEach(([name,v])=>{if(v)html+=`<div class=\"bg-gray-50 rounded p-3\"><div class=\"text-xs md:text-sm text-gray-500\">${name} <span class=\"text-orange-500\">${esc(v.stars||'')}</span></div><div class=\"text-sm md:text-base font-medium mt-2\">${esc(v.text)}</div></div>`})\n        html+=`</div></div>`\n        html+=`<div class=\"card\"><div class=\"text-base md:text-lg font-semibold mb-3\">今日幸运信息</div><div class=\"grid grid-cols-1 sm:grid-cols-3 gap-3\">`\n        if(lk.time)html+=`<div class=\"bg-gray-50 rounded p-3 border-l-3 border-orange-500\"><div class=\"text-xs text-gray-500\">幸运时段</div><div class=\"font-medium\">${esc(lk.time)}</div></div>`\n        if(lk.color)html+=`<div class=\"bg-gray-50 rounded p-3 border-l-3 border-orange-500\"><div class=\"text-xs text-gray-500\">幸运色</div><div class=\"font-medium\"><span class=\"swatch\" style=\"background:${esc(lk.color)}\"></span>${esc(lk.color)}</div></div>`\n        if(lk.direction)html+=`<div class=\"bg-gray-50 rounded p-3 border-l-3 border-orange-500\"><div class=\"text-xs text-gray-500\">幸运方向</div><div class=\"font-medium\">${esc(lk.direction)}</div></div>`\n        html+=`</div><div class=\"text-xs text-gray-500 mt-3\">运势仅供娱乐参考</div></div>`\n        document.getElementById('xingzuo_result').innerHTML=html\n    }catch(e){\n        showToast('请求失败')\n    }finally{\n        showLoading(false)\n    }\n}\n// 生肖/星座胶囊点选直查\nfunction buildChips(elId,names,fn){\n    const box=document.getElementById(elId);if(!box)return\n    names.forEach(n=>{\n        const b=document.createElement('button');b.className='chip';b.textContent=n\n        b.onclick=()=>{box.querySelectorAll('.chip').forEach(c=>c.classList.remove('active'));b.classList.add('active');fn(n)}\n        box.appendChild(b)\n    })\n}\nbuildChips('zodiacChips',['鼠','牛','虎','兔','龙','蛇','马','羊','猴','鸡','狗','猪'],searchZodiac)\nbuildChips('xingzuoChips',['白羊座','金牛座','双子座','巨蟹座','狮子座','处女座','天秤座','天蝎座','射手座','摩羯座','水瓶座','双鱼座'],searchXingzuo)\n// 初始化：加载今日已抽签数据\nwindow.onload=()=>{\n    // 初始化默认出生日期\n    const defaultBirthDate=new Date()\n    defaultBirthDate.setFullYear(defaultBirthDate.getFullYear()-25)\n    const bd=document.getElementById('birthDate');if(bd)bd.value=formatDate(defaultBirthDate)\n    document.getElementById('lifespanBirthDate').value=formatDate(defaultBirthDate)\n    \n    // 观音灵签\n    const gy = getQianData('gy')\n    if(gy){\n        renderResult('guanyin_result',gy,guanyinMap)\n        document.getElementById('guanyin_tip').textContent='今日已抽签'\n    }\n    // 诸葛神签\n    const zg = getQianData('zg')\n    if(zg){\n        renderResult('zhuge_result',zg,zhugeMap)\n        document.getElementById('zhuge_tip').textContent='今日已抽签'\n    }\n    // 关帝灵签\n    const gd = getQianData('gd')\n    if(gd){\n        renderResult('guandi_result',gd,guandiMap)\n        document.getElementById('guandi_tip').textContent='今日已抽签'\n    }\n    // 月老灵签\n    const yl = getQianData('yl')\n    if(yl){\n        renderResult('yuelao_result',yl,yuelaoMap)\n        document.getElementById('yuelao_tip').textContent='今日已抽签'\n    }\n}\n"}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}]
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
.tool-page :deep(/* 全局样式重置，彻底清除浏览器原生默认样式 */
*){
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
  /* 全局隐藏滚动条：Firefox/IE/Edge */
  scrollbar-width: none;
  -ms-overflow-style: none;
}.tool-page :deep(/* 全局隐藏滚动条：Chrome/Safari/Webkit内核 */
*::-webkit-scrollbar){
  display: none;
}.tool-page{
  font-size: 12px;
  -webkit-text-size-adjust: 100%;
  scroll-behavior: smooth;
}
@media (min-width: 768px) {.tool-page{font-size: 14px;}
}
@media (min-width: 1024px) {.tool-page{font-size: 15px;}
}.tool-page{
  background: #f7f8fa;
  color: #333;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  line-height: 1.6;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}.tool-page :deep(/* 清除列表原生默认样式 */
ul),.tool-page :deep(ol){
  list-style: none;
}.tool-page :deep(/* 清除a标签原生默认样式 */
a){
  text-decoration: none;
  color: inherit;
}.tool-page :deep(/* 统一清除表单元素原生样式 */
button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  border: none;
  outline: none;
  background: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}.tool-page :deep(button){
  cursor: pointer;
}.tool-page :deep(/* 自定义选中文本样式，覆盖原生默认 */
::selection){
  background-color: #3b82f6;
  color: #fff;
}.tool-page :deep(::-moz-selection){
  background-color: #3b82f6;
  color: #fff;
}.tool-page :deep(/* 日期输入框原生图标优化 */
input[type="date"]::-webkit-calendar-picker-indicator){
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.2s;
}.tool-page :deep(input[type="date"]::-webkit-calendar-picker-indicator:hover){
  opacity: 1;
}.tool-page :deep(/* 组件样式 */
.card){background:#fff;border-radius:12px;box-shadow:0 1px 6px rgba(0,0,0,0.04);padding:14px;transition:all 0.3s ease;}.tool-page :deep(.card:hover){box-shadow:0 4px 12px rgba(0,0,0,0.08);}
@media (min-width: 768px) {.tool-page :deep(.card){padding:18px}
}.tool-page :deep(.btn){background:#3b82f6;color:white;border-radius:8px;padding:8px 14px;transition:all 0.2s}.tool-page :deep(.btn:hover){background:#2563eb}.tool-page :deep(.btn:active){transform:scale(0.98);}.tool-page :deep(.btn:disabled){background:#9ca3af;cursor:not-allowed;}
@media (min-width: 768px) {.tool-page :deep(.btn){padding:10px 18px}
}.tool-page :deep(/* 优化后的输入框样式，和下拉框统一风格 */
.input){
    border:1px solid #d1d5db;
    border-radius:8px;
    padding:10px 14px;
    width:100%;
    background:#ffffff;
    color:#1f2937;
    transition:all 0.25s ease;
}.tool-page :deep(.input:hover){
    border-color:#9ca3af;
    background-color:#f9fafb;
}.tool-page :deep(.input:focus){
    border-color:#3b82f6;
    background-color:#ffffff;
    box-shadow:0 0 0 3px rgba(59, 130, 246, 0.12);
}.tool-page :deep(.input:focus-visible){
    outline:none;
}.tool-page :deep(/* 响应式适配 */
@media (max-width: 768px)){
    .input{
        padding:8px 12px;
    }
}.tool-page :deep(/* 完全自定义下拉选择器，彻底抛弃原生select/option */
.custom-select){
    position: relative;
    width: 100%;
    font-family: inherit;
}.tool-page :deep(.custom-select-trigger){
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    padding: 10px 14px;
    width: 100%;
    background: #ffffff;
    cursor: pointer;
    transition: all 0.25s ease;
    user-select: none;
}.tool-page :deep(.custom-select-trigger:hover){
    border-color: #9ca3af;
    background-color: #f9fafb;
}.tool-page :deep(.custom-select-trigger.open){
    border-color: #3b82f6;
    background-color: #ffffff;
    box-shadow:0 0 0 3px rgba(59, 130, 246, 0.12);
}.tool-page :deep(.custom-select-value){
    color: #1f2937;
    line-height: 1.5;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}.tool-page :deep(.custom-select-value.placeholder){
    color: #6b7280;
}.tool-page :deep(.custom-select-arrow){
    width: 18px;
    height: 18px;
    flex-shrink: 0;
    background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%234b5563' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M6 8l4 4 4-4'/%3E%3C/svg%3E");
    background-position: center;
    background-repeat: no-repeat;
    background-size: 100%;
    transition: transform 0.3s ease;
}.tool-page :deep(.custom-select-trigger.open .custom-select-arrow){
    transform: rotate(180deg);
}.tool-page :deep(.custom-select-options){
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    max-height: 0;
    overflow-y: auto;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    z-index: 10;
}.tool-page :deep(.custom-select-options.open){
    max-height: 240px;
    opacity: 1;
    visibility: visible;
}.tool-page :deep(.custom-select-option){
    padding: 10px 14px;
    color: #1f2937;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}.tool-page :deep(.custom-select-option:hover){
    background-color: #eff6ff;
    color: #3b82f6;
}.tool-page :deep(.custom-select-option.selected){
    background-color: #eff6ff;
    color: #3b82f6;
    font-weight: 500;
}.tool-page :deep(/* 响应式适配 */
@media (max-width: 768px)){
    .custom-select-trigger {
        padding: 8px 12px;
    }
    .custom-select-arrow {
        width: 16px;
        height: 16px;
    }
    .custom-select-option {
        padding: 8px 12px;
    }
    .custom-select-options.open {
        max-height: 200px;
    }
}.tool-page :deep(/* 标签栏响应式 */
.tab-bar){display:flex;gap:4px;background:#fff;border-radius:12px;padding:4px;overflow-x:auto;}
@media (min-width: 768px) {.tool-page :deep(.tab-bar){gap:6px;padding:6px;overflow-x:visible;flex-wrap:wrap}
}
@media (min-width: 1024px) {.tool-page :deep(.tab-bar){gap:8px}
}.tool-page :deep(.tab-item){flex:1;text-align:center;padding:8px 6px;border-radius:6px;cursor:pointer;color:#6b7280;white-space:nowrap;transition:all 0.2s}.tool-page :deep(.tab-item.active){background:#eff6ff;color:#3b82f6;font-weight:500}.tool-page :deep(.tab-item:hover){background:#f3f4f6;}
@media (min-width: 768px) {.tool-page :deep(.tab-item){padding:10px 8px;flex:1 1 auto;min-width:fit-content}
}
@media (min-width: 1024px) {.tool-page :deep(.tab-item){padding:10px 12px}
}.tool-page :deep(.tab-content){display:none}.tool-page :deep(.tab-content.show){display:block}.tool-page :deep(/* 弹窗响应式 */
.page-modal){position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:99;display:none;align-items:flex-end;justify-content:center}
@media (min-width: 768px) {.tool-page :deep(.page-modal){align-items:center;padding:20px}
}.tool-page :deep(.page-box){background:#fff;width:100%;max-width:380px;border-radius:12px 12px 0 0}
@media (min-width: 768px) {.tool-page :deep(.page-box){border-radius:12px;max-width:420px}
}.tool-page :deep(.page-wheel){height:180px;overflow-y:auto;scroll-snap-type:y mandatory;padding:60px 0}
@media (min-width: 768px) {.tool-page :deep(.page-wheel){height:220px}
}.tool-page :deep(.page-item){padding:8px 0;text-align:center;scroll-snap-align:center;cursor:pointer}.tool-page :deep(.page-item.active){color:#3b82f6;font-weight:bold}.tool-page :deep(/* 结果排版响应式 */
.result-item){display:flex;align-items:flex-start;gap:8px;padding:10px 0;border-bottom:1px dashed #f0f0f0}.tool-page :deep(.result-item:last-child){border-bottom:none}.tool-page :deep(.result-item .label){min-width:68px;flex-shrink:0;font-weight:500;color:#111;text-align:left}
@media (min-width: 768px) {.tool-page :deep(.result-item .label){min-width:80px}
}
@media (min-width: 1024px) {.tool-page :deep(.result-item .label){min-width:100px}
}.tool-page :deep(.result-item .content){flex:1;color:#6b7280;white-space:pre-line}.tool-page :deep(.small-tip){color:#16a34a;margin-top:8px}.tool-page :deep(.qian-img){width:100px;margin:10px auto;border-radius:8px}
@media (min-width: 768px) {.tool-page :deep(.qian-img){width:120px}
}.tool-page :deep(.toast){position:fixed;top:16px;left:50%;transform:translate(-50%,-100%);background:rgba(0,0,0,0.7);color:#fff;padding:6px 16px;border-radius:20px;z-index:100;opacity:0;transition:0.3s}.tool-page :deep(.toast.show){transform:translate(-50%,0);opacity:1}
@media (min-width: 768px) {.tool-page :deep(.toast){top:24px;padding:8px 20px;font-size:14px}
}.tool-page :deep(.loading){text-align:center;color:#6b7280;padding:10px}.tool-page :deep(/* 网格布局响应式 */
.grid-responsive){display:grid;grid-template-columns:1fr;gap:12px}
@media (min-width: 640px) {.tool-page :deep(.grid-responsive){grid-template-columns:repeat(2,1fr)}
}
@media (min-width: 1024px) {.tool-page :deep(.grid-responsive){grid-template-columns:repeat(3,1fr)}
}.tool-page :deep(.grid-2responsive){display:grid;grid-template-columns:1fr;gap:12px}
@media (min-width: 768px) {.tool-page :deep(.grid-2responsive){grid-template-columns:repeat(2,1fr)}
}.tool-page :deep(.grid-4responsive){display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
@media (min-width: 768px) {.tool-page :deep(.grid-4responsive){grid-template-columns:repeat(4,1fr)}
}.tool-page :deep(/* xjdh-local-css: Tailwind/FontAwesome 外链已本地化 */
*),.tool-page :deep(::before),.tool-page :deep(::after){box-sizing:border-box;border:0 solid #e5e7eb}.tool-page{line-height:1.5;-webkit-text-size-adjust:100%;font-family:ui-sans-serif,system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}.tool-page{margin:0;line-height:inherit}.tool-page :deep(h1),.tool-page :deep(h2),.tool-page :deep(h3),.tool-page :deep(h4),.tool-page :deep(h5),.tool-page :deep(h6),.tool-page :deep(p),.tool-page :deep(figure),.tool-page :deep(blockquote),.tool-page :deep(dl),.tool-page :deep(dd){margin:0}.tool-page :deep(ul),.tool-page :deep(ol){list-style:none;margin:0;padding:0}.tool-page :deep(a){color:inherit;text-decoration:inherit}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font:inherit;color:inherit;margin:0;padding:0;background:transparent}.tool-page :deep(button){cursor:pointer}.tool-page :deep(img),.tool-page :deep(video){max-width:100%;height:auto;display:block}.tool-page :deep(table){border-collapse:collapse}.tool-page :deep(textarea){resize:vertical}.tool-page :deep(::placeholder){color:#9ca3af;opacity:1}.tool-page :deep(.bg-blue-50){background-color:#eff6ff}.tool-page :deep(.bg-gray-100){background-color:#f3f4f6}.tool-page :deep(.bg-gray-50){background-color:#f9fafb}.tool-page :deep(.bg-green-50){background-color:#f0fdf4}.tool-page :deep(.bg-orange-500){background-color:#f97316}.tool-page :deep(.bg-red-50){background-color:#fef2f2}.tool-page :deep(.block){display:block}.tool-page :deep(.border){border-width:1px}.tool-page :deep(.border-blue-500){border-color:#3b82f6}.tool-page :deep(.border-gray-200){border-color:#e5e7eb}.tool-page :deep(.border-l-3){border-left-width:3px}.tool-page :deep(.border-orange-500){border-color:#f97316}.tool-page :deep(.cursor-pointer){cursor:pointer}.tool-page :deep(.flex){display:flex}.tool-page :deep(.flex-1){flex:1 1 0%}.tool-page :deep(.flex-col){flex-direction:column}.tool-page :deep(.flex-wrap){flex-wrap:wrap}.tool-page :deep(.font-bold){font-weight:700}.tool-page :deep(.font-medium){font-weight:500}.tool-page :deep(.font-semibold){font-weight:600}.tool-page :deep(.gap-2){gap:0.5rem}.tool-page :deep(.gap-3){gap:0.75rem}.tool-page :deep(.grid){display:grid}.tool-page :deep(.grid-cols-1){grid-template-columns:repeat(1,minmax(0,1fr))}.tool-page :deep(.grid-cols-2){grid-template-columns:repeat(2,minmax(0,1fr))}.tool-page :deep(.h-10){height:2.5rem}.tool-page :deep(.h-6){height:1.5rem}.tool-page :deep(.h-full){height:100%}.tool-page :deep(.hidden){display:none}.tool-page :deep(.items-center){align-items:center}.tool-page :deep(.items-end){align-items:flex-end}.tool-page :deep(.items-stretch){align-items:stretch}.tool-page :deep(.justify-center){justify-content:center}
@media(min-width:1024px){.tool-page :deep(.lg\:grid-cols-2){grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:1024px){.tool-page :deep(.lg\:grid-cols-4){grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:1024px){.tool-page :deep(.lg\:max-w-5xl){max-width:64rem}}
@media(min-width:1024px){.tool-page :deep(.lg\:text-4xl){font-size:2.25rem;line-height:2.5rem}}.tool-page :deep(.max-w-full){max-width:100%}.tool-page :deep(.mb-1){margin-bottom:0.25rem}.tool-page :deep(.mb-3){margin-bottom:0.75rem}.tool-page :deep(.mb-4){margin-bottom:1rem}
@media(min-width:768px){.tool-page :deep(.md\:col-span-2){grid-column:span 2/span 2}}
@media(min-width:768px){.tool-page :deep(.md\:gap-4){gap:1rem}}
@media(min-width:768px){.tool-page :deep(.md\:grid-cols-2){grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:768px){.tool-page :deep(.md\:grid-cols-3){grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:768px){.tool-page :deep(.md\:grid-cols-4){grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:768px){.tool-page :deep(.md\:h-7){height:1.75rem}}
@media(min-width:768px){.tool-page :deep(.md\:max-w-3xl){max-width:48rem}}
@media(min-width:768px){.tool-page :deep(.md\:mb-4){margin-bottom:1rem}}
@media(min-width:768px){.tool-page :deep(.md\:mb-6){margin-bottom:1.5rem}}
@media(min-width:768px){.tool-page :deep(.md\:mt-6){margin-top:1.5rem}}
@media(min-width:768px){.tool-page :deep(.md\:my-10){margin-top:2.5rem;margin-bottom:2.5rem}}
@media(min-width:768px){.tool-page :deep(.md\:p-4){padding:1rem}}
@media(min-width:768px){.tool-page :deep(.md\:px-8){padding-left:2rem;padding-right:2rem}}
@media(min-width:768px){.tool-page :deep(.md\:text-3xl){font-size:1.875rem;line-height:2.25rem}}
@media(min-width:768px){.tool-page :deep(.md\:text-base){font-size:1rem;line-height:1.5rem}}
@media(min-width:768px){.tool-page :deep(.md\:text-lg){font-size:1.125rem;line-height:1.75rem}}
@media(min-width:768px){.tool-page :deep(.md\:text-sm){font-size:0.875rem;line-height:1.25rem}}
@media(min-width:768px){.tool-page :deep(.md\:text-xl){font-size:1.25rem;line-height:1.75rem}}.tool-page :deep(.mt-2){margin-top:0.5rem}.tool-page :deep(.mt-3){margin-top:0.75rem}.tool-page :deep(.mt-4){margin-top:1rem}.tool-page :deep(.mx-auto){margin-left:auto;margin-right:auto}.tool-page :deep(.my-6){margin-top:1.5rem;margin-bottom:1.5rem}.tool-page :deep(.overflow-hidden){overflow:hidden}.tool-page :deep(.p-3){padding:0.75rem}.tool-page :deep(.pb-20){padding-bottom:5rem}.tool-page :deep(.px-3){padding-left:0.75rem;padding-right:0.75rem}.tool-page :deep(.px-4){padding-left:1rem;padding-right:1rem}.tool-page :deep(.py-2){padding-top:0.5rem;padding-bottom:0.5rem}.tool-page :deep(.rounded){border-radius:0.25rem}.tool-page :deep(.rounded-full){border-radius:9999px}.tool-page :deep(.rounded-lg){border-radius:0.5rem}
@media(min-width:640px){.tool-page :deep(.sm\:flex-row){flex-direction:row}}
@media(min-width:640px){.tool-page :deep(.sm\:grid-cols-2){grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(min-width:640px){.tool-page :deep(.sm\:grid-cols-3){grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:640px){.tool-page :deep(.sm\:h-9){height:2.25rem}}
@media(min-width:640px){.tool-page :deep(.sm\:items-center){align-items:center}}
@media(min-width:640px){.tool-page :deep(.sm\:px-6){padding-left:1.5rem;padding-right:1.5rem}}
@media(min-width:640px){.tool-page :deep(.sm\:w-16){width:4rem}}
@media(min-width:640px){.tool-page :deep(.sm\:w-auto){width:auto}}.tool-page :deep(.text-2xl){font-size:1.5rem;line-height:2rem}.tool-page :deep(.text-base){font-size:1rem;line-height:1.5rem}.tool-page :deep(.text-blue-500){color:#3b82f6}.tool-page :deep(.text-center){text-align:center}.tool-page :deep(.text-gray-500){color:#6b7280}.tool-page :deep(.text-gray-600){color:#4b5563}.tool-page :deep(.text-gray-900){color:#111827}.tool-page :deep(.text-green-700){color:#15803d}.tool-page :deep(.text-left){text-align:left}.tool-page :deep(.text-lg){font-size:1.125rem;line-height:1.75rem}.tool-page :deep(.text-orange-500){color:#f97316}.tool-page :deep(.text-red-700){color:#b91c1c}.tool-page :deep(.text-sm){font-size:0.875rem;line-height:1.25rem}.tool-page :deep(.text-white){color:#ffffff}.tool-page :deep(.text-xs){font-size:0.75rem;line-height:1rem}.tool-page :deep(.w-full){width:100%}
@media(min-width:1280px){.tool-page :deep(.xl\:max-w-6xl){max-width:72rem}}
@keyframes tw-spin{to{transform:rotate(360deg)}}@keyframes tw-pulse{50%{opacity:.5}}@keyframes tw-bounce{0%,100%{transform:translateY(-25%)}50%{transform:none}}@keyframes tw-ping{75%,100%{transform:scale(2);opacity:0}}@keyframes tw-fade{from{opacity:0}to{opacity:1}}@keyframes tw-slide-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.tool-page :deep(/* 第五批三端适配+体验统一（独立段可回滚） */
.tool-page){overflow-x:clip}.tool-page{min-height:100vh;min-height:100dvh;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.tool-page :deep(button),.tool-page :deep(a),.tool-page :deep([role="button"]),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){touch-action:manipulation}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:40px}.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-size:max(16px,1em)}.tool-page :deep(img),.tool-page :deep(video),.tool-page :deep(canvas){max-width:100%}
@media (max-width:640px){.tool-page{font-size:14px}.tool-page :deep(h1){font-size:clamp(18px,5.5vw,22px)!important;line-height:1.3}.tool-page :deep(h2){font-size:clamp(16px,4.8vw,19px)!important}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:44px}.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:100%!important;padding-left:12px!important;padding-right:12px!important}
}
@media (min-width:641px) and (max-width:1024px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(920px,96vw)!important;margin-left:auto!important;margin-right:auto!important}
}
@media (min-width:1025px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(1080px,94vw)!important;margin-left:auto!important;margin-right:auto!important}.tool-page :deep(button:hover){filter:brightness(1.04)}
}
@media (prefers-reduced-motion:reduce){.tool-page :deep(*){transition:none!important;animation-duration:.01ms!important}}.tool-page{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif!important;font-size:13px;line-height:1.5}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-family:inherit}
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page :deep(/* 标签换行网格（独立段可回滚）：全部可见不横滑不截断 */
.tab-bar){display:grid!important;grid-template-columns:repeat(5,1fr);gap:5px!important;overflow:visible!important}.tool-page :deep(.tab-item){min-width:0!important;padding:7px 2px!important;font-size:12.5px;line-height:1.3;white-space:nowrap}
@media(min-width:768px){.tool-page :deep(.tab-bar){grid-template-columns:repeat(9,1fr)}}.tool-page :deep(/* 命理运势紧凑规格（独立段可回滚） */
.tool-page){padding-top:6px}.tool-page :deep(h1){font-size:19px!important}.tool-page :deep(.text-center.my-6){margin:2px 0 10px!important}.tool-page :deep(.text-center.my-6 p){font-size:11.5px!important;margin-top:3px!important}.tool-page :deep(.tab-bar){background:transparent!important;padding:0!important;gap:6px!important}.tool-page :deep(.tab-item){border:1px solid #e5e7eb;background:#fff;border-radius:999px!important;min-height:34px;display:flex;align-items:center;justify-content:center;color:#4b5563}.tool-page :deep(.tab-item.active){background:#3b82f6!important;color:#fff!important;border-color:#3b82f6;font-weight:600}.tool-page :deep(.card){border-radius:14px;padding:12px!important;box-shadow:0 1px 4px rgba(0,0,0,.04)}.tool-page :deep(.btn){border-radius:999px;min-height:40px;padding:8px 18px;font-size:14px}.tool-page :deep(.input){min-height:40px;border-radius:999px;padding:8px 14px}.tool-page :deep(.chip-grid){display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.tool-page :deep(.chip){border:1px solid #e5e7eb;background:#fff;border-radius:999px;min-height:36px;font-size:13px;color:#374151;padding:6px 2px;white-space:nowrap}.tool-page :deep(.chip.active){background:#3b82f6;color:#fff;border-color:#3b82f6;font-weight:600}.tool-page :deep(.result-item){padding:7px 0}.tool-page :deep(.swatch){display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:5px;border:1px solid rgba(0,0,0,.12)}
@media(min-width:768px){.tool-page :deep(.chip-grid){grid-template-columns:repeat(6,1fr)}.tool-page{max-width:820px!important}}
@media(min-width:1025px){.tool-page{max-width:980px!important}}
html.dark .tool-page{background:#111827!important;color:#e5e7eb}html.dark .tool-page :deep(.card),html.dark .tool-page :deep(.tab-item),html.dark .tool-page :deep(.chip),html.dark .tool-page :deep(.input),html.dark .tool-page :deep(.custom-select-trigger),html.dark .tool-page :deep(.custom-select-options),html.dark .tool-page :deep(.page-box){background:#1f2937!important;color:#e5e7eb;border-color:#374151}html.dark .tool-page :deep(.tab-item.active),html.dark .tool-page :deep(.chip.active){background:#3b82f6!important;color:#fff!important}html.dark .tool-page :deep(.text-gray-900),html.dark .tool-page :deep(.result-item .label){color:#f3f4f6!important}html.dark .tool-page :deep(.text-gray-500),html.dark .tool-page :deep(.text-gray-600),html.dark .tool-page :deep(.result-item .content){color:#9ca3af!important}html.dark .tool-page :deep(.bg-gray-50){background:#111827!important}html.dark .tool-page :deep(.result-item){border-color:#374151}
.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(.my-6){margin-top:0!important;margin-bottom:6px!important}@media(min-width:768px){.tool-page :deep(.md\:my-10){margin-top:0!important;margin-bottom:8px!important}}
</style>
