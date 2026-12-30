<script setup lang="ts">
// 一言合集：由旧站 pages/tools/一言合集.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "一言合集 - 星聚导航", meta: [{ name: 'description', content: "一言合集：随机一言、名言警句与优美句子在线阅读，一键复制分享。" }, { property: 'og:title', content: "一言合集 - 星聚导航" }, { property: 'og:description', content: "一言合集：随机一言、名言警句与优美句子在线阅读，一键复制分享。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/一言合集" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/一言合集" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"一言合集\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/一言合集\", \"description\": \"一言合集：随机一言、名言警句与优美句子在线阅读，一键复制分享。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 2px;padding:4px 12px 0;display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n    <div class=\"header\">\n        <h1>一言合集</h1>\n        <p>一言 · 名言 · 文案 · 毒鸡汤 · 趣味日记</p>\n    </div>\n    \n    <div class=\"tab-container\">\n        <button class=\"tab-button active\" data-tab=\"random-quote-app\">随机一言</button>\n        <button class=\"tab-button\" data-tab=\"famous-quote-app\">名人名言</button>\n        <button class=\"tab-button\" data-tab=\"copywriting-app\">文案馆</button>\n        <button class=\"tab-button\" data-tab=\"soup-app\">毒鸡汤</button>\n        <button class=\"tab-button\" data-tab=\"rainbow-app\">趣味日记</button>\n    </div>\n    \n    <div class=\"content-area\">\n        <!-- 随机一言模块 -->\n        <div id=\"random-quote-app\">\n            <div class=\"app-container\">\n                <div class=\"app-header\">\n                    <div class=\"app-title\">随机一言</div>\n                    <div class=\"selector-wrapper\">\n                        <select class=\"app-select\" id=\"randomQuoteApiSelect\">\n                            <option value=\"simple\">源一</option>\n                            <option value=\"hitokoto\">源三</option>\n                            <option value=\"tcslw1\">源二</option>\n                        </select>\n                    </div>\n                </div>\n                \n                <div class=\"app-content\">\n                    <div class=\"content-display\" id=\"randomQuoteDisplay\">\n                        <div class=\"content-text\">正在加载...</div>\n                    </div>\n                    \n                    <div class=\"app-actions\">\n                        <button class=\"app-btn\" id=\"randomQuoteRefreshBtn\">\n                            <i class=\"fas fa-sync-alt\"></i>\n                            <span class=\"btn-text\">刷新</span>\n                        </button>\n                    </div>\n                    \n                    <div id=\"randomQuoteErrorMessage\" class=\"error-message\"></div>\n                </div>\n            </div>\n        </div>\n        \n        <!-- 名人名言模块 -->\n        <div id=\"famous-quote-app\">\n            <div class=\"app-container\">\n                <div class=\"app-header\">\n                    <div class=\"app-title\">名人名言</div>\n                    <div class=\"selector-wrapper\">\n                        <select class=\"app-select\" id=\"famousQuoteTypeSelector\">\n                            <option value=\"quote\">名人名言</option>\n                            <option value=\"life\">人生话语</option>\n                            <option value=\"joke\">趣味笑话</option>\n                            <option value=\"human\">人间凑数</option>\n                            <option value=\"qq\">QQ签名</option>\n                            <option value=\"lzmy\">励志古言</option>\n                            <option value=\"one\">每日一句</option>\n                        </select>\n                    </div>\n                </div>\n                \n                <div class=\"app-content\">\n                    <div class=\"content-display\" id=\"famousQuoteDisplay\">\n                        <div class=\"content-text\">正在加载...</div>\n                    </div>\n                    \n                    <div class=\"app-actions\">\n                        <button class=\"app-btn\" id=\"famousQuoteRefreshBtn\">\n                            <i class=\"fas fa-sync-alt\"></i> 刷新\n                        </button>\n                    </div>\n                    \n                    <div id=\"famousQuoteErrorMessage\" class=\"error-message\"></div>\n                </div>\n            </div>\n        </div>\n        \n        <!-- 文案馆模块 -->\n        <div id=\"copywriting-app\">\n            <div class=\"app-container\">\n                <div class=\"app-header\">\n                    <div class=\"app-title\">文案馆</div>\n                    <div class=\"selector-wrapper\">\n                        <select class=\"app-select\" id=\"copywritingApiSelector\">\n                            <option value=\"pengyouquan\">朋友圈文案</option>\n                            <option value=\"wenrou\">温柔文案</option>\n                            <option value=\"kfc\">KFC文案</option>\n                            <option value=\"dialogue\">经典台词</option>\n                            <option value=\"wangyiyun\">网抑云语录</option>\n                            <option value=\"douyin\">抖音热门文案</option>\n                            <option value=\"tuwei\">土味情话精选</option>\n                            <option value=\"shanggan\">伤感文案</option>\n                            <option value=\"lizhi\">励志文案</option>\n                        </select>\n                    </div>\n                </div>\n                \n                <div class=\"app-content\">\n                    <div class=\"content-display\" id=\"copywritingDisplay\">\n                        <div class=\"content-text\">正在加载...</div>\n                    </div>\n                    \n                    <div class=\"app-actions\" style=\"gap:10px;flex-wrap:wrap\">\n                        <button class=\"app-btn\" id=\"copywritingRefreshBtn\">\n                            <i class=\"fas fa-sync-alt\"></i> 换一句\n                        </button>\n                        <button class=\"app-btn\" id=\"copywritingCopyBtn\" style=\"background:#fff;color:#3498db;border:1px solid #dbeafe;box-shadow:none\">复制文案</button>\n                    </div>\n                    \n                    <div id=\"copywritingErrorMessage\" class=\"error-message\"></div>\n                </div>\n            </div>\n        </div>\n        \n        <!-- 毒鸡汤模块 -->\n        <div id=\"soup-app\">\n            <div class=\"app-container\">\n                <div class=\"app-header\">\n                    <div class=\"app-title\">毒鸡汤</div>\n                    <div class=\"selector-wrapper\">\n                        <select class=\"app-select\" id=\"soupApiSelector\">\n                            <option value=\"poison\">毒鸡汤</option>\n                            <option value=\"soul\">心灵鸡汤</option>\n                        </select>\n                    </div>\n                </div>\n                \n                <div class=\"app-content\">\n                    <div class=\"content-display\" id=\"soupDisplay\">\n                        <div class=\"content-text\">正在加载...</div>\n                    </div>\n                    \n                    <div class=\"app-actions\">\n                        <button class=\"app-btn\" id=\"soupRefreshBtn\">\n                            <i class=\"fas fa-sync-alt\"></i> 刷新\n                        </button>\n                    </div>\n                    \n                    <div id=\"soupErrorMessage\" class=\"error-message\"></div>\n                </div>\n            </div>\n        </div>\n        \n        <!-- 趣味日记模块（保安日记和舔狗日记） -->\n        <div id=\"rainbow-app\">\n            <div class=\"app-container\">\n                <div class=\"app-header\">\n                    <div class=\"app-title\">趣味日记</div>\n                    <div class=\"selector-wrapper\">\n                        <select class=\"app-select\" id=\"rainbowApiSelector\">\n                            <option value=\"security\">保安日记</option>\n                            <option value=\"dog\">舔狗日记</option>\n                        </select>\n                    </div>\n                </div>\n                \n                <div class=\"app-content\">\n                    <div class=\"content-display\" id=\"rainbowDisplay\">\n                        <div class=\"content-text\">正在加载...</div>\n                    </div>\n                    \n                    <div class=\"app-actions\">\n                        <button class=\"app-btn\" id=\"rainbowRefreshBtn\">\n                            <i class=\"fas fa-sync-alt\"></i>\n                            <span class=\"btn-text\">刷新</span>\n                        </button>\n                    </div>\n                    \n                    <div id=\"rainbowErrorMessage\" class=\"error-message\"></div>\n                </div>\n            </div>\n        </div>\n    </div>\n\n    \n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\n        // 选项卡切换功能\n        document.addEventListener('DOMContentLoaded', function() {\n            const tabButtons = document.querySelectorAll('.tab-button');\n            const tabContents = document.querySelectorAll('#random-quote-app, #famous-quote-app, #copywriting-app, #soup-app, #rainbow-app');\n            \n            tabButtons.forEach(button => {\n                button.addEventListener('click', () => {\n                    // 移除所有活动状态\n                    tabButtons.forEach(btn => btn.classList.remove('active'));\n                    tabContents.forEach(content => content.style.display = 'none');\n                    \n                    // 添加活动状态到当前按钮\n                    button.classList.add('active');\n                    \n                    // 显示对应的内容\n                    const tabId = button.getAttribute('data-tab');\n                    document.getElementById(tabId).style.display = 'block';\n                    \n                    // 自动获取内容\n                    if (tabId === 'random-quote-app') {\n                        fetchQuote();\n                    } else if (tabId === 'famous-quote-app') {\n                        fetchContent();\n                    } else if (tabId === 'copywriting-app') {\n                        fetchCopywriting();\n                    } else if (tabId === 'soup-app') {\n                        fetchSoup();\n                    } else if (tabId === 'rainbow-app') {\n                        fetchRainbow();\n                    }\n                });\n            });\n        });\n        \n        // 随机一言功能\n        (function() {\n            // DOM元素\n            const display = document.getElementById('randomQuoteDisplay');\n            const refreshBtn = document.getElementById('randomQuoteRefreshBtn');\n            const apiSelect = document.getElementById('randomQuoteApiSelect');\n            const errorMessage = document.getElementById('randomQuoteErrorMessage');\n            const btnText = document.querySelector('.btn-text');\n            \n            // API配置\n            const apiConfig = {\n                simple: {\n                    url: 'https://api.xcvts.cn/api/yiyan?type=json',\n                    parseData: (data) => {\n                        if (data && data.line) {\n                            return {\n                                content: data.line,\n                                author: ''\n                            };\n                        } else {\n                            throw new Error('简洁版API返回数据格式异常');\n                        }\n                    }\n                },\n                hitokoto: {\n                    url: 'https://v1.hitokoto.cn/?encode=json',\n                    parseData: (data) => {\n                        if (data && data.hitokoto) {\n                            return { content: data.hitokoto, author: data.from || '' };\n                        } else {\n                            throw new Error('一言API返回数据格式异常');\n                        }\n                    }\n                },\n                tcslw1: {\n                    url: 'https://api.tcslw.cn/api/yiyan',\n                    parseData: (data) => {\n                        if (data && typeof data === 'string' && data.trim() !== '') {\n                            return {\n                                content: data.trim(),\n                                author: ''\n                            };\n                        } else if (data && data.data) {\n                            return {\n                                content: data.data,\n                                author: ''\n                            };\n                        } else {\n                            throw new Error('觅知API1返回数据格式异常');\n                        }\n                    }\n                },\n                // 新增源六配置\n            };\n            \n            // 当前API\n            let currentApi = 'simple';\n            \n            // 切换API\n            apiSelect.addEventListener('change', () => {\n                currentApi = apiSelect.value;\n                fetchQuote();\n            });\n            \n            // 获取一言\n            async function fetchQuote() {\n                try {\n                    // 清除之前的错误信息\n                    errorMessage.textContent = '';\n                    \n                    // 显示加载状态\n                    display.classList.remove('show');\n                    display.classList.add('loading');\n                    display.innerHTML = '<div class=\"content-text\">正在加载...</div>';\n                    refreshBtn.disabled = true;\n                    btnText.textContent = '加载中';\n                    \n                    // 添加加载动画\n                    const icon = refreshBtn.querySelector('i');\n                    icon.className = 'loading';\n                    \n                    // 发送API请求\n                    const api = apiConfig[currentApi];\n                    \n                    // 添加时间戳避免缓存\n                    const url = api.url + (api.url.includes('?') ? '&' : '?') + 't=' + Date.now();\n                    \n                    // 动态设置请求头\n                    let headers = {};\n                    if (currentApi === 'simple' || currentApi === 'hitokoto') {\n                        headers['Accept'] = 'application/json';\n                    }\n                    \n                    const response = await fetch(url, {\n                        method: 'GET',\n                        headers: headers\n                    });\n                    \n                    if (!response.ok) {\n                        throw new Error(`网络请求失败: ${response.status}`);\n                    }\n                    \n                    // 根据API类型解析数据\n                    let data;\n                    if (currentApi === 'tcslw1') {\n                        data = await response.text();\n                    } else {\n                        data = await response.json();\n                    }\n                    \n                    // 解析数据\n                    const quoteData = api.parseData(data);\n                    \n                    // 更新显示\n                    display.innerHTML = `\n                        <div class=\"content-text\">${quoteData.content}</div>\n                        ${quoteData.author ? `<div class=\"content-info\"><div class=\"content-author\">${quoteData.author}</div></div>` : ''}\n                    `;\n                    \n                    // 显示内容（带有淡入动画）\n                    setTimeout(() => {\n                        display.classList.remove('loading');\n                        display.classList.add('show');\n                        \n                        // 如果有作者，延迟显示作者\n                        if (quoteData.author) {\n                            const authorEl = display.querySelector('.content-author');\n                            if (authorEl) {\n                                setTimeout(() => {\n                                    authorEl.classList.add('show');\n                                }, 200);\n                            }\n                        }\n                    }, 50);\n                    \n                } catch (error) {\n                    // 错误处理\n                    console.error('获取一言失败:', error);\n                    display.innerHTML = '<div class=\"content-text\">获取一言失败，请稍后重试</div>';\n                    setTimeout(() => {\n                        display.classList.remove('loading');\n                        display.classList.add('show');\n                    }, 50);\n                    errorMessage.textContent = '错误: ' + error.message;\n                } finally {\n                    // 恢复按钮状态\n                    refreshBtn.disabled = false;\n                    btnText.textContent = '刷新';\n                    const icon = refreshBtn.querySelector('i');\n                    icon.className = 'fas fa-sync-alt';\n                }\n            }\n            \n            // 初始加载一言\n            fetchQuote();\n            \n            // 按钮点击事件\n            refreshBtn.addEventListener('click', fetchQuote);\n        })();\n        \n        // 名人名言功能\n        (function() {\n            const display = document.getElementById('famousQuoteDisplay');\n            const typeSelector = document.getElementById('famousQuoteTypeSelector');\n            const refreshBtn = document.getElementById('famousQuoteRefreshBtn');\n            const errorMessage = document.getElementById('famousQuoteErrorMessage');\n            \n            let currentType = 'quote';\n            \n            // 切换内容类型\n            function switchType(type) {\n                currentType = type;\n                fetchContent();\n            }\n            \n            // 获取内容函数\n            function fetchContent() {\n                // 清除之前的错误信息\n                errorMessage.textContent = '';\n                \n                display.classList.remove('show');\n                display.classList.add('loading');\n                display.innerHTML = '<div class=\"content-text\">正在加载...</div>';\n                refreshBtn.disabled = true;\n                \n                let apiUrl;\n                let isJson = false;\n                \n                switch(currentType) {\n                    case 'quote':\n                        apiUrl = 'https://api.lbbb.cc/api/mingrenmingyan';\n                        break;\n                    case 'life':\n                        apiUrl = 'https://api.lbbb.cc/api/rshy';\n                        break;\n                    case 'joke':\n                        apiUrl = 'https://api.xcvts.cn/api/yiyan/yulu?msg=趣味笑话&type=json';\n                        isJson = true;\n                        break;\n                    case 'human':\n                        apiUrl = 'https://api.xcvts.cn/api/yiyan/yulu?msg=我在人间凑数的日子&type=json';\n                        isJson = true;\n                        break;\n                    case 'qq':\n                        apiUrl = 'https://api.xcvts.cn/api/yiyan/yulu?msg=QQ签名&type=json';\n                        isJson = true;\n                        break;\n                    case 'lzmy': // 新增励志古言API\n                        apiUrl = 'https://v1.hitokoto.cn/?c=i&encode=json';\n                        isJson = true;\n                        break;\n                    case 'one': // 新增每日一句API\n                        apiUrl = 'https://v1.hitokoto.cn/?encode=json';\n                        isJson = true;\n                        break;\n                }\n                \n                // 使用fetch API获取数据\n                fetch(apiUrl)\n                    .then(response => {\n                        if (!response.ok) {\n                            throw new Error('网络响应不正常');\n                        }\n                        return isJson ? response.json() : response.text();\n                    })\n                    .then(data => {\n                        // 处理返回的数据\n                        let content = '';\n                        let author = '';\n                        let translation = '';\n                        let note = '';\n                        let date = '';\n                        \n                        if (currentType === 'quote') {\n                            const parts = data.split('——');\n                            if (parts.length === 2) {\n                                content = parts[0].trim();\n                                author = parts[1].trim();\n                            } else {\n                                content = data;\n                                author = \"未知\";\n                            }\n                        } else if (currentType === 'life') {\n                            // 处理人生话语，移除\"人生话语\"和分隔线\n                            content = data.replace(/人生话语\\s*━━━━━━━━━\\s*/, '').replace(/\\s*━━━━━━━━━\\s*$/, '');\n                        } else if (currentType === 'joke') {\n                            content = data.line;\n                        } else if (currentType === 'human') {\n                            content = data.line;\n                        } else if (currentType === 'qq') {\n                            content = data.line;\n                        } else if (currentType === 'lzmy' || currentType === 'one') {\n                            if (data && data.hitokoto) {\n                                content = data.hitokoto;\n                                author = data.from_who || data.from || '';\n                            } else {\n                                throw new Error('一言API返回数据格式异常');\n                            }\n                        }\n                        \n                        // 更新显示\n                        let displayHTML = `<div class=\"content-text\">${content}</div>`;\n                        displayHTML += `<div class=\"content-info\">`;\n                        \n                        if (author) {\n                            displayHTML += `<div class=\"content-author\">${author}</div>`;\n                        }\n                        \n                        if (translation) {\n                            displayHTML += `<div class=\"content-translation\">${translation}</div>`;\n                        }\n                        \n                        if (note) {\n                            displayHTML += `<div class=\"content-note\">${note}</div>`;\n                        }\n                        \n                        if (date) {\n                            displayHTML += `<div class=\"content-date\">${date}</div>`;\n                        }\n                        \n                        displayHTML += `</div>`;\n                        \n                        display.innerHTML = displayHTML;\n                        \n                        // 显示内容（带有淡入动画）\n                        setTimeout(() => {\n                            display.classList.remove('loading');\n                            display.classList.add('show');\n                            \n                            // 延迟显示信息元素\n                            const authorEl = display.querySelector('.content-author');\n                            const translationEl = display.querySelector('.content-translation');\n                            const noteEl = display.querySelector('.content-note');\n                            const dateEl = display.querySelector('.content-date');\n                            \n                            if (authorEl) {\n                                setTimeout(() => {\n                                    authorEl.classList.add('show');\n                                }, 200);\n                            }\n                            \n                            if (translationEl) {\n                                setTimeout(() => {\n                                    translationEl.classList.add('show');\n                                }, 400);\n                            }\n                            \n                            if (noteEl) {\n                                setTimeout(() => {\n                                    noteEl.classList.add('show');\n                                }, 400);\n                            }\n                            \n                            if (dateEl) {\n                                setTimeout(() => {\n                                    dateEl.classList.add('show');\n                                }, 600);\n                            }\n                        }, 50);\n                    })\n                    .catch(error => {\n                        console.error('获取内容失败:', error);\n                        display.innerHTML = '<div class=\"content-text\">获取内容失败，请稍后再试</div>';\n                        setTimeout(() => {\n                            display.classList.remove('loading');\n                            display.classList.add('show');\n                        }, 50);\n                        errorMessage.textContent = '错误: ' + error.message;\n                    })\n                    .finally(() => {\n                        refreshBtn.disabled = false;\n                    });\n            }\n            \n            // 事件监听\n            typeSelector.addEventListener('change', function() {\n                switchType(this.value);\n            });\n            \n            refreshBtn.addEventListener('click', fetchContent);\n            \n            // 页面加载时获取一条内容\n            fetchContent();\n        })();\n        \n        // 文案馆功能\n        (function() {\n            const display = document.getElementById('copywritingDisplay');\n            const apiSelector = document.getElementById('copywritingApiSelector');\n            const refreshBtn = document.getElementById('copywritingRefreshBtn');\n            const errorMessage = document.getElementById('copywritingErrorMessage');\n            \n\n            const localCopywriting = {\n                wangyiyun: ['凌晨的歌单很诚实，白天装没事的人，夜里一句都躲不过。','后来我学会了安静，不是没话说，是说了也没人懂。','有些人路过心里一阵子，却在记忆里住了很久。','我把想念调成静音，它还是在深夜震动。','长大就是把哭声调小，把日子继续过下去。','不是放不下，是那段时光太认真了。','夜越深，越想和过去的自己说声对不起。','我们都说下次见，可有些下次再也没有来。','心事适合收藏，日子适合继续。','愿天亮以后，难过自动过期。','一个人听歌的时候，眼泪都比较听话。','没说出口的话，最后都变成了歌词。'],\n                douyin: ['生活不在别处，当下即是全部。','把普通的日子，过成值得纪念的样子。','努力的意义，是让选择权回到自己手里。','风会记得每一朵花的香，时间会记得每一个努力的人。','不慌不忙，也是一种力量。','今天的你，比昨天更接近想成为的人。','热爱可抵岁月漫长，坚持可抵道阻且长。','先成为自己的光，再照亮想去的地方。','慢慢来，比较快。','把烦恼留在昨天，把好运带到今天。','成年人的浪漫，是把日子过得有声有色。','愿你眼里有光，心里有海，脚下有路。'],\n                tuwei: ['你知道我最喜欢什么吗？喜欢看你笑。','我最近有点忙，忙着想你。','你是不是有超能力？一出现，我的心就乱了。','我对你的喜欢，像手机没电时的百分之一，格外珍贵。','你猜我的心在哪边？在你那边。','我想借你的余生，利息用一辈子还。','你一靠近，我的理智就自动下线。','世界上有两种人，一种是你，一种是其他人。','我本来想环游世界，后来发现你就是我的世界。','你不用太好，我喜欢就好；我不用太好，你不嫌弃就好。','见到你，我的心跳就开始加班。','你是我所有不期而遇里，最想留住的那个。'],\n                pengyouquanLocal: ['日子平淡，好在我喜欢。','把生活调成自己喜欢的频道。','风吹哪页读哪页，哪页难懂撕哪页。','保持热爱，奔赴下一场山海。','今天也要做个快乐的普通人。','生活需要仪式感，就像平凡的日子需要一束光。','慢慢理解世界，慢慢更新自己。','愿所有美好，都恰逢其时。','心有半亩花田，藏于世俗人间。','不赶浪潮，也不搭船，我有自己的海。','把期待降到最低，所有遇见都是礼物。','认真生活，就能找到被生活藏起来的糖。'],\n                shanggan: ['有些告别没有声音，却震耳欲聋。','我们笑着说再见，却深知再见遥遥无期。','遗憾是常态，释怀是必修课。','后来才懂，沉默也是一种回答。','人总要和握不住的东西说再见。','心酸的是，我连打扰都找不到合适的身份。','故事不长，也不难讲，相识一场，爱而不得。','我试着销声匿迹，原来我真的无人问津。','有些人光是遇见，就已经花光了所有运气。','愿你以后遇见的人，都值得你错过我。','把眼泪留给昨天，把微笑留给明天。','失去不可怕，可怕的是失去以后还念念不忘。'],\n                lizhi: ['你走过的每一步，都算数。','低谷不是终点，是蓄力的开始。','没有白费的努力，也没有碰巧的成功。','把目标写在心里，把行动落在今天。','熬过无人问津的日子，才有诗和远方。','你只管努力，剩下的交给时间。','梦想不会逃跑，逃跑的永远是自己。','今天的汗水，是明天的底气。','慢一点没关系，别停下就行。','真正的强大，是跌倒后还能笑着站起来。','与其仰望星空，不如脚踏实地。','愿你历经千帆，归来仍是少年。']\n            };\n            const localLastIndex = {};\n            // API配置\n            const copywritingApis = {\n                pengyouquan: { url: 'https://api.lbbb.cc/api/pengyouquan', name: '朋友圈文案', type: 'text' },\n                wenrou: { url: 'https://api.lbbb.cc/api/wenrou', name: '温柔文案', type: 'text' },\n                kfc: { url: 'https://api.qhsou.com/api/kfc.php', name: 'KFC文案', type: 'json', contentField: 'content' },\n                dialogue: {\n                    url: 'https://v1.hitokoto.cn/?c=h&encode=json',\n                    name: '经典台词',\n                    type: 'json',\n                    parser: d => ({ content: d.hitokoto, author: d.from || '未知来源', translation: '' })\n                },\n                wangyiyun: { name: '网抑云语录', type: 'local' },\n                douyin: { name: '抖音热门文案', type: 'local' },\n                tuwei: { name: '土味情话精选', type: 'local' },\n                pengyouquanLocal: { name: '朋友圈短句精选', type: 'local' },\n                shanggan: { name: '伤感文案', type: 'local' },\n                lizhi: { name: '励志文案', type: 'local' }\n            };\n            \n            let currentApi = 'pengyouquan'; // 默认API\n            \n            // API选择处理\n            apiSelector.addEventListener('change', function() {\n                // 更新当前API\n                currentApi = this.value;\n                fetchCopywriting();\n            });\n            \n            // 获取文案\n            function fetchCopywriting() {\n                // 清除之前的错误信息\n                errorMessage.textContent = '';\n                \n                display.classList.remove('show');\n                display.classList.add('loading');\n                display.innerHTML = '<div class=\"content-text\">正在加载...</div>';\n                refreshBtn.disabled = true;\n                \n                // 获取当前API配置\n                const api = copywritingApis[currentApi];\n                \n                if (api.type === 'local') {\n                    const list = localCopywriting[currentApi] || [];\n                    let idx = Math.floor(Math.random() * list.length);\n                    if (list.length > 1 && idx === localLastIndex[currentApi]) idx = (idx + 1) % list.length;\n                    localLastIndex[currentApi] = idx;\n                    const content = list[idx] || '暂无文案';\n                    display.textContent = '';\n                    const textEl = document.createElement('div'); textEl.className = 'content-text'; textEl.textContent = content;\n                    const infoEl = document.createElement('div'); infoEl.className = 'content-info';\n                    const authorEl = document.createElement('div'); authorEl.className = 'content-author'; authorEl.textContent = api.name;\n                    infoEl.appendChild(authorEl); display.append(textEl, infoEl);\n                    setTimeout(() => { display.classList.remove('loading'); display.classList.add('show'); setTimeout(() => authorEl.classList.add('show'), 200); }, 50);\n                    refreshBtn.disabled = false;\n                    return;\n                }\n                // 调用API\n                fetch(api.url)\n                  .then(response => {\n                      if (!response.ok) {\n                          throw new Error('网络响应不正常');\n                      }\n                      // 根据API类型决定如何处理响应\n                      if (api.type === 'json') {\n                          return response.json();\n                      } else {\n                          return response.text();\n                      }\n                  })\n                  .then(data => {\n                      // 根据API类型处理返回的数据\n                      let content = '';\n                      let author = '';\n                      let translation = '';\n                      let typeName = api.name;\n                      \n                      if (api.parser) {\n                          const parsed = api.parser(data);\n                          if (typeof parsed === 'string') {\n                              content = parsed;\n                          } else {\n                              ({ content, author, translation } = parsed);\n                          }\n                      } else if (api.type === 'json') {\n                          content = data[api.contentField];\n                      } else {\n                          // 纯文本处理\n                          if (currentApi === 'wenrou') {\n                              // 对温柔文案API返回的数据进行处理，移除分隔线\n                              content = data.replace(/━━━━━━━━━/g, '').replace('温柔文案', '').trim();\n                          } else {\n                              content = data;\n                          }\n                      }\n                      \n                      // 更新显示\n                      let displayHTML = `<div class=\"content-text\">${content}</div>`;\n                      displayHTML += `<div class=\"content-info\">`;\n                      \n                      if (author) {\n                          displayHTML += `<div class=\"content-author\">${author}</div>`;\n                      }\n                      \n                      if (translation) {\n                          displayHTML += `<div class=\"content-translation\">${translation}</div>`;\n                      }\n                      \n                      if (!author && typeName) {\n                          displayHTML += `<div class=\"content-author\">${typeName}</div>`;\n                      }\n                      \n                      displayHTML += `</div>`;\n                      \n                      display.innerHTML = displayHTML;\n                      \n                      // 显示内容（带有淡入动画）\n                      setTimeout(() => {\n                          display.classList.remove('loading');\n                          display.classList.add('show');\n                          \n                          // 延迟显示信息元素\n                          const authorEl = display.querySelector('.content-author');\n                          const translationEl = display.querySelector('.content-translation');\n                          \n                          if (authorEl) {\n                              setTimeout(() => {\n                                  authorEl.classList.add('show');\n                              }, 200);\n                          }\n                          \n                          if (translationEl) {\n                              setTimeout(() => {\n                                  translationEl.classList.add('show');\n                              }, 400);\n                          }\n                      }, 50);\n                  })\n                  .catch(error => {\n                      console.error('获取文案出错:', error);\n                      display.innerHTML = '<div class=\"content-text\">获取失败，请重试</div>';\n                      setTimeout(() => {\n                          display.classList.remove('loading');\n                          display.classList.add('show');\n                      }, 50);\n                      errorMessage.textContent = '错误: ' + error.message;\n                  })\n                  .finally(() => {\n                      refreshBtn.disabled = false;\n                  });\n            }\n            \n            document.getElementById('copywritingCopyBtn').addEventListener('click', async function() {\n                const text = display.querySelector('.content-text')?.textContent?.trim();\n                if (!text || text === '正在加载...') return;\n                try { await navigator.clipboard.writeText(text); this.textContent = '已复制'; }\n                catch (_) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); this.textContent = '已复制'; }\n                setTimeout(() => { this.textContent = '复制文案'; }, 1600);\n            });\n            // 初始加载文案\n            fetchCopywriting();\n            \n            // 按钮点击事件\n            refreshBtn.addEventListener('click', fetchCopywriting);\n        })();\n        \n        // 毒鸡汤功能\n        (function() {\n            const display = document.getElementById('soupDisplay');\n            const apiSelector = document.getElementById('soupApiSelector');\n            const refreshBtn = document.getElementById('soupRefreshBtn');\n            const errorMessage = document.getElementById('soupErrorMessage');\n            \n            // API配置\n            const apis = {\n                poison: {\n                    url: 'https://api.lbbb.cc/api/dujitang',\n                    name: '毒鸡汤',\n                    type: 'text'\n                },\n                soul: {\n                    url: 'https://v1.hitokoto.cn/?encode=json',\n                    name: '心灵鸡汤',\n                    type: 'json',\n                    contentField: 'hitokoto',\n                    parser: function(data) { return data || '暂无内容'; }\n                },\n            };\n            \n            let currentApi = 'poison';\n            \n            // 切换API类型\n            apiSelector.addEventListener('change', function() {\n                currentApi = this.value;\n                fetchSoup();\n            });\n            \n            // 获取内容函数\n            function fetchSoup() {\n                // 清除之前的错误信息\n                errorMessage.textContent = '';\n                \n                display.classList.remove('show');\n                display.classList.add('loading');\n                display.innerHTML = '<div class=\"content-text\">正在加载...</div>';\n                refreshBtn.disabled = true;\n                \n                const api = apis[currentApi];\n                \n                // 设置请求选项\n                const options = {\n                    method: 'GET'\n                };\n                \n                \n                // 使用fetch API获取内容\n                fetch(api.url, options)\n                    .then(response => {\n                        if (!response.ok) {\n                            throw new Error('网络响应不正常');\n                        }\n                        return api.type === 'json' ? response.json() : response.text();\n                    })\n                    .then(data => {\n                        // 更新内容\n                        let content;\n                        if (api.type === 'json') {\n                            if (api.parser) {\n                                // 传递data[api.contentField]给parser函数\n                                content = api.parser(data[api.contentField]);\n                            } else {\n                                content = data[api.contentField];\n                            }\n                        } else {\n                            content = data;\n                        }\n                        \n                        // 更新显示\n                        display.innerHTML = `\n                            <div class=\"content-text\">${content}</div>\n                            <div class=\"content-info\">\n                                <div class=\"content-author\">${api.name}</div>\n                            </div>\n                        `;\n                        \n                        // 显示内容（带有淡入动画）\n                        setTimeout(() => {\n                            display.classList.remove('loading');\n                            display.classList.add('show');\n                            \n                            // 延迟显示类型名称\n                            const authorEl = display.querySelector('.content-author');\n                            if (authorEl) {\n                                setTimeout(() => {\n                                    authorEl.classList.add('show');\n                                }, 200);\n                            }\n                        }, 50);\n                        \n                        // 恢复按钮状态\n                        refreshBtn.disabled = false;\n                    })\n                    .catch(error => {\n                        console.error('获取内容失败:', error);\n                        display.innerHTML = '<div class=\"content-text\">内容获取失败，请稍后再试！</div>';\n                        \n                        // 显示内容（带有淡入动画）\n                        setTimeout(() => {\n                            display.classList.remove('loading');\n                            display.classList.add('show');\n                        }, 50);\n                        \n                        // 恢复按钮状态\n                        refreshBtn.disabled = false;\n                        errorMessage.textContent = '错误: ' + error.message;\n                    });\n            }\n            \n            // 初始加载内容\n            fetchSoup();\n            \n            // 点击按钮获取新内容\n            refreshBtn.addEventListener('click', fetchSoup);\n        })();\n        \n        // 趣味日记功能（保安日记和舔狗日记）\n        (function() {\n            const display = document.getElementById('rainbowDisplay');\n            const apiSelector = document.getElementById('rainbowApiSelector');\n            const refreshBtn = document.getElementById('rainbowRefreshBtn');\n            const errorMessage = document.getElementById('rainbowErrorMessage');\n            \n            let currentApi = 'security'; // 默认API\n            \n            // API选择处理\n            apiSelector.addEventListener('change', function() {\n                // 更新当前API\n                currentApi = this.value;\n                fetchRainbow();\n            });\n            \n            // 获取内容\n            function fetchRainbow() {\n                // 清除之前的错误信息\n                errorMessage.textContent = '';\n                \n                display.classList.remove('show');\n                display.classList.add('loading');\n                display.innerHTML = '<div class=\"content-text\">正在加载...</div>';\n                refreshBtn.disabled = true;\n                \n                // 根据当前选择的API构建URL\n                let apiUrl;\n                let responseType = 'text';\n                let typeName = '';\n                \n                if (currentApi === 'security') {\n                    apiUrl = 'https://api.lbbb.cc/api/baoan';\n                    typeName = '保安日记';\n                } else if (currentApi === 'dog') {\n                    apiUrl = 'https://api.lbbb.cc/api/dog';\n                    typeName = '舔狗日记';\n                }\n                \n                // 调用API\n                fetch(apiUrl)\n                  .then(response => {\n                      if (!response.ok) {\n                          throw new Error('网络响应不正常');\n                      }\n                      // 根据API类型决定如何处理响应\n                      if (responseType === 'json') {\n                          return response.json();\n                      } else {\n                          return response.text();\n                      }\n                  })\n                  .then(data => {\n                      // 根据API类型处理返回的数据\n                      let content = '';\n                      \n                      content = data;\n                      \n                      // 更新显示（textContent 防注入）\n                        display.innerHTML = '';\n                        const ct = document.createElement('div');\n                        ct.className = 'content-text';\n                        ct.textContent = content;\n                        const ci = document.createElement('div');\n                        ci.className = 'content-info';\n                        const ca = document.createElement('div');\n                        ca.className = 'content-author';\n                        ca.textContent = typeName;\n                        ci.appendChild(ca);\n                        display.appendChild(ct);\n                        display.appendChild(ci);\n                      \n                      // 显示内容（带有淡入动画）\n                      setTimeout(() => {\n                          display.classList.remove('loading');\n                          display.classList.add('show');\n                          \n                          // 延迟显示类型名称\n                          const authorEl = display.querySelector('.content-author');\n                          if (authorEl) {\n                              setTimeout(() => {\n                                  authorEl.classList.add('show');\n                              }, 200);\n                          }\n                      }, 50);\n                  })\n                  .catch(error => {\n                      console.error('获取内容出错:', error);\n                      display.innerHTML = '<div class=\"content-text\">获取失败，请重试</div>';\n                      setTimeout(() => {\n                          display.classList.remove('loading');\n                          display.classList.add('show');\n                      }, 50);\n                      errorMessage.textContent = '错误: ' + error.message;\n                  })\n                  .finally(() => {\n                      refreshBtn.disabled = false;\n                  });\n            }\n            \n            // 初始加载内容\n            fetchRainbow();\n            \n            // 按钮点击事件\n            refreshBtn.addEventListener('click', fetchRainbow);\n        })();\n    "}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}, {"code": "\ndocument.querySelectorAll('.selector-wrapper select').forEach(function(sel){\n var wrap=document.createElement('div');wrap.className='xjdh-caps';\n Array.prototype.forEach.call(sel.options,function(opt){\n  var b=document.createElement('button');b.type='button';b.textContent=opt.textContent;b.dataset.value=opt.value;\n  if(opt.value===sel.value)b.classList.add('on');\n  b.onclick=function(){if(sel.value===opt.value)return;sel.value=opt.value;\n   wrap.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);});\n   sel.dispatchEvent(new Event('change',{bubbles:true}));};\n  wrap.appendChild(b);\n });\n sel.parentElement.appendChild(wrap);\n});\n"}]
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
            font-family: 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
        }.tool-page{
            display: flex;
            flex-direction: column;
            align-items: center;
            min-height: 100vh;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            padding: 8px 20px 20px;
            color: #333;
        }.tool-page :deep(.header){
            text-align: center;
            margin-bottom: 12px;
            width: 100%;
            max-width: 600px;
        }.tool-page :deep(.header h1){
            font-size: 1.8rem;
            color: #2c3e50;
            margin-bottom: 8px;
            font-weight: 600;
        }.tool-page :deep(.header p){
            font-size: 0.85rem;
            color: #7f8c8d;
        }.tool-page :deep(.tab-container){
            display: flex;
            justify-content: center;
            margin-bottom: 25px;
            width: 100%;
            max-width: 600px;
            background: rgba(255, 255, 255, 0.7);
            border-radius: 12px;
            padding: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }.tool-page :deep(.tab-button){
            padding: 10px 20px;
            background: transparent;
            border: none;
            border-radius: 8px;
            font-size: 0.9rem;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.3s ease;
            color: #7f8c8d;
            flex: 1;
        }.tool-page :deep(.tab-button.active){
            background: white;
            color: #3498db;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }.tool-page :deep(.content-area){
            width: 100%;
            max-width: 600px;
        }.tool-page :deep(/* 应用容器通用样式 */
        .app-container){
            width: 100%;
            background: white;
            border-radius: 16px;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            transition: transform 0.3s ease;
        }.tool-page :deep(.app-container:hover){
            transform: translateY(-3px);
        }.tool-page :deep(.app-header){
            padding: 20px 25px 15px;
            border-bottom: 1px solid rgba(0, 0, 0, 0.05);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }.tool-page :deep(.app-title){
            font-size: 1.2rem;
            font-weight: 600;
            color: #2c3e50;
        }.tool-page :deep(.selector-wrapper){
            position: relative;
            min-width: 130px;
        }.tool-page :deep(.app-select){
            width: 100%;
            padding: 8px 12px;
            border-radius: 8px;
            border: 1px solid #e1e8ed;
            background: white;
            color: #2c3e50;
            font-size: 0.8rem;
            cursor: pointer;
            appearance: none;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
            transition: all 0.3s ease;
        }.tool-page :deep(.app-select:focus){
            outline: none;
            border-color: #3498db;
            box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.1);
        }.tool-page :deep(.selector-wrapper::after){
            content: "\f078";
            font-family: "Font Awesome 6 Free";
            font-weight: 900;
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: #7f8c8d;
            font-size: 0.7rem;
            pointer-events: none;
        }.tool-page :deep(.app-content){
            padding: 40px 30px;
            text-align: center;
            min-height: 200px;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }.tool-page :deep(/* 统一内容显示样式 */
        .content-display){
            margin-bottom: 30px;
            padding: 25px 20px;
            border-radius: 12px;
            background: #f8f9fa;
            min-height: 150px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-size: 1.1rem;
            text-align: center;
            position: relative;
            overflow: hidden;
            border: 1px solid #e2e8f0;
            color: #4a5568;
            line-height: 1.6;
            opacity: 0;
            transform: translateY(15px);
        }.tool-page :deep(.content-display.show){
            opacity: 1;
            transform: translateY(0);
            transition: opacity 0.5s ease, transform 0.5s ease;
        }.tool-page :deep(.content-display.loading::before){
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 3px;
            background: linear-gradient(90deg, #3498db, #6c63ff);
            transform: scaleX(0);
            transform-origin: left;
            animation: loading 1.5s infinite;
        }
        
        @keyframes loading {
            0% { transform: scaleX(0); transform-origin: left; }
            50% { transform: scaleX(1); transform-origin: left; }
            51% { transform: scaleX(1); transform-origin: right; }
            100% { transform: scaleX(0); transform-origin: right; }
        }.tool-page :deep(.content-text){
            font-style: italic;
            font-size: 1.3rem;
            line-height: 1.5;
            position: relative;
            padding: 0 15px;
            color: #2c3e50;
            margin-bottom: 15px;
        }.tool-page :deep(.content-text::before),.tool-page :deep(.content-text::after){
            content: '"';
            font-size: 2rem;
            color: #3498db;
            opacity: 0.3;
            position: absolute;
        }.tool-page :deep(.content-text::before){
            top: -10px;
            left: 0;
        }.tool-page :deep(.content-text::after){
            bottom: -20px;
            right: 0;
        }.tool-page :deep(.content-info){
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
            width: 100%;
        }.tool-page :deep(.content-author){
            font-size: 0.85rem;
            color: #7f8c8d;
            font-style: italic;
            opacity: 0;
        }.tool-page :deep(.content-author.show){
            opacity: 1;
            transition: opacity 0.5s ease 0.2s;
        }.tool-page :deep(.content-author::before){
            content: "— ";
        }.tool-page :deep(.content-translation){
            font-size: 0.9rem;
            color: #7f8c8d;
            font-style: normal;
            opacity: 0;
        }.tool-page :deep(.content-translation.show){
            opacity: 1;
            transition: opacity 0.5s ease 0.4s;
        }.tool-page :deep(.content-note){
            font-size: 0.9rem;
            color: #7f8c8d;
            font-style: italic;
            opacity: 0;
        }.tool-page :deep(.content-note.show){
            opacity: 1;
            transition: opacity 0.5s ease 0.4s;
        }.tool-page :deep(.content-date){
            font-size: 0.8rem;
            color: #95a5a6;
            margin-top: 5px;
            opacity: 0;
        }.tool-page :deep(.content-date.show){
            opacity: 1;
            transition: opacity 0.5s ease 0.6s;
        }.tool-page :deep(.app-actions){
            display: flex;
            justify-content: center;
        }.tool-page :deep(.app-btn){
            display: flex;
            align-items: center;
            gap: 6px;
            background: #3498db;
            color: white;
            border: none;
            padding: 10px 20px;
            font-size: 0.85rem;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 3px 8px rgba(52, 152, 219, 0.2);
        }.tool-page :deep(.app-btn:hover){
            background: #2980b9;
            transform: translateY(-2px);
            box-shadow: 0 5px 12px rgba(52, 152, 219, 0.3);
        }.tool-page :deep(.app-btn:active){
            transform: translateY(0);
        }.tool-page :deep(.loading){
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top-color: white;
            animation: spin 1s ease-in-out infinite;
        }
        
        @keyframes spin {
            to { transform: rotate(360deg); }
        }.tool-page :deep(.error-message){
            color: #f44336;
            font-size: 0.9rem;
            margin-top: 10px;
        }.tool-page :deep(/* 隐藏类 */
        .hidden){
            display: none;
        }.tool-page :deep(/* 响应式设计 */
        @media (max-width: 768px)){
            .app-content {
                padding: 30px 20px;
            }
            
            .content-text {
                font-size: 1.1rem;
                padding: 0 20px;
            }
            
            .app-header {
                padding: 15px 20px 10px;
                flex-direction: column;
                gap: 12px;
            }
            
            .selector-wrapper {
                width: 100%;
            }
        }
        
        @media (max-width: 480px) {.tool-page{
                padding: 15px;
            }.tool-page :deep(.app-content){
                padding: 25px 15px;
            }.tool-page :deep(.content-text){
                font-size: 1rem;
                padding: 0 15px;
            }.tool-page :deep(.content-text::before),.tool-page :deep(.content-text::after){
                font-size: 1.5rem;
            }.tool-page :deep(.selector-wrapper){
                width: 100%;
            }.tool-page :deep(.app-btn){
                padding: 8px 16px;
                font-size: 0.8rem;
            }
        }.tool-page :deep(/* 应用显示控制 */
        #random-quote-app){
            display: block;
        }.tool-page :deep(#famous-quote-app),.tool-page :deep(#copywriting-app),.tool-page :deep(#soup-app),.tool-page :deep(#rainbow-app){
            display: none;
        }.tool-page :deep(/* xjdh-local-css: Tailwind/FontAwesome 外链已本地化 */
.fa),.tool-page :deep(.fas),.tool-page :deep(.far),.tool-page :deep(.fab),.tool-page :deep(.fa-solid),.tool-page :deep(.fa-regular),.tool-page :deep(.fa-brands){display:inline-block;font-style:normal;font-variant:normal;line-height:1;text-rendering:auto;-webkit-font-smoothing:antialiased}.tool-page :deep(.fa-spin){animation:tw-spin 1s linear infinite}
@keyframes tw-spin{to{transform:rotate(360deg)}}
@keyframes tw-pulse{50%{opacity:.5}}
@keyframes tw-bounce{0%,100%{transform:translateY(-25%);animation-timing-function:cubic-bezier(.8,0,1,1)}50%{transform:none;animation-timing-function:cubic-bezier(0,0,.2,1)}}
@keyframes tw-ping{75%,100%{transform:scale(2);opacity:0}}@keyframes tw-fade{from{opacity:0}to{opacity:1}}@keyframes tw-slide-up{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.tool-page :deep(.fa-sync-alt::before){content:"↻"}.tool-page :deep(/* 第五批三端适配+体验统一（独立段可回滚） */
.tool-page){overflow-x:clip}.tool-page{min-height:100vh;min-height:100dvh;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px)}.tool-page :deep(button),.tool-page :deep(a),.tool-page :deep([role="button"]),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){touch-action:manipulation}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:40px}.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-size:max(16px,1em)}.tool-page :deep(img),.tool-page :deep(video),.tool-page :deep(canvas){max-width:100%}
@media (max-width:640px){.tool-page{font-size:14px}.tool-page :deep(h1){font-size:clamp(18px,5.5vw,22px)!important;line-height:1.3}.tool-page :deep(h2){font-size:clamp(16px,4.8vw,19px)!important}.tool-page :deep(button),.tool-page :deep([role="button"]){min-height:44px}.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:100%!important;padding-left:12px!important;padding-right:12px!important}
}
@media (min-width:641px) and (max-width:1024px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(920px,96vw)!important;margin-left:auto!important;margin-right:auto!important}
}
@media (min-width:1025px){.tool-page :deep(.container),.tool-page :deep(.wrap),.tool-page :deep(.wrapper),.tool-page :deep(main){max-width:min(1080px,94vw)!important;margin-left:auto!important;margin-right:auto!important}.tool-page :deep(button:hover){filter:brightness(1.04)}
}
@media (prefers-reduced-motion:reduce){.tool-page :deep(*){transition:none!important;animation-duration:.01ms!important}}.tool-page{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif!important;font-size:13px;line-height:1.5}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font-family:inherit}
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page :deep(.xjdh-title-mid h1){font-size:19px!important;line-height:1.3}.tool-page{padding:8px 12px 16px!important}.tool-page :deep(.header){margin-bottom:6px!important}.tool-page :deep(.header p){font-size:11.5px!important;color:#94a3b8!important}.tool-page :deep(.tab-container){margin-bottom:12px!important;padding:5px!important;border-radius:999px!important;gap:4px}.tool-page :deep(.tab-button){padding:7px 2px!important;border-radius:999px!important;font-size:12.5px!important;min-height:34px;white-space:nowrap}.tool-page :deep(.tab-button.active){background:#4263eb!important;color:#fff!important}.tool-page :deep(.app-container){border-radius:14px!important}.tool-page :deep(.app-header){padding:12px 14px 10px!important}.tool-page :deep(.app-title){font-size:15px!important}.tool-page :deep(.app-select){border-radius:999px!important;padding:7px 12px!important}.tool-page :deep(button){border-radius:999px!important}
@media(min-width:768px){.tool-page :deep(.header),.tool-page :deep(.tab-container),.tool-page :deep(.content-area){max-width:820px!important}}
@media(min-width:1025px){.tool-page :deep(.header),.tool-page :deep(.tab-container),.tool-page :deep(.content-area){max-width:980px!important}}
html.dark .tool-page{background:#111827!important;color:#e5e7eb!important}html.dark .tool-page :deep(.header h1),html.dark .tool-page :deep(.app-title){color:#e5e7eb!important}html.dark .tool-page :deep(.tab-container){background:#1f2937!important}html.dark .tool-page :deep(.tab-button){color:#9ca3af!important}html.dark .tool-page :deep(.app-container){background:#1f2937!important}html.dark .tool-page :deep(.app-select){background:#111827!important;color:#e5e7eb!important;border-color:#374151!important}html.dark .tool-page :deep(.content-text){color:#e5e7eb!important}
.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(.app-header){flex-direction:column!important;align-items:stretch!important;gap:8px}.tool-page :deep(.app-title){text-align:center}.tool-page :deep(.selector-wrapper){min-width:0!important}.tool-page :deep(.selector-wrapper::after){display:none!important}.tool-page :deep(.selector-wrapper select){display:none!important}.tool-page :deep(.xjdh-caps){display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.tool-page :deep(.xjdh-caps button){min-height:32px;padding:5px 12px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;color:#475569;font-size:12.5px;cursor:pointer}.tool-page :deep(.xjdh-caps button.on){background:#4263eb;border-color:#4263eb;color:#fff;font-weight:600}
html.dark .tool-page :deep(.xjdh-caps button){background:#111827;color:#d1d5db;border-color:#374151}html.dark .tool-page :deep(.xjdh-caps button.on){background:#4263eb;color:#fff}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(.header){margin-bottom:4px!important}

html.dark .tool-page :deep(.content-display){background:#242528}
html.dark .tool-page :deep(.content-text){color:#e5e7eb}
html.dark .tool-page :deep(.tab-button.active){color:#fff!important}

</style>
