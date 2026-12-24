/* lazy-load.js - 非首屏模块懒加载：交互时立即加载，空闲时预载轻量弹窗模块 */
(function () {
    'use strict';

    var loaded = {};
    var loading = {};

    function loadScript(src, integrity) {
        if (loaded[src]) return Promise.resolve();
        if (loading[src]) return loading[src];
        loading[src] = new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = src;
            if (integrity) {
                s.integrity = integrity;
                s.crossOrigin = 'anonymous';
            }
            s.onload = function () { loaded[src] = true; resolve(); };
            s.onerror = function () { delete loading[src]; reject(new Error('加载失败: ' + src)); };
            document.head.appendChild(s);
        });
        return loading[src];
    }

    function loadSequential(list) {
        return list.reduce(function (p, item) {
            return p.then(function () { return loadScript(item[0], item[1]); });
        }, Promise.resolve());
    }

    var DOMPURIFY = ['https://cdn.jsdelivr.net/npm/dompurify@3.0.8/dist/purify.min.js', 'sha256-0kaYYq3qitkkVZpP/6uKTJwfTpqFNM6OHDbsaYzw9Uw='];
    var TWIKOO = ['https://cdn.jsdelivr.net/npm/twikoo@2.0.18/dist/twikoo.min.js', 'sha256-YX+dFE3BW0AovOmoUq2NKjNszyMtAmVLT5lRBqUmmN4='];

    var groups = {
        weather: {
            scripts: [['./js/modules/weather.js?v=20261224w2']],
            ready: function () { return !!(window.Starlink && window.Starlink.weather && window.Starlink.weather.initialized); },
            open: function () {
                /* weather.js 只定义 WeatherModule 类、不自实例化（原由 main.js 在首屏
                   new WeatherModule()），懒加载后必须在此实例化，否则 Starlink.weather
                   为 undefined，每次点击都抛错进「功能加载失败」 */
                var m = window.Starlink && window.Starlink.weather;
                if (!m && window.WeatherModule) m = new window.WeatherModule();
                if (!m) throw new Error('WeatherModule 未加载');
                if (window.app && window.app.modules) window.app.modules.weather = m;
                if (!m.initialized) {
                    /* 同步完成 init 的非数据部分；天气数据由 showModal 自行加载，
                       不 await GPS/接口，避免弹窗被定位超时挡住 */
                    m.bindGlobalEvents();
                    m.startAutoRefresh();
                    m.loadSavedCity();
                    m.initialized = true;
                }
                m.showModal();
            }
        },
        announcement: {
            scripts: [DOMPURIFY, ['./js/modules/announcement.js']],
            ready: function () { return !!(window.Starlink && window.Starlink.announcement && window.Starlink.announcement.isInitialized); },
            open: function () {
                var m = window.Starlink.announcement;
                return Promise.resolve(m.loadAnnouncements()).then(function () { m.show(); });
            }
        },
        about: {
            scripts: [['./js/modules/about.js']],
            ready: function () { return !!window.aboutModule; },
            open: function () { window.aboutModule.show(); }
        },
        donate: {
            scripts: [['./js/modules/about.js']],
            ready: function () { return !!window.aboutModule; },
            open: function () { window.aboutModule.showDonateModal(); }
        },
        partner: {
            scripts: [['./js/partner.js']],
            ready: function () { return !!(window.Starlink && window.Starlink.partner); },
            open: function () { window.Starlink.partner.open(); }
        },
        rank: {
            scripts: [['./js/boot/rank.js']],
            ready: function () { return !!loaded['./js/boot/rank.js']; },
            open: function () { document.getElementById('rankBtn').click(); }
        },
        comment: {
            scripts: [TWIKOO, ['./js/modules/comment.js']],
            ready: function () { return !!window.commentModule; },
            open: function () { window.commentModule.show(); }
        },
        music: {
            scripts: [
                ['./js/xfyy/cache-manager.js'],
                ['./js/xfyy/lyric-parser.js'],
                ['./data/local-music-data.js'],
                ['./js/xfyy/plugin-manager.js'],
                ['./js/xfyy/music-player.js'],
                ['./js/xfyy/music-main.js']
            ],
            ready: function () { return !!loaded['./js/xfyy/music-main.js']; },
            open: function () {}
        },
        keyboard: {
            scripts: [['./js/modules/keyboard-adapter.js']],
            ready: function () { return !!loaded['./js/modules/keyboard-adapter.js']; },
            open: function () {}
        }
    };

    function ensure(name) {
        var g = groups[name];
        if (g.ready()) return Promise.resolve();
        return loadSequential(g.scripts);
    }

    function openGroup(name) {
        var g = groups[name];
        return ensure(name).then(function () { return g.open(); }).catch(function (err) {
            console.error('[LazyLoad]', name, err);
            if (window.toast) window.toast.show('功能加载失败，请检查网络后重试', 'error');
        });
    }

    /* 首次点击拦截：模块未就绪时先加载再打开，就绪后放行原有绑定 */
    var triggers = [
        ['weatherBtn', 'weather'],
        ['announcementBtn', 'announcement'],
        ['aboutBtn', 'about'],
        ['partnerTriggerBtn', 'partner'],
        ['rankBtn', 'rank'],
        ['commentBtn', 'comment']
    ];
    triggers.forEach(function (pair) {
        document.addEventListener('click', function handler(e) {
            var btn = e.target.closest ? e.target.closest('#' + pair[0]) : null;
            if (!btn) return;
            if (groups[pair[1]].ready()) {
                document.removeEventListener('click', handler, true);
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            openGroup(pair[1]);
        }, true);
    });

    /* 音乐：面板由 navbar 立即打开，播放器栈首次点击时加载 */
    document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('#musicBtn')) ensure('music').catch(function () {});
    }, true);

    /* 空闲预载轻量弹窗模块（不含天气 GPS / 音乐 / 评论，避免无谓请求） */
    function idlePreload() {
        ['announcement', 'about', 'partner', 'rank', 'keyboard'].forEach(function (name) {
            ensure(name).catch(function () {});
        });
    }
    if (document.readyState === 'complete') scheduleIdle();
    else window.addEventListener('load', scheduleIdle);
    function scheduleIdle() {
        if ('requestIdleCallback' in window) requestIdleCallback(idlePreload, { timeout: 5000 });
        else setTimeout(idlePreload, 3000);
    }

    window.StarlinkLazy = {
        ensure: ensure,
        showWeather: function () { openGroup('weather'); },
        showAbout: function () { openGroup('about'); },
        showDonate: function () { openGroup('donate'); }
    };
})();
