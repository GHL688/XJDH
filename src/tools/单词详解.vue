<script setup lang="ts">
// 单词详解：由旧站 pages/tools/单词详解.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "单词详解 - 星聚导航", meta: [{ name: 'description', content: "单词详解：英语单词释义、音标、例句在线查询，辅助背单词。" }, { property: 'og:title', content: "单词详解 - 星聚导航" }, { property: 'og:description', content: "单词详解：英语单词释义、音标、例句在线查询，辅助背单词。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/单词详解" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/单词详解" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"单词详解\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/单词详解\", \"description\": \"单词详解：英语单词释义、音标、例句在线查询，辅助背单词。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 2px;padding:4px 12px 0;display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n  <div class=\"max-w-3xl mx-auto\">\n    <!-- 页面标题 -->\n    <header class=\"text-center mb-8\">\n      <h1 class=\"text-3xl font-bold text-gray-800 mb-2\">英语工具合集</h1>\n      <p class=\"text-gray-500\">查单词 · 学例句 · 练发音</p>\n    </header>\n    <!-- 功能切换Tab栏 - 核心修改：添加滚动、隐藏滚动条、取消自动换行 -->\n    <section class=\"bg-white rounded-lg shadow-sm p-1 mb-6 flex overflow-x-auto scrollbar-hide flex-nowrap\">\n      <button id=\"wordTab\" class=\"flex-1 py-2 px-4 rounded-lg font-medium transition-all bg-primary text-white min-w-[120px]\">单词详解</button>\n      <button id=\"abbrTab\" class=\"flex-1 py-2 px-4 rounded-lg font-medium transition-all text-gray-600 hover:bg-gray-100 min-w-[120px]\">英文缩写</button>\n      <!-- 可继续添加更多按钮，会自动横向滚动 -->\n    </section>\n    <!-- 1. 单词详解功能容器 -->\n    <div id=\"wordFunctionContainer\">\n      <!-- 搜索区域 -->\n      <section class=\"bg-white rounded-lg shadow-sm p-4 mb-6\">\n        <div class=\"flex flex-col sm:flex-row gap-3\">\n          <input \n            type=\"text\" \n            id=\"wordInput\" \n            placeholder=\"请输入要查询的英语单词\"\n            class=\"flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent\"\n          >\n          <button \n            id=\"searchBtn\" \n            class=\"px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:bg-gray-400 disabled:cursor-not-allowed\"\n          >\n            查询单词\n          </button>\n        </div>\n      </section>\n      <!-- 加载状态 -->\n      <div id=\"loading\" class=\"hidden text-center py-12\">\n        <div class=\"inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent\"></div>\n        <p class=\"mt-2 text-gray-500\">正在查询单词信息...</p>\n      </div>\n      <!-- 错误提示 -->\n      <div id=\"errorTip\" class=\"hidden bg-red-50 border border-red-200 rounded-lg p-4 mb-6\">\n        <p id=\"errorText\" class=\"text-red-600\"></p>\n      </div>\n      <!-- 单词详情结果容器 -->\n      <div id=\"resultContainer\" class=\"hidden space-y-6\">\n        <!-- 核心单词与音标发音 -->\n        <section class=\"bg-white rounded-lg shadow-sm p-6\">\n          <div class=\"flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4\">\n            <h2 id=\"wordTitle\" class=\"text-4xl font-bold text-gray-800\"></h2>\n            <div class=\"flex flex-wrap gap-4\">\n              <!-- 英式发音 -->\n              <div class=\"flex items-center gap-2\">\n                <span class=\"text-gray-600 font-medium\">英</span>\n                <span id=\"ukPhone\" class=\"text-gray-500 font-mono\"></span>\n                <button id=\"ukAudioBtn\" class=\"text-primary hover:text-primary/80 transition\">\n                  <svg xmlns=\"http://www.w3.org/2000/svg\" class=\"h-5 w-5\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">\n                    <path stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M11 5l-7 7 7 7\" />\n                  </svg>\n                </button>\n              </div>\n              <!-- 美式发音 -->\n              <div class=\"flex items-center gap-2\">\n                <span class=\"text-gray-600 font-medium\">美</span>\n                <span id=\"usPhone\" class=\"text-gray-500 font-mono\"></span>\n                <button id=\"usAudioBtn\" class=\"text-primary hover:text-primary/80 transition\">\n                  <svg xmlns=\"http://www.w3.org/2000/svg\" class=\"h-5 w-5\" fill=\"none\" viewBox=\"0 0 24 24\" stroke=\"currentColor\">\n                    <path stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M11 5l-7 7 7 7\" />\n                  </svg>\n                </button>\n              </div>\n            </div>\n          </div>\n          <!-- 中文释义 -->\n          <div class=\"border-t border-gray-100 pt-4\">\n            <h3 class=\"text-lg font-semibold text-gray-800 mb-3\">中文释义</h3>\n            <ul id=\"transList\" class=\"space-y-2 text-gray-700\"></ul>\n          </div>\n        </section>\n        <!-- 英文拓展模块（Free Dictionary + Datamuse） -->\n        <section id=\"extraSection\" class=\"bg-white rounded-lg shadow-sm p-6 hidden\">\n          <h3 class=\"text-lg font-semibold text-gray-800 mb-3\">英文拓展</h3>\n          <div id=\"extraBody\"></div>\n        </section>\n        <!-- 常用短语模块 -->\n        <section id=\"phrasesSection\" class=\"bg-white rounded-lg shadow-sm p-6 hidden\">\n          <h3 class=\"text-lg font-semibold text-gray-800 mb-3\">常用短语</h3>\n          <ul id=\"phrasesList\" class=\"space-y-3\"></ul>\n        </section>\n        <!-- 双语例句模块 -->\n        <section id=\"sentencesSection\" class=\"bg-white rounded-lg shadow-sm p-6 hidden\">\n          <h3 class=\"text-lg font-semibold text-gray-800 mb-3\">双语例句</h3>\n          <ul id=\"sentencesList\" class=\"space-y-4\"></ul>\n        </section>\n        <!-- 同义词模块 -->\n        <section id=\"synonymsSection\" class=\"bg-white rounded-lg shadow-sm p-6 hidden\">\n          <h3 class=\"text-lg font-semibold text-gray-800 mb-3\">同义词</h3>\n          <ul id=\"synonymsList\" class=\"space-y-3\"></ul>\n        </section>\n        <!-- 相关词汇模块 -->\n        <section id=\"relWordsSection\" class=\"bg-white rounded-lg shadow-sm p-6 hidden\">\n          <h3 class=\"text-lg font-semibold text-gray-800 mb-3\">相关词汇</h3>\n          <ul id=\"relWordsList\" class=\"space-y-2\"></ul>\n        </section>\n      </div>\n    </div>\n    <!-- 2. 英文缩写查询功能容器 -->\n    <div id=\"abbrFunctionContainer\" class=\"hidden\">\n      <!-- 缩写搜索区域 -->\n      <section class=\"bg-white rounded-lg shadow-sm p-4 mb-6\">\n        <div class=\"flex flex-col sm:flex-row gap-3\">\n          <input \n            type=\"text\" \n            id=\"abbrInput\" \n            placeholder=\"请输入要查询的英文缩写或中文关键词\"\n            class=\"flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent\"\n          >\n          <button \n            id=\"abbrSearchBtn\" \n            class=\"px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition disabled:bg-gray-400 disabled:cursor-not-allowed\"\n          >\n            查询缩写\n          </button>\n        </div>\n      </section>\n      <!-- 缩写加载状态 -->\n      <div id=\"abbrLoading\" class=\"hidden text-center py-12\">\n        <div class=\"inline-block animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent\"></div>\n        <p class=\"mt-2 text-gray-500\">正在查询缩写信息...</p>\n      </div>\n      <!-- 缩写错误提示 -->\n      <div id=\"abbrErrorTip\" class=\"hidden bg-red-50 border border-red-200 rounded-lg p-4 mb-6\">\n        <p id=\"abbrErrorText\" class=\"text-red-600\"></p>\n      </div>\n      <!-- 缩写结果容器 -->\n      <div id=\"abbrResultContainer\" class=\"hidden\">\n        <section class=\"bg-white rounded-lg shadow-sm p-6\">\n          <h3 class=\"text-lg font-semibold text-gray-800 mb-4\">查询结果</h3>\n          <ul id=\"abbrList\" class=\"space-y-4\"></ul>\n        </section>\n      </div>\n    </div>\n  </div>\n  \n<!-- xjdh-toast -->\n\n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\n    // ========== 全局通用变量 ==========\n    let currentAudio = null; // 全局音频对象，防止多个音频同时播放\n    // ========== 通用DOM元素获取 ==========\n    // Tab切换元素\n    const wordTab = document.getElementById('wordTab');\n    const abbrTab = document.getElementById('abbrTab');\n    // 功能容器元素\n    const wordFunctionContainer = document.getElementById('wordFunctionContainer');\n    const abbrFunctionContainer = document.getElementById('abbrFunctionContainer');\n    // ========== 1. 单词详解功能相关元素 ==========\n    const wordInput = document.getElementById('wordInput');\n    const searchBtn = document.getElementById('searchBtn');\n    const loading = document.getElementById('loading');\n    const errorTip = document.getElementById('errorTip');\n    const errorText = document.getElementById('errorText');\n    const resultContainer = document.getElementById('resultContainer');\n    // 核心信息元素\n    const wordTitle = document.getElementById('wordTitle');\n    const ukPhone = document.getElementById('ukPhone');\n    const usPhone = document.getElementById('usPhone');\n    const ukAudioBtn = document.getElementById('ukAudioBtn');\n    const usAudioBtn = document.getElementById('usAudioBtn');\n    const transList = document.getElementById('transList');\n    // 各模块元素\n    const phrasesSection = document.getElementById('phrasesSection');\n    const phrasesList = document.getElementById('phrasesList');\n    const sentencesSection = document.getElementById('sentencesSection');\n    const sentencesList = document.getElementById('sentencesList');\n    const synonymsSection = document.getElementById('synonymsSection');\n    const synonymsList = document.getElementById('synonymsList');\n    const relWordsSection = document.getElementById('relWordsSection');\n    const relWordsList = document.getElementById('relWordsList');\n    // ========== 2. 英文缩写查询功能相关元素 ==========\n    const abbrInput = document.getElementById('abbrInput');\n    const abbrSearchBtn = document.getElementById('abbrSearchBtn');\n    const abbrLoading = document.getElementById('abbrLoading');\n    const abbrErrorTip = document.getElementById('abbrErrorTip');\n    const abbrErrorText = document.getElementById('abbrErrorText');\n    const abbrResultContainer = document.getElementById('abbrResultContainer');\n    const abbrList = document.getElementById('abbrList');\n    // ========== 3. 每日英语功能相关元素 ==========\n    const dailyErrorEl = document.getElementById('daily-error');\n    const dailyErrorTextEl = document.getElementById('daily-error-text');\n    const dailyWordCardEl = document.getElementById('daily-word-card');\n    const dailyWordTextEl = document.getElementById('daily-word-text');\n    const dailyUkPhoneticEl = document.getElementById('daily-uk-phonetic');\n    const dailyUsPhoneticEl = document.getElementById('daily-us-phonetic');\n    const dailyUkAudioBtn = document.getElementById('daily-uk-audio-btn');\n    const dailyUsAudioBtn = document.getElementById('daily-us-audio-btn');\n    const dailyTransListEl = document.getElementById('daily-trans-list');\n    const dailyPhrasesSectionEl = document.getElementById('daily-phrases-section');\n    const dailyPhrasesListEl = document.getElementById('daily-phrases-list');\n    const dailySentencesSectionEl = document.getElementById('daily-sentences-section');\n    const dailySentencesListEl = document.getElementById('daily-sentences-list');\n    const dailyRelwordsSectionEl = document.getElementById('daily-relwords-section');\n    const dailyRelwordsContainerEl = document.getElementById('daily-relwords-container');\n    const dailySynonymsSectionEl = document.getElementById('daily-synonyms-section');\n    const dailySynonymsContainerEl = document.getElementById('daily-synonyms-container');\n    const dailyRefreshBtn = document.getElementById('daily-refresh-btn');\n    const dailyRetryBtn = document.getElementById('daily-retry-btn');\n    // ========== 4. 大小写转换功能相关元素 ==========\n    const caseTypeSelect = document.getElementById('caseTypeSelect');\n    const caseConvertBtn = document.getElementById('caseConvertBtn');\n    const caseLoading = document.getElementById('caseLoading');\n    const caseErrorText = document.getElementById('caseErrorText');\n    const caseResultText = document.getElementById('caseResultText');\n    // 大小写转换接口固定参数\n\n    // ========== 全局通用函数 ==========\n    // 统一音频播放函数（全功能复用）\n    function playAudio(audioUrl) {\n      if (!audioUrl) {\n        __xjdhToast('暂无该发音资源');\n        return;\n      }\n      // 停止之前正在播放的音频\n      if (currentAudio) {\n        currentAudio.pause();\n        currentAudio = null;\n      }\n      // 创建新音频对象并播放\n      const urls = Array.isArray(audioUrl) ? audioUrl.filter(Boolean) : [audioUrl];\n      const tryPlay = (i) => {\n        if (i >= urls.length) { __xjdhToast('发音资源加载失败，无法播放'); return; }\n        currentAudio = new Audio(urls[i]);\n        currentAudio.addEventListener('error', () => tryPlay(i + 1), { once: true });\n        currentAudio.play().catch(() => tryPlay(i + 1));\n      };\n      tryPlay(0);\n    }\n    // ========== Tab切换核心逻辑 ==========\n    // 切换到单词详解功能\n    function switchToWordFunction() {\n      // 切换Tab样式\n      wordTab.classList.add('bg-primary', 'text-white');\n      wordTab.classList.remove('text-gray-600', 'hover:bg-gray-100');\n      abbrTab.classList.remove('bg-primary', 'text-white');\n      abbrTab.classList.add('text-gray-600', 'hover:bg-gray-100');\n      // 切换容器显示\n      wordFunctionContainer.classList.remove('hidden');\n      abbrFunctionContainer.classList.add('hidden');\n      // 清空其他功能的内容\n      abbrInput.value = '';\n      abbrResultContainer.classList.add('hidden');\n      abbrErrorTip.classList.add('hidden');\n    }\n    // 切换到缩写查询功能\n    function switchToAbbrFunction() {\n      // 切换Tab样式\n      abbrTab.classList.add('bg-primary', 'text-white');\n      abbrTab.classList.remove('text-gray-600', 'hover:bg-gray-100');\n      wordTab.classList.remove('bg-primary', 'text-white');\n      wordTab.classList.add('text-gray-600', 'hover:bg-gray-100');\n      // 切换容器显示\n      abbrFunctionContainer.classList.remove('hidden');\n      wordFunctionContainer.classList.add('hidden');\n      // 清空其他功能的内容\n      wordInput.value = '';\n      resultContainer.classList.add('hidden');\n      errorTip.classList.add('hidden');\n    }\n\n\n    // 绑定Tab点击事件\n    wordTab.addEventListener('click', switchToWordFunction);\n    abbrTab.addEventListener('click', switchToAbbrFunction);\n\n    // ========== 1. 单词详解功能完整逻辑 ==========\n    // 显示错误提示\n    function showError(message) {\n      errorText.textContent = message;\n      errorTip.classList.remove('hidden');\n      loading.classList.add('hidden');\n      resultContainer.classList.add('hidden');\n    }\n    // 隐藏错误提示\n    function hideError() {\n      errorTip.classList.add('hidden');\n      errorText.textContent = '';\n    }\n    // 渲染单词详情数据\n    function renderWordDetail(data) {\n      // 渲染核心单词与音标\n      wordTitle.textContent = data.word || '';\n      ukPhone.textContent = data.ukphone || '';\n      usPhone.textContent = data.usphone || '';\n      // 绑定发音按钮事件\n      ukAudioBtn.onclick = data.ukspeech ? () => playAudio(data.ukspeech) : null;\n      usAudioBtn.onclick = data.usspeech ? () => playAudio(data.usspeech) : null;\n      // 渲染中文释义\n      transList.innerHTML = '';\n      if (data.translations && data.translations.length > 0) {\n        data.translations.forEach(item => {\n          const li = document.createElement('li');\n          li.className = 'flex items-start gap-2';\n          li.innerHTML = `<span class=\"text-primary font-medium min-w-[24px]\">${item.pos}</span><span>${item.tran_cn}</span>`;\n          transList.appendChild(li);\n        });\n      }\n      // 渲染常用短语\n      if (data.phrases && data.phrases.length > 0) {\n        phrasesSection.classList.remove('hidden');\n        phrasesList.innerHTML = '';\n        data.phrases.forEach(item => {\n          const li = document.createElement('li');\n          li.className = 'flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3';\n          li.innerHTML = `<span class=\"font-medium text-gray-800\">${item.p_content}</span><span class=\"text-gray-600\">${item.p_cn}</span>`;\n          phrasesList.appendChild(li);\n        });\n      } else {\n        phrasesSection.classList.add('hidden');\n      }\n      // 渲染双语例句\n      if (data.sentences && data.sentences.length > 0) {\n        sentencesSection.classList.remove('hidden');\n        sentencesList.innerHTML = '';\n        data.sentences.forEach(item => {\n          const li = document.createElement('li');\n          li.className = 'space-y-1';\n          li.innerHTML = `<p class=\"text-gray-800\">${item.s_content}</p><p class=\"text-gray-600\">${item.s_cn}</p>`;\n          sentencesList.appendChild(li);\n        });\n      } else {\n        sentencesSection.classList.add('hidden');\n      }\n      // 渲染同义词\n      if (data.synonyms && data.synonyms.length > 0) {\n        synonymsSection.classList.remove('hidden');\n        synonymsList.innerHTML = '';\n        data.synonyms.forEach(item => {\n          const li = document.createElement('li');\n          const words = item.Hwds.map(h => h.word).join('、');\n          li.innerHTML = `\n            <div class=\"flex items-center gap-2 mb-1\">\n              <span class=\"text-primary font-medium min-w-[24px]\">${item.pos}</span>\n              <span class=\"text-gray-600\">${item.tran}</span>\n            </div>\n            <p class=\"text-gray-800 pl-6\">${words}</p>\n          `;\n          synonymsList.appendChild(li);\n        });\n      } else {\n        synonymsSection.classList.add('hidden');\n      }\n      // 渲染相关词汇\n      if (data.relWords && data.relWords.length > 0) {\n        relWordsSection.classList.remove('hidden');\n        relWordsList.innerHTML = '';\n        data.relWords.forEach(item => {\n          if (item.Hwds && item.Hwds.length > 0) {\n            item.Hwds.forEach(hwdItem => {\n              const li = document.createElement('li');\n              li.className = 'flex items-start gap-2';\n              li.innerHTML = `\n                <span class=\"text-primary font-medium min-w-[24px]\">${item.Pos}</span>\n                <span class=\"font-medium text-gray-800\">${hwdItem.hwd}</span>\n                <span class=\"text-gray-600\">${hwdItem.tran}</span>\n              `;\n              relWordsList.appendChild(li);\n            });\n          }\n        });\n      } else {\n        relWordsSection.classList.add('hidden');\n      }\n      // 显示结果容器\n      resultContainer.classList.remove('hidden');\n    }\n\n    // 英文拓展：Free Dictionary（释义/例句/发音）+ Datamuse（同义/反义），免 key，失败静默\n    let extraToken = 0;\n    async function fetchJsonQuiet(url) {\n      const c = new AbortController();\n      const t = setTimeout(() => c.abort(), 8000);\n      try {\n        const r = await fetch(url, { signal: c.signal });\n        if (!r.ok) return null;\n        return await r.json();\n      } catch (e) { return null; } finally { clearTimeout(t); }\n    }\n    function extraChip(word) {\n      const b = document.createElement('button');\n      b.type = 'button'; b.className = 'xjdh-chip'; b.textContent = word;\n      b.addEventListener('click', () => { wordInput.value = word; searchWord(); window.scrollTo({top:0,behavior:'smooth'}); });\n      return b;\n    }\n    async function loadWordExtra(word) {\n      const token = ++extraToken;\n      const section = document.getElementById('extraSection');\n      const body = document.getElementById('extraBody');\n      section.classList.add('hidden'); body.textContent = '';\n      const w = encodeURIComponent(word.toLowerCase());\n      const [dict, syn, ant] = await Promise.all([\n        fetchJsonQuiet(`https://api.dictionaryapi.dev/api/v2/entries/en/${w}`),\n        fetchJsonQuiet(`https://api.datamuse.com/words?rel_syn=${w}&max=10`),\n        fetchJsonQuiet(`https://api.datamuse.com/words?rel_ant=${w}&max=8`)\n      ]);\n      if (token !== extraToken) return;\n      const frag = document.createDocumentFragment();\n      let has = false;\n      if (Array.isArray(dict) && dict[0]) {\n        const entry = dict[0];\n        const audio = (entry.phonetics || []).map(x => x.audio).find(a => a && a.startsWith('https://'));\n        const phonetic = entry.phonetic || (entry.phonetics || []).map(x => x.text).find(Boolean);\n        if (audio || phonetic) {\n          const row = document.createElement('div');\n          if (phonetic) { const sp = document.createElement('span'); sp.textContent = phonetic + '  '; sp.style.color = '#64748b'; row.appendChild(sp); }\n          {\n            const btn = document.createElement('button');\n            btn.type = 'button'; btn.className = 'xjdh-audio-chip'; btn.textContent = '▶ 真人发音';\n            btn.addEventListener('click', () => playAudio([\n              `https://dict.youdao.com/dictvoice?audio=${w}&type=2`,\n              `https://dict.youdao.com/dictvoice?audio=${w}&type=1`,\n              audio\n            ]));\n            row.appendChild(btn);\n          }\n          frag.appendChild(row); has = true;\n        }\n        (entry.meanings || []).slice(0, 3).forEach(m => {\n          const pos = document.createElement('div'); pos.className = 'xjdh-extra-pos'; pos.textContent = m.partOfSpeech || '';\n          frag.appendChild(pos);\n          (m.definitions || []).slice(0, 2).forEach(d => {\n            const def = document.createElement('div'); def.className = 'xjdh-extra-def'; def.textContent = d.definition || '';\n            frag.appendChild(def);\n            if (d.example) { const ex = document.createElement('div'); ex.className = 'xjdh-extra-ex'; ex.textContent = '“' + d.example + '”'; frag.appendChild(ex); }\n          });\n          has = true;\n        });\n      }\n      [['同义词', syn], ['反义词', ant]].forEach(([label, list]) => {\n        const words = Array.isArray(list) ? [...new Set(list.map(x => x.word).filter(Boolean))].slice(0, 10) : [];\n        if (!words.length) return;\n        const lab = document.createElement('div'); lab.className = 'xjdh-extra-label'; lab.textContent = label;\n        frag.appendChild(lab);\n        words.forEach(x => frag.appendChild(extraChip(x)));\n        has = true;\n      });\n      if (!has) return;\n      body.appendChild(frag);\n      section.classList.remove('hidden');\n    }\n    // 核心查询单词函数\n    async function searchWord() {\n      const word = wordInput.value.trim();\n      if (!word) {\n        showError('请输入要查询的英语单词');\n        return;\n      }\n      hideError();\n      resultContainer.classList.add('hidden');\n      loading.classList.remove('hidden');\n      searchBtn.disabled = true;\n      searchBtn.textContent = '查询中...';\n      try {\n        const response = await fetch(`https://v2.xxapi.cn/api/englishwords?word=${encodeURIComponent(word)}`);\n        const resData = await response.json();\n        if (resData.code === 200 && resData.data) {\n          renderWordDetail(resData.data);\n          loadWordExtra(word);\n        } else {\n          const errorMsg = resData.msg || '查询失败，请检查单词拼写是否正确，或稍后重试';\n          showError(errorMsg);\n        }\n      } catch (err) {\n        console.error('请求异常:', err);\n        showError('网络请求失败，请检查网络连接后重试');\n      } finally {\n        loading.classList.add('hidden');\n        searchBtn.disabled = false;\n        searchBtn.textContent = '查询单词';\n      }\n    }\n    // 单词查询事件绑定\n    searchBtn.addEventListener('click', searchWord);\n    wordInput.addEventListener('keydown', (e) => {\n      if (e.key === 'Enter') {\n        searchWord();\n      }\n    });\n\n    // ========== 2. 英文缩写查询功能完整逻辑 ==========\n    // 显示缩写错误提示\n    function showAbbrError(message) {\n      abbrErrorText.textContent = message;\n      abbrErrorTip.classList.remove('hidden');\n      abbrLoading.classList.add('hidden');\n      abbrResultContainer.classList.add('hidden');\n    }\n    // 隐藏缩写错误提示\n    function hideAbbrError() {\n      abbrErrorTip.classList.add('hidden');\n      abbrErrorText.textContent = '';\n    }\n    // 渲染缩写结果\n    function renderAbbrResult(data) {\n      abbrList.innerHTML = '';\n      if (data && data.length > 0) {\n        data.forEach(item => {\n          const li = document.createElement('li');\n          li.className = 'border-b border-gray-100 pb-3 last:border-0 last:pb-0';\n          li.innerHTML = `\n            <p class=\"text-xl font-bold text-primary mb-1\">${item.abbr}</p>\n            <p class=\"text-gray-800 mb-1\">${item.full}</p>\n            <p class=\"text-gray-600\">${item.prc}</p>\n          `;\n          abbrList.appendChild(li);\n        });\n        abbrResultContainer.classList.remove('hidden');\n      } else {\n        showAbbrError('未找到相关的英文缩写信息，请更换关键词重试');\n      }\n    }\n    // 核心缩写查询函数\n    async function searchAbbr() {\n      const keyword = abbrInput.value.trim();\n      if (!keyword) {\n        showAbbrError('请输入要查询的英文缩写或中文关键词');\n        return;\n      }\n      hideAbbrError();\n      abbrResultContainer.classList.add('hidden');\n      abbrLoading.classList.remove('hidden');\n      abbrSearchBtn.disabled = true;\n      abbrSearchBtn.textContent = '查询中...';\n      try {\n        const response = await fetch(`https://cn.apihz.cn/api/zici/abbr.php?id=10014221&key=4a7768de1cf2e0f41fc0a4005240c837&words=${encodeURIComponent(keyword)}&page=1`);\n        const resData = await response.json();\n        if (resData.code === 200 && resData.data) {\n          renderAbbrResult(resData.data);\n        } else {\n          const errorMsg = resData.msg || '查询失败，请稍后重试';\n          showAbbrError(errorMsg);\n        }\n      } catch (err) {\n        console.error('缩写查询请求异常:', err);\n        showAbbrError('网络请求失败，请检查网络连接后重试');\n      } finally {\n        abbrLoading.classList.add('hidden');\n        abbrSearchBtn.disabled = false;\n        abbrSearchBtn.textContent = '查询缩写';\n      }\n    }\n    // 缩写查询事件绑定\n    abbrSearchBtn.addEventListener('click', searchAbbr);\n    abbrInput.addEventListener('keydown', (e) => {\n      if (e.key === 'Enter') {\n        searchAbbr();\n      }\n    });\n\n  "}, {"code": "\nwindow.__xjdhToast=function(msg){var t=document.getElementById(\"__xjdh_toast\");if(!t){t=document.createElement(\"div\");t.id=\"__xjdh_toast\";t.style.cssText=\"position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translate(-50%,16px);max-width:min(88vw,420px);padding:10px 18px;border-radius:999px;background:rgba(30,30,34,.88);color:#fff;font-size:14px;line-height:1.5;text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.25);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:99999\";document.body.appendChild(t);}t.textContent=msg;t.style.opacity=\"1\";t.style.transform=\"translate(-50%,0)\";clearTimeout(t.__h);t.__h=setTimeout(function(){t.style.opacity=\"0\";t.style.transform=\"translate(-50%,16px)\";},2600);};\n"}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}]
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
.tool-page :deep(/* 全局样式重置与基础配置 */
    *){
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }.tool-page{
      --primary-color: #165DFF;
      --secondary-color: #64748b;
      --bg-color: #f1f5f9;
      --card-bg: #ffffff;
      --text-main: #0f172a;
      --text-secondary: #475569;
      --border-color: #e2e8f0;
      --success-color: #16a34a;
      --error-color: #dc2626;
      --radius: 12px;
      --shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    }.tool-page :deep(/* 新增：跨浏览器隐藏滚动条 - 核心样式 */
    .scrollbar-hide){
      -ms-overflow-style: none;
      scrollbar-width: none;
    }.tool-page :deep(.scrollbar-hide::-webkit-scrollbar){
      display: none;
    }.tool-page :deep(/* 每日英语专属容器样式 */
    .daily-container){
      max-width: 768px;
      margin: 0 auto;
    }.tool-page :deep(/* 单词卡片核心样式 */
    .daily-word-card){
      background: var(--card-bg);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      padding: 32px 24px;
      margin-bottom: 20px;
    }.tool-page :deep(/* 单词头部区域 */
    .daily-word-header){
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
      gap: 16px;
    }.tool-page :deep(.daily-word-title){
      font-size: 42px;
      font-weight: 800;
      color: var(--text-main);
      line-height: 1.2;
      word-break: break-all;
    }.tool-page :deep(.daily-refresh-btn){
      flex-shrink: 0;
      background: var(--primary-color);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }.tool-page :deep(.daily-refresh-btn:hover){
      background: #1d4ed8;
    }.tool-page :deep(.daily-refresh-btn:disabled){
      opacity: 0.6;
      cursor: not-allowed;
    }.tool-page :deep(/* 音标与发音区域 */
    .daily-phonetic-group){
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      margin-bottom: 24px;
    }.tool-page :deep(.daily-phonetic-item){
      display: flex;
      align-items: center;
      gap: 8px;
    }.tool-page :deep(.daily-phonetic-label){
      font-size: 14px;
      color: var(--text-secondary);
      font-weight: 500;
    }.tool-page :deep(.daily-phonetic-text){
      font-size: 18px;
      color: var(--text-secondary);
      font-family: 'Times New Roman', serif;
    }.tool-page :deep(.daily-audio-btn){
      background: transparent;
      border: 1px solid var(--primary-color);
      color: var(--primary-color);
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
      flex-shrink: 0;
    }.tool-page :deep(.daily-audio-btn:hover){
      background: var(--primary-color);
      color: white;
    }.tool-page :deep(.daily-audio-btn:disabled){
      opacity: 0.5;
      cursor: not-allowed;
    }.tool-page :deep(/* 模块通用样式 */
    .daily-section){
      margin-bottom: 24px;
    }.tool-page :deep(.daily-section:last-child){
      margin-bottom: 0;
    }.tool-page :deep(.daily-section-title){
      font-size: 16px;
      font-weight: 600;
      color: var(--text-main);
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }.tool-page :deep(.daily-section-title::before){
      content: '';
      width: 4px;
      height: 16px;
      background: var(--primary-color);
      border-radius: 2px;
    }.tool-page :deep(/* 翻译区域 */
    .daily-trans-list){
      list-style: none;
    }.tool-page :deep(.daily-trans-item){
      font-size: 17px;
      color: var(--text-main);
      margin-bottom: 6px;
    }.tool-page :deep(.daily-trans-item:last-child){
      margin-bottom: 0;
    }.tool-page :deep(.daily-trans-pos){
      font-weight: 600;
      color: var(--primary-color);
      margin-right: 8px;
    }.tool-page :deep(/* 短语、例句区域 */
    .daily-phrases-list),.tool-page :deep(.daily-sentences-list){
      list-style: none;
    }.tool-page :deep(.daily-phrase-item),.tool-page :deep(.daily-sentence-item){
      padding: 12px;
      background: var(--bg-color);
      border-radius: 8px;
      margin-bottom: 10px;
    }.tool-page :deep(.daily-phrase-item:last-child),.tool-page :deep(.daily-sentence-item:last-child){
      margin-bottom: 0;
    }.tool-page :deep(.daily-phrase-en),.tool-page :deep(.daily-sentence-en){
      font-size: 16px;
      color: var(--text-main);
      margin-bottom: 6px;
      font-weight: 500;
    }.tool-page :deep(.daily-phrase-cn),.tool-page :deep(.daily-sentence-cn){
      font-size: 15px;
      color: var(--text-secondary);
    }.tool-page :deep(/* 同根词、同义词区域 */
    .daily-rel-group),.tool-page :deep(.daily-syno-group){
      margin-bottom: 16px;
    }.tool-page :deep(.daily-rel-group:last-child),.tool-page :deep(.daily-syno-group:last-child){
      margin-bottom: 0;
    }.tool-page :deep(.daily-group-pos){
      font-size: 14px;
      font-weight: 600;
      color: var(--primary-color);
      margin-bottom: 8px;
      display: inline-block;
    }.tool-page :deep(.daily-words-grid){
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 8px 12px;
    }.tool-page :deep(.daily-word-item){
      font-size: 15px;
    }.tool-page :deep(.daily-word-item-hwd){
      font-weight: 500;
      color: var(--text-main);
    }.tool-page :deep(.daily-word-item-tran){
      color: var(--text-secondary);
      margin-left: 4px;
    }.tool-page :deep(/* 加载与错误状态 */
    .daily-loading-state),.tool-page :deep(.daily-error-state){
      text-align: center;
      padding: 60px 20px;
    }.tool-page :deep(.daily-loading-state p),.tool-page :deep(.daily-error-state p){
      font-size: 16px;
      color: var(--text-secondary);
      margin-top: 12px;
    }.tool-page :deep(.daily-loading-spinner){
      width: 40px;
      height: 40px;
      border: 3px solid var(--border-color);
      border-top-color: var(--primary-color);
      border-radius: 50%;
      animation: dailySpin 0.8s linear infinite;
      margin: 0 auto;
    }
    @keyframes dailySpin {
      to { transform: rotate(360deg); }
    }.tool-page :deep(.daily-error-btn){
      margin-top: 20px;
      background: var(--primary-color);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
      font-size: 15px;
      cursor: pointer;
    }.tool-page :deep(/* 隐藏元素 */
    .daily-hidden){
      display: none !important;
    }.tool-page :deep(/* 移动端响应式适配 */
    @media (max-width: 640px)){
      .daily-word-card {
        padding: 24px 16px;
      }
      .daily-word-title {
        font-size: 36px;
      }
      .daily-phonetic-group {
        gap: 16px;
      }
      .daily-words-grid {
        grid-template-columns: 1fr;
      }
    }.tool-page :deep(/* xjdh-local-css: Tailwind/FontAwesome 外链已本地化 */
*),.tool-page :deep(::before),.tool-page :deep(::after){box-sizing:border-box;border:0 solid #e5e7eb}.tool-page{line-height:1.5;-webkit-text-size-adjust:100%;font-family:ui-sans-serif,system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}.tool-page{margin:0;line-height:inherit}.tool-page :deep(h1),.tool-page :deep(h2),.tool-page :deep(h3),.tool-page :deep(h4),.tool-page :deep(h5),.tool-page :deep(h6),.tool-page :deep(p),.tool-page :deep(figure),.tool-page :deep(blockquote),.tool-page :deep(dl),.tool-page :deep(dd){margin:0}.tool-page :deep(ul),.tool-page :deep(ol){list-style:none;margin:0;padding:0}.tool-page :deep(a){color:inherit;text-decoration:inherit}.tool-page :deep(button),.tool-page :deep(input),.tool-page :deep(select),.tool-page :deep(textarea){font:inherit;color:inherit;margin:0;padding:0;background:transparent}.tool-page :deep(button){cursor:pointer}.tool-page :deep(img),.tool-page :deep(video){max-width:100%;height:auto;display:block}.tool-page :deep(table){border-collapse:collapse}.tool-page :deep(textarea){resize:vertical}.tool-page :deep(::placeholder){color:#9ca3af;opacity:1}.tool-page :deep(.animate-spin){animation:tw-spin 1s linear infinite}.tool-page :deep(.bg-gray-50){background-color:#f9fafb}.tool-page :deep(.bg-primary){background-color:#165DFF}.tool-page :deep(.bg-red-50){background-color:#fef2f2}.tool-page :deep(.bg-white){background-color:#ffffff}.tool-page :deep(.border){border-width:1px}.tool-page :deep(.border-4){border-width:4px}.tool-page :deep(.border-gray-100){border-color:#f3f4f6}.tool-page :deep(.border-gray-200){border-color:#e5e7eb}.tool-page :deep(.border-gray-300){border-color:#d1d5db}.tool-page :deep(.border-primary){border-color:#165DFF}.tool-page :deep(.border-red-200){border-color:#fecaca}.tool-page :deep(.border-t){border-top-width:1px}.tool-page :deep(.border-t-transparent){border-top-color:transparent}.tool-page :deep(.break-all){word-break:break-all}.tool-page :deep(.disabled\:bg-gray-400:disabled){background-color:#9ca3af}.tool-page :deep(.disabled\:cursor-not-allowed:disabled){cursor:not-allowed}.tool-page :deep(.flex){display:flex}.tool-page :deep(.flex-1){flex:1 1 0%}.tool-page :deep(.flex-col){flex-direction:column}.tool-page :deep(.flex-nowrap){flex-wrap:nowrap}.tool-page :deep(.flex-wrap){flex-wrap:wrap}.tool-page :deep(.focus\:border-transparent:focus){border-color:transparent}.tool-page :deep(.focus\:outline-none:focus){outline:2px solid transparent;outline-offset:2px}.tool-page :deep(.focus\:ring-2:focus){box-shadow:0 0 0 2px var(--tw-ring,rgba(59,130,246,.5))}.tool-page :deep(.focus\:ring-offset-2:focus){--tw-ring-offset:2px}.tool-page :deep(.focus\:ring-primary:focus){--tw-ring:#165DFF}.tool-page :deep(.font-bold){font-weight:700}.tool-page :deep(.font-medium){font-weight:500}.tool-page :deep(.font-mono){font-family:ui-monospace,Menlo,Consolas,monospace}.tool-page :deep(.font-semibold){font-weight:600}.tool-page :deep(.gap-2){gap:0.5rem}.tool-page :deep(.gap-3){gap:0.75rem}.tool-page :deep(.gap-4){gap:1rem}.tool-page :deep(.h-5){height:1.25rem}.tool-page :deep(.h-8){height:2rem}.tool-page :deep(.hidden){display:none}.tool-page :deep(.hover\:bg-gray-100:hover){background-color:#f3f4f6}.tool-page :deep(.hover\:bg-primary\/90:hover){background-color:rgb(22 93 255/0.9)}.tool-page :deep(.hover\:text-primary\/80:hover){color:rgb(22 93 255/0.8)}.tool-page :deep(.inline-block){display:inline-block}.tool-page :deep(.items-center){align-items:center}.tool-page :deep(.justify-between){justify-content:space-between}
@media(min-width:1024px){.tool-page :deep(.lg\:px-8){padding-left:2rem;padding-right:2rem}}.tool-page :deep(.max-w-3xl){max-width:48rem}.tool-page :deep(.mb-1){margin-bottom:0.25rem}.tool-page :deep(.mb-2){margin-bottom:0.5rem}.tool-page :deep(.mb-3){margin-bottom:0.75rem}.tool-page :deep(.mb-4){margin-bottom:1rem}.tool-page :deep(.mb-6){margin-bottom:1.5rem}.tool-page :deep(.mb-8){margin-bottom:2rem}.tool-page :deep(.min-h-screen){min-height:100vh}.tool-page :deep(.min-w-\[120px\]){min-width:120px}.tool-page :deep(.min-w-\[24px\]){min-width:24px}.tool-page :deep(.mt-2){margin-top:0.5rem}.tool-page :deep(.mx-auto){margin-left:auto;margin-right:auto}.tool-page :deep(.overflow-x-auto){overflow-x:auto}.tool-page :deep(.p-1){padding:0.25rem}.tool-page :deep(.p-4){padding:1rem}.tool-page :deep(.p-6){padding:1.5rem}.tool-page :deep(.pl-6){padding-left:1.5rem}.tool-page :deep(.pt-4){padding-top:1rem}.tool-page :deep(.px-4){padding-left:1rem;padding-right:1rem}.tool-page :deep(.px-6){padding-left:1.5rem;padding-right:1.5rem}.tool-page :deep(.py-12){padding-top:3rem;padding-bottom:3rem}.tool-page :deep(.py-2){padding-top:0.5rem;padding-bottom:0.5rem}.tool-page :deep(.py-3){padding-top:0.75rem;padding-bottom:0.75rem}.tool-page :deep(.py-8){padding-top:2rem;padding-bottom:2rem}.tool-page :deep(.rounded-full){border-radius:9999px}.tool-page :deep(.rounded-lg){border-radius:0.5rem}.tool-page :deep(.scrollbar-hide){scrollbar-width:none}.tool-page :deep(.shadow-sm){box-shadow:0 1px 2px 0 rgb(0 0 0/0.05)}
@media(min-width:640px){.tool-page :deep(.sm\:flex-row){flex-direction:row}}
@media(min-width:640px){.tool-page :deep(.sm\:items-end){align-items:flex-end}}
@media(min-width:640px){.tool-page :deep(.sm\:px-6){padding-left:1.5rem;padding-right:1.5rem}}.tool-page :deep(.space-y-2>:not([hidden])~:not([hidden])){margin-top:0.5rem}.tool-page :deep(.space-y-3>:not([hidden])~:not([hidden])){margin-top:0.75rem}.tool-page :deep(.space-y-4>:not([hidden])~:not([hidden])){margin-top:1rem}.tool-page :deep(.space-y-6>:not([hidden])~:not([hidden])){margin-top:1.5rem}.tool-page :deep(.text-3xl){font-size:1.875rem;line-height:2.25rem}.tool-page :deep(.text-4xl){font-size:2.25rem;line-height:2.5rem}.tool-page :deep(.text-center){text-align:center}.tool-page :deep(.text-gray-500){color:#6b7280}.tool-page :deep(.text-gray-600){color:#4b5563}.tool-page :deep(.text-gray-700){color:#374151}.tool-page :deep(.text-gray-800){color:#1f2937}.tool-page :deep(.text-lg){font-size:1.125rem;line-height:1.75rem}.tool-page :deep(.text-primary){color:#165DFF}.tool-page :deep(.text-red-600){color:#dc2626}.tool-page :deep(.text-white){color:#ffffff}.tool-page :deep(.text-xl){font-size:1.25rem;line-height:1.75rem}.tool-page :deep(.transition){transition-property:color,background-color,border-color,opacity,box-shadow,transform;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1)}.tool-page :deep(.transition-all){transition-property:all;transition-duration:150ms;transition-timing-function:cubic-bezier(.4,0,.2,1)}.tool-page :deep(.w-5){width:1.25rem}.tool-page :deep(.w-8){width:2rem}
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
section:has(>#wordTab)){display:grid!important;grid-template-columns:repeat(4,1fr);gap:5px!important;overflow:visible!important}.tool-page :deep(section:has(>#wordTab)>button){min-width:0!important;min-height:34px;padding:6px 2px!important;font-size:12.5px!important;line-height:1.3;white-space:nowrap}.tool-page :deep(/* 单词详解紧凑规格（独立段可回滚） */
.tool-page){padding-top:8px!important;padding-bottom:calc(16px + env(safe-area-inset-bottom))!important}.tool-page :deep(.max-w-3xl){max-width:820px}.tool-page :deep(header.text-center){margin-bottom:10px!important}.tool-page :deep(header.text-center p){font-size:11.5px;margin-top:2px}.tool-page :deep(section:has(>#wordTab)){margin-bottom:10px!important}.tool-page :deep(#wordFunctionContainer>section),.tool-page :deep(#abbrFunctionContainer>section),.tool-page :deep(#caseFunctionContainer>section){padding:10px!important;margin-bottom:10px!important}.tool-page :deep(#wordFunctionContainer .flex),.tool-page :deep(#abbrFunctionContainer .flex){flex-direction:row!important;gap:8px!important}.tool-page :deep(#caseFunctionContainer .flex){gap:8px!important}.tool-page :deep(#wordInput),.tool-page :deep(#abbrInput),.tool-page :deep(#caseInput),.tool-page :deep(#caseTypeSelect){height:42px;padding:8px 12px!important;border-radius:10px;min-width:0}.tool-page :deep(#searchBtn),.tool-page :deep(#abbrSearchBtn),.tool-page :deep(#caseConvertBtn){height:42px;padding:8px 16px!important;border-radius:10px;white-space:nowrap;flex-shrink:0}.tool-page :deep(#resultContainer){gap:10px}.tool-page :deep(#resultContainer>section),.tool-page :deep(#abbrResultContainer>section),.tool-page :deep(#caseResultContainer>section){padding:14px!important}.tool-page :deep(#resultContainer h2){font-size:26px!important;line-height:1.2}.tool-page :deep(#resultContainer h3),.tool-page :deep(#abbrResultContainer h3),.tool-page :deep(#caseResultContainer h3){font-size:15px!important;margin-bottom:8px!important}.tool-page :deep(#loading),.tool-page :deep(#abbrLoading),.tool-page :deep(#caseLoading){padding:28px 12px!important}.tool-page :deep(.daily-word-card){padding:16px 14px!important;margin-bottom:10px}.tool-page :deep(.daily-word-title){font-size:30px}.tool-page :deep(.daily-word-header){margin-bottom:10px}.tool-page :deep(.daily-phonetic-group){gap:14px;margin-bottom:12px}.tool-page :deep(.daily-section){margin-bottom:14px}.tool-page :deep(.daily-section-title){font-size:15px;margin-bottom:8px}.tool-page :deep(.daily-trans-item){font-size:15px}.tool-page :deep(.daily-phrase-item),.tool-page :deep(.daily-sentence-item){padding:9px;margin-bottom:8px}.tool-page :deep(.daily-phrase-en),.tool-page :deep(.daily-sentence-en){font-size:14.5px}.tool-page :deep(.daily-phrase-cn),.tool-page :deep(.daily-sentence-cn){font-size:13.5px}.tool-page :deep(.xjdh-extra-pos){font-size:12px;font-weight:600;color:#165DFF;margin:10px 0 4px}.tool-page :deep(.xjdh-extra-def){font-size:14px;color:#1f2937;line-height:1.55}.tool-page :deep(.xjdh-extra-ex){font-size:13px;color:#64748b;font-style:italic;margin-top:2px}.tool-page :deep(.xjdh-extra-label){font-size:12.5px;font-weight:600;color:#475569;margin:12px 0 6px}.tool-page :deep(.xjdh-chip){display:inline-flex;align-items:center;min-height:30px;padding:4px 11px;margin:0 6px 6px 0;border:1px solid #dbeafe;border-radius:999px;background:#eff6ff;color:#165DFF;font-size:13px}.tool-page :deep(.xjdh-chip:active){background:#dbeafe}.tool-page :deep(.xjdh-audio-chip){display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:5px 12px;border:1px solid #bfdbfe;border-radius:999px;background:#eff6ff;color:#165DFF;font-size:13px}
html.dark .tool-page :deep(.xjdh-extra-def){color:#e5e7eb}html.dark .tool-page :deep(.xjdh-extra-ex){color:#9ca3af}html.dark .tool-page :deep(.xjdh-chip),html.dark .tool-page :deep(.xjdh-audio-chip){background:rgba(22,93,255,.16);border-color:rgba(96,165,250,.4);color:#93c5fd}

@media(min-width:1025px){.tool-page :deep(.max-w-3xl){max-width:980px}}.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:0 0 2px;padding-top:0}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}.tool-page :deep(/* 顶部留白统一收紧：安全区只在body计一次 */.tool-page){padding-top:calc(4px + min(env(safe-area-inset-top),24px))!important}.tool-page :deep(.xjdh-title-row){margin-top:0!important;margin-bottom:2px!important;padding-top:0!important}.tool-page :deep(.top),.tool-page :deep(.toprow),.tool-page :deep(.trow){margin-top:0!important;margin-bottom:2px!important}.tool-page :deep(.sub),.tool-page :deep(.subtitle),.tool-page :deep(.xjdh-subtitle),.tool-page :deep(.hot-sub){margin-top:0!important;margin-bottom:8px!important}.tool-page :deep(h1){margin-top:0!important}.tool-page :deep(header){margin-bottom:6px!important}

html.dark .tool-page :deep(.text-gray-800){color:#f3f4f6}
html.dark .tool-page :deep(.bg-white){background-color:#242528}
html.dark .tool-page :deep(input),html.dark .tool-page :deep(select){background-color:#1e1e20;color:#f3f4f6}

html.dark .tool-page :deep(#abbrTab),html.dark .tool-page :deep(#caseTab),html.dark .tool-page :deep(#wordTab){color:#cbd5e1}
</style>
