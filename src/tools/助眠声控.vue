<script setup lang="ts">
// 助眠声控：由旧站 pages/tools/助眠声控.html 机械迁移（模板/样式原样，逻辑脚本挂载时按序执行）
import { onMounted } from 'vue'
import { useHead } from '@unhead/vue'
useHead({ title: "助眠声控 - 星聚导航", meta: [{ name: 'description', content: "助眠声控：雨声、海浪、篝火等白噪音在线播放，帮助放松入睡。" }, { property: 'og:title', content: "助眠声控 - 星聚导航" }, { property: 'og:description', content: "助眠声控：雨声、海浪、篝火等白噪音在线播放，帮助放松入睡。" }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: "https://xjdh688.ccwu.cc/pages/tools/助眠声控" }, { property: 'og:image', content: 'https://xjdh688.ccwu.cc/assets/logo-512.png' }], link: [{ rel: 'canonical', href: "https://xjdh688.ccwu.cc/pages/tools/助眠声控" }], script: [{ type: 'application/ld+json', innerHTML: "{\"@context\": \"https://schema.org\", \"@type\": \"WebApplication\", \"name\": \"助眠声控\", \"url\": \"https://xjdh688.ccwu.cc/pages/tools/助眠声控\", \"description\": \"助眠声控：雨声、海浪、篝火等白噪音在线播放，帮助放松入睡。\", \"applicationCategory\": \"UtilitiesApplication\", \"operatingSystem\": \"Web\", \"offers\": {\"@type\": \"Offer\", \"price\": \"0\", \"priceCurrency\": \"CNY\"}}" }] })
const bodyHtml = "\n<!-- xjdh-back-home -->\n<div style=\"width:100%;box-sizing:border-box;align-self:stretch;margin:0 0 10px;padding:calc(10px + min(env(safe-area-inset-top),24px)) calc(12px + env(safe-area-inset-right)) 0 calc(12px + env(safe-area-inset-left));display:flex;justify-content:flex-start\"><a href=\"../../\" style=\"display:inline-flex;align-items:center;gap:2px;padding:6px 14px;border-radius:999px;border:1px solid rgba(127,127,127,.28);background:rgba(127,127,127,.12);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:inherit;text-decoration:none;font-size:13px;line-height:1.4\">‹ 返回</a></div>\n\n    <div class=\"container\">\n        <header>\n            <h1>助眠声控</h1>\n            <p class=\"subtitle\">精选助眠音频，伴您入眠</p>\n        </header>\n        \n        <div class=\"audio-player\">\n            <div class=\"cover-container\">\n                <img id=\"cover\" class=\"cover\" src=\"https://imagev2.xmcdn.com/storages/cfc9-audiofreehighqps/AE/51/CMCoOSYESMeuAAOk8wCdVAPY.jpeg!op_type=3&columns=640&rows=640\" alt=\"封面\">\n            </div>\n            \n            <div class=\"audio-info\">\n                <h2 class=\"audio-title\" id=\"title\">【归愁】钢琴曲</h2>\n                <p class=\"audio-author\" id=\"author\">若似晴天绍钧</p>\n            </div>\n            \n            <div class=\"player-controls\">\n                <div class=\"progress-container\">\n                    <div class=\"progress-bar\" id=\"progress-bar\">\n                        <div class=\"progress\" id=\"progress\"></div>\n                    </div>\n                    <div class=\"time\">\n                        <span id=\"current-time\">00:00</span>\n                        <span id=\"duration\">00:00</span>\n                    </div>\n                </div>\n            </div>\n            \n            <div class=\"loading\" id=\"loading\">加载中...</div>\n        </div>\n        \n        <div class=\"settings-container\">\n            <select class=\"api-select\" id=\"api-select\">\n                <option value=\"piano\">钢琴助眠</option>\n                <option value=\"story\">讲个故事</option>\n                <option value=\"rain\">雨声助眠</option>\n                <option value=\"nature\">大自然助眠</option>\n                <option value=\"brainwave\">脑波助眠</option>\n            </select>\n            \n            <button class=\"play-btn\" id=\"play\">▶</button>\n            \n            <div class=\"volume-control\">\n                <button class=\"volume-btn\" id=\"volume-btn\">🔊</button>\n                <input type=\"range\" min=\"0\" max=\"100\" value=\"50\" class=\"volume-slider\" id=\"volume\">\n            </div>\n            \n            <div class=\"auto-refresh\">\n                <label class=\"switch\">\n                    <input type=\"checkbox\" id=\"auto-refresh\" checked>\n                    <span class=\"slider\"></span>\n                </label>\n            </div>\n        </div>\n        \n        <footer>\n            <p>© 2023 助眠声控 | 使用喜马拉雅音频资源</p>\n        </footer>\n    </div>\n\n    \n\n<!-- xjdh-title-row: 返回与标题同一行 -->\n\n\n"
const scripts: {src?:string,code?:string}[] = [{"code": "/*接口兜底:超时与失败提示*/\n(function(){if(window.__apiGuard)return;window.__apiGuard=1;var last=0;\nfunction toast(){var n=Date.now();if(n-last<8000)return;last=n;var d=document.getElementById('api-guard-toast');if(!d){d=document.createElement('div');d.id='api-guard-toast';d.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,20,20,.88);color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s;max-width:90vw;text-align:center';document.body.appendChild(d);}d.textContent='接口暂时无响应，请稍后重试';d.style.opacity='1';clearTimeout(d._t);d._t=setTimeout(function(){d.style.opacity='0'},2600);}\nvar of=window.fetch;window.fetch=function(u,o){o=o||{};if(o.signal)return of(u,o);var c=new AbortController();var t=setTimeout(function(){c.abort()},20000);o.signal=c.signal;return of(u,o).then(function(r){clearTimeout(t);return r;},function(e){clearTimeout(t);if(e&&e.name==='AbortError')toast();throw e;});};\nwindow.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(r&&(r.name==='AbortError'||r.name==='TypeError'))toast();});})();\n"}, {"code": "/* xss-guard: sanitize innerHTML (allowlist) */\n(function(){var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');if(!d||!d.set)return;\nvar bad={SCRIPT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,BASE:1,TITLE:1};\nvar okClick=/^(event\\.stopPropagation\\(\\);)?(openImgModal|copyText|switchTab)\\('[^']*'\\)$/;\nvar okErr=/^this\\.style\\.display\\s*=\\s*'none'$/;\nfunction clean(html){var t=document.createElement('template');d.set.call(t,html);\n t.content.querySelectorAll('*').forEach(function(el){\n  if(bad[el.tagName]){el.remove();return;}\n  Array.from(el.attributes).forEach(function(a){var n=a.name.toLowerCase(),v=a.value.trim();\n   if(n.indexOf('on')===0){if(!((n==='onclick'&&okClick.test(v))||(n==='onerror'&&okErr.test(v))))el.removeAttribute(a.name);}\n   else if((n==='href'||n==='src'||n==='action'||n==='xlink:href')&&/^(javascript|vbscript|data\\s*:\\s*text\\/html)/i.test(v))el.removeAttribute(a.name);\n   else if(n==='srcdoc')el.removeAttribute(a.name);});\n  if(el.tagName==='IMG'){if(!el.hasAttribute('loading'))el.setAttribute('loading','lazy');el.setAttribute('decoding','async');}\n });return d.get.call(t);}\nObject.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,typeof v==='string'?clean(v):v);}});\n})();"}, {"code": "\n        // API地址配置\n        const apiUrls = {\n            piano: \"https://api.cenguigui.cn/api/music/ximalaya_gangqin.php\",\n            story: \"https://api.cenguigui.cn/api/music/ximalaya_gushi.php\",\n            rain: \"https://api.cenguigui.cn/api/music/ximalaya_rain.php\",\n            nature: \"https://api.cenguigui.cn/api/music/ximalaya_daziran.php\",\n            brainwave: \"https://api.cenguigui.cn/api/music/ximalaya_naobo.php\"\n        };\n\n        // 获取DOM元素\n        const audio = new Audio();\n        const playBtn = document.getElementById('play');\n        const progressBar = document.getElementById('progress-bar');\n        const progress = document.getElementById('progress');\n        const currentTimeEl = document.getElementById('current-time');\n        const durationEl = document.getElementById('duration');\n        const coverEl = document.getElementById('cover');\n        const titleEl = document.getElementById('title');\n        const authorEl = document.getElementById('author');\n        const volumeSlider = document.getElementById('volume');\n        const volumeBtn = document.getElementById('volume-btn');\n        const apiSelect = document.getElementById('api-select');\n        const autoRefresh = document.getElementById('auto-refresh');\n        const loadingEl = document.getElementById('loading');\n\n        // 当前播放的音频类型\n        let currentCategory = 'piano';\n        let isPlaying = false;\n\n        // 显示加载状态\n        function showLoading() {\n            loadingEl.style.display = 'block';\n        }\n\n        // 隐藏加载状态\n        function hideLoading() {\n            loadingEl.style.display = 'none';\n        }\n\n        // 从API获取音频数据\n        async function fetchAudioData(category) {\n            showLoading();\n            try {\n                const response = await fetch(apiUrls[category]);\n                const data = await response.json();\n                \n                if (data.code === 200) {\n                    return {\n                        title: data.title,\n                        author: data.nickname,\n                        cover: data.cover,\n                        url: data.url\n                    };\n                } else {\n                    throw new Error(data.msg || '获取音频数据失败');\n                }\n            } catch (error) {\n                console.error('获取音频数据失败:', error);\n                // 返回默认数据作为备选\n                return getDefaultAudioData(category);\n            } finally {\n                hideLoading();\n            }\n        }\n\n        // 默认音频数据（当API失败时使用）\n        function getDefaultAudioData(category) {\n            const defaultData = {\n                piano: {\n                    title: \"【归愁】钢琴曲\",\n                    author: \"若似晴天绍钧\",\n                    cover: \"https://imagev2.xmcdn.com/storages/cfc9-audiofreehighqps/AE/51/CMCoOSYESMeuAAOk8wCdVAPY.jpeg!op_type=3&columns=640&rows=640\",\n                    url: \"https://aod.cos.tx.xmcdn.com/storages/9dd1-audiofreehighqps/9D/9F/CKwRIW4ESMfTABBNOwCdVBTF.mp3\"\n                },\n                story: {\n                    title: \"路途遥远，我们一起走吧。\",\n                    author: \"小默127127\",\n                    cover: \"https://imagev2.xmcdn.com/group11/M03/34/BB/wKgDa1WT7J_BUlx5AADGuNXUrNM708.jpg!op_type=3&columns=640&rows=640\",\n                    url: \"https://aod.cos.tx.xmcdn.com/storages/b5a4-audiofreehighqps/71/EF/CKwRIUEFEPAuAKRXMQDhrlhl.mp3\"\n                },\n                rain: {\n                    title: \"【助眠雨声】嘀嗒嘀嗒下雨声，舒缓的节奏，让人听起来十分的舒服1\",\n                    author: \"Doo声声\",\n                    cover: \"https://imagev2.xmcdn.com/storages/b07d-audiofreehighqps/C2/16/GKwRIUEFcrwHAAeobQD6kkL4.jpeg!op_type=3&columns=640&rows=640\",\n                    url: \"https://aod.cos.tx.xmcdn.com/storages/54de-audiofreehighqps/9B/F2/GKwRIaII9AaYADURegJmEUOc.mp3\"\n                },\n                nature: {\n                    title: \"繁星满天 | 犹如我想靠近你的无数个瞬间\",\n                    author: \"音乐人王可鑫\",\n                    cover: \"https://imagev2.xmcdn.com/group73/M09/39/64/wKgO0V58XqHhiDKEAAhRdE686is598.jpg!op_type=3&columns=640&rows=640\",\n                    url: \"https://audiofreepay.ali.xmcdn.com/download/1.0.0/storages/38c9-audiopay/38/13/GKwRIRwHCCJbAAguTwGn65qo_preview_204188.m4a?buy_key=aed65595bbd6d943057c57973f8b5b93&sign=9587966b06f9b9da87acc37941593c01&timestamp=1763184354790000&token=1085&duration=1800\"\n                },\n                brainwave: {\n                    title: \"Delta3D脑波音乐|轻松睡眠 安静宁神\",\n                    author: \"耳界_Earmersion\",\n                    cover: \"https://imagev2.xmcdn.com/group69/M0B/9E/60/wKgMeV2xPPHRS3GYAAFf65bjph0436.jpg!op_type=3&columns=640&rows=640\",\n                    url: \"https://audiofreepay.ali.xmcdn.com/download/1.0.0/storages/8f7e-audiopay/E3/40/GKwRIMAJQwvDABxaOAKGacjQ_preview_361391.m4a?buy_key=aed65595bbd6d943057c57973f8b5b93&sign=5a54f8c7a3b30011254d60baa99c9373&timestamp=1763184434556000&token=7362&duration=1800\"\n                }\n            };\n            \n            return defaultData[category] || defaultData.piano;\n        }\n\n        // 初始化音频\n        async function initAudio(category, shouldPlay = false) {\n            const data = await fetchAudioData(category);\n            \n            audio.src = data.url;\n            coverEl.src = data.cover;\n            titleEl.textContent = data.title;\n            authorEl.textContent = data.author;\n            \n            // 重置进度条\n            progress.style.width = '0%';\n            currentTimeEl.textContent = '00:00';\n            durationEl.textContent = '00:00';\n            \n            // 如果应该播放，则播放音频\n            if (shouldPlay) {\n                setTimeout(() => {\n                    audio.play();\n                    playBtn.innerHTML = '❚❚';\n                    isPlaying = true;\n                }, 100);\n            }\n        }\n\n        // 播放/暂停音频\n        function togglePlay() {\n            if (audio.paused) {\n                audio.play();\n                playBtn.innerHTML = '❚❚';\n                isPlaying = true;\n            } else {\n                audio.pause();\n                playBtn.innerHTML = '▶';\n                isPlaying = false;\n            }\n        }\n\n        // 更新进度条\n        function updateProgress(e) {\n            const { duration, currentTime } = e.srcElement;\n            const progressPercent = (currentTime / duration) * 100;\n            progress.style.width = `${progressPercent}%`;\n            \n            // 更新时间显示\n            currentTimeEl.textContent = formatTime(currentTime);\n            \n            if (!isNaN(duration)) {\n                durationEl.textContent = formatTime(duration);\n            }\n        }\n\n        // 设置进度\n        function setProgress(e) {\n            const width = this.clientWidth;\n            const clickX = e.offsetX;\n            const duration = audio.duration;\n            \n            if (!isNaN(duration)) {\n                audio.currentTime = (clickX / width) * duration;\n            }\n        }\n\n        // 格式化时间\n        function formatTime(seconds) {\n            if (isNaN(seconds)) return '00:00';\n            \n            const mins = Math.floor(seconds / 60);\n            const secs = Math.floor(seconds % 60);\n            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;\n        }\n\n        // 切换音频类型\n        async function switchCategory() {\n            const category = apiSelect.value;\n            if (category && category !== currentCategory) {\n                currentCategory = category;\n                await initAudio(category, isPlaying);\n            }\n        }\n\n        // 设置音量\n        function setVolume() {\n            audio.volume = volumeSlider.value / 100;\n            \n            // 更新音量按钮图标\n            if (audio.volume === 0) {\n                volumeBtn.textContent = '🔇';\n            } else if (audio.volume < 0.5) {\n                volumeBtn.textContent = '🎧';\n            } else {\n                volumeBtn.textContent = '🎧';\n            }\n        }\n\n        // 切换音量滑块显示/隐藏\n        function toggleVolumeSlider() {\n            volumeSlider.style.display = volumeSlider.style.display === 'block' ? 'none' : 'block';\n        }\n\n        // 音频播放结束处理\n        function handleAudioEnd() {\n            playBtn.innerHTML = '▶';\n            progress.style.width = '0%';\n            currentTimeEl.textContent = '00:00';\n            isPlaying = false;\n            \n            // 如果启用了自动刷新，则重新加载音频\n            if (autoRefresh.checked) {\n                initAudio(currentCategory, true);\n            }\n        }\n\n        // 事件监听\n        playBtn.addEventListener('click', togglePlay);\n        audio.addEventListener('timeupdate', updateProgress);\n        audio.addEventListener('ended', handleAudioEnd);\n        progressBar.addEventListener('click', setProgress);\n        apiSelect.addEventListener('change', switchCategory);\n        volumeSlider.addEventListener('input', setVolume);\n        volumeBtn.addEventListener('click', toggleVolumeSlider);\n\n        // 初始化音量\n        setVolume();\n\n        // 初始化\n        initAudio(currentCategory);\n    "}, {"code": "\n(function(){\n  var a=document.querySelector('a[href=\"../../\"]');\n  if(!a||a.dataset.xjdhRow)return;\n  a.dataset.xjdhRow='1';\n  var wrap=a.parentElement;\n  var t=document.querySelector('h1');\n  if(!t){\n    t=document.createElement('h1');\n    t.textContent=(document.title||'').split(' - ')[0]||'工具';\n    t.style.cssText='font-size:19px;font-weight:700;margin:0';\n    document.body.insertBefore(t,document.body.firstChild);\n  }\n  var row=document.createElement('div');row.className='xjdh-title-row';\n  var left=document.createElement('div');left.className='xjdh-title-left';\n  var mid=document.createElement('div');mid.className='xjdh-title-mid';\n  var right=document.createElement('div');\n  t.parentNode.insertBefore(row,t);\n  a.textContent='\\u2039 \\u8fd4\\u56de';\n  a.classList.add('xjdh-back-btn');\n  left.appendChild(a);mid.appendChild(t);\n  row.appendChild(left);row.appendChild(mid);row.appendChild(right);\n  if(wrap&&wrap!==document.body&&wrap.tagName==='DIV'&&wrap.children.length===0)wrap.remove();\n})();\n"}]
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
            font-family: 'Helvetica Neue', Arial, sans-serif;
        }.tool-page{
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            color: #333;
            line-height: 1.6;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 15px;
            font-size: 14px;
        }.tool-page :deep(.container){
            width: 100%;
            max-width: 800px;
            background: rgba(255, 255, 255, 0.9);
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            overflow: hidden;
            margin-top: 15px;
        }.tool-page :deep(header){
            text-align: center;
            padding: 15px;
            background: rgba(255, 255, 255, 0.7);
            border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }.tool-page :deep(h1){
            font-size: 20px;
            font-weight: 300;
            color: #4a6fa5;
            margin-bottom: 5px;
        }.tool-page :deep(.subtitle){
            font-size: 11px;
            color: #888;
        }.tool-page :deep(.audio-player){
            padding: 15px;
            text-align: center;
        }.tool-page :deep(.cover-container){
            width: 150px;
            height: 150px;
            margin: 0 auto 15px;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }.tool-page :deep(.cover){
            width: 100%;
            height: 100%;
            object-fit: cover;
        }.tool-page :deep(.audio-info){
            margin-bottom: 15px;
        }.tool-page :deep(.audio-title){
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 5px;
        }.tool-page :deep(.audio-author){
            font-size: 11px;
            color: #666;
        }.tool-page :deep(.player-controls){
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 15px;
        }.tool-page :deep(.progress-container){
            flex: 1;
        }.tool-page :deep(.progress-bar){
            width: 100%;
            height: 4px;
            background: #e0e0e0;
            border-radius: 2px;
            overflow: hidden;
            cursor: pointer;
        }.tool-page :deep(.progress){
            height: 100%;
            background: #4a6fa5;
            width: 0%;
            transition: width 0.1s ease;
        }.tool-page :deep(.time){
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            color: #888;
            margin-top: 5px;
        }.tool-page :deep(.settings-container){
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 10px;
            background: rgba(255, 255, 255, 0.5);
            border-top: 1px solid rgba(0, 0, 0, 0.05);
            flex-wrap: nowrap;
            gap: 8px;
        }.tool-page :deep(.api-selector){
            display: flex;
            align-items: center;
        }.tool-page :deep(.api-select){
            padding: 6px 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
            font-size: 12px;
            background: white;
            min-width: 120px;
        }.tool-page :deep(.play-btn){
            background: #4CAF50;
            border: none;
            border-radius: 50%;
            width: 25px;
            height: 25px;
            color: white;
            font-size: 10px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.3s ease;
        }.tool-page :deep(.play-btn:hover){
            background: #388E3C;
            transform: scale(1.05);
        }.tool-page :deep(.volume-control){
            display: flex;
            align-items: center;
        }.tool-page :deep(.volume-btn){
            background: none;
            border: none;
            font-size: 14px;
            cursor: pointer;
            color: #4a6fa5;
            padding: 3px;
        }.tool-page :deep(.volume-slider){
            width: 60px;
            margin-left: 5px;
            display: none;
        }.tool-page :deep(.auto-refresh){
            display: flex;
            align-items: center;
        }.tool-page :deep(.switch){
            position: relative;
            display: inline-block;
            width: 35px;
            height: 18px;
        }.tool-page :deep(.switch input){
            opacity: 0;
            width: 0;
            height: 0;
        }.tool-page :deep(.slider){
            position: absolute;
            cursor: pointer;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: #ccc;
            transition: .4s;
            border-radius: 18px;
        }.tool-page :deep(.slider:before){
            position: absolute;
            content: "";
            height: 14px;
            width: 14px;
            left: 2px;
            bottom: 2px;
            background-color: white;
            transition: .4s;
            border-radius: 50%;
        }.tool-page :deep(input:checked + .slider){
            background-color: #4CAF50;
        }.tool-page :deep(input:checked + .slider:before){
            transform: translateX(17px);
        }.tool-page :deep(footer){
            text-align: center;
            padding: 10px;
            font-size: 10px;
            color: #888;
            border-top: 1px solid rgba(0, 0, 0, 0.05);
        }.tool-page :deep(.loading){
            display: none;
            text-align: center;
            padding: 8px;
            font-size: 11px;
            color: #666;
        }.tool-page :deep(/* 移动端适配 */
        @media (max-width: 600px)){
            .tool-page {
                padding: 10px;
            }
            
            .container {
                margin-top: 10px;
            }
            
            .cover-container {
                width: 120px;
                height: 120px;
            }
            
            .audio-title {
                font-size: 13px;
            }
            
            .audio-author {
                font-size: 10px;
            }
            
            .settings-container {
                flex-wrap: wrap;
                justify-content: space-around;
                gap: 10px;
            }
            
            .api-select {
                min-width: 110px;
                font-size: 11px;
            }
            
            .play-btn {
                width: 25px;
                height: 25px;
                font-size: 9px;
            }
            
            .switch {
                width: 32px;
                height: 16px;
            }
            
            .slider:before {
                height: 12px;
                width: 12px;
            }
            
            input:checked + .slider:before {
                transform: translateX(16px);
            }
        }
        
        @media (max-width: 400px) {.tool-page :deep(.settings-container){
                gap: 5px;
            }.tool-page :deep(.api-select){
                min-width: 100px;
                padding: 5px 6px;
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
@media (min-width:1025px){.tool-page{font-size:13px}}.tool-page :deep(.xjdh-title-row){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;width:100%;box-sizing:border-box;margin:2px 0 8px;padding-top:min(env(safe-area-inset-top),24px)}.tool-page :deep(.xjdh-title-left){justify-self:start;min-width:0}.tool-page :deep(.xjdh-title-mid){justify-self:center;text-align:center;min-width:0;max-width:62vw}.tool-page :deep(.xjdh-title-mid h1){margin:0!important;text-align:center}.tool-page :deep(.xjdh-back-btn){white-space:nowrap}
@media(max-width:480px){.tool-page :deep(.xjdh-title-mid){max-width:56vw}}

.tool-page{padding-top:6px!important}.tool-page :deep(.container){margin-top:0!important}.tool-page :deep(header){padding-top:0!important}

/* 深色补齐（跟随站内 html.dark） */
html.dark .tool-page{background:linear-gradient(135deg,#111827 0%,#1e293b 100%);color:#e5e7eb}
html.dark .tool-page :deep(.container){background:rgba(30,34,45,.96)}
html.dark .tool-page :deep(header),html.dark .tool-page :deep(.settings-container){background:rgba(30,34,45,.75);border-color:rgba(255,255,255,.1)}
html.dark .tool-page :deep(h1){color:#93c5fd}
html.dark .tool-page :deep(.subtitle),html.dark .tool-page :deep(.audio-author),html.dark .tool-page :deep(.time),html.dark .tool-page :deep(footer),html.dark .tool-page :deep(.loading){color:#aeb8c6}
html.dark .tool-page :deep(.api-select){background:#242a38;color:#e5e7eb;border-color:#3a4356}
html.dark .tool-page :deep(.progress-bar){background:#374151}
html.dark .tool-page :deep(footer){border-color:rgba(255,255,255,.1)}

html.dark .tool-page :deep(#play){background:#2e7d32}

</style>
