/* js/modules/turnstile.js - Cloudflare Turnstile 人机验证（投稿 / 死链反馈） */
(function () {
    const SITEKEY = '0x4AAAAAAG0ldwLlzEj4L3Zm';
    let loadPromise = null;

    function loadScript() {
        if (window.turnstile) return Promise.resolve();
        if (!loadPromise) {
            loadPromise = new Promise((resolve, reject) => {
                // 必须用官方 onload 回调：script 的 onload 触发时 window.turnstile 可能还没就绪
                window.onStarlinkTurnstileLoad = () => resolve();
                const s = document.createElement('script');
                s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onStarlinkTurnstileLoad';
                s.async = true;
                s.onerror = reject;
                document.head.appendChild(s);
            });
        }
        return loadPromise;
    }

    // 在容器里渲染验证框，返回 { getToken, reset }
    async function render(container) {
        try {
            await loadScript();
        } catch (e) {
            container.textContent = '人机验证加载失败（脚本被拦截）';
            throw e;
        }
        let token = '';
        const widgetId = window.turnstile.render(container, {
            sitekey: SITEKEY,
            appearance: 'always',
            callback: (t) => { token = t; },
            'expired-callback': () => { token = ''; },
            'error-callback': (code) => { token = ''; container.textContent = '人机验证出错：' + code; }
        });
        return {
            getToken: () => token,
            reset: () => { token = ''; window.turnstile.reset(widgetId); }
        };
    }

    // 投稿弹窗的验证框不等 submit.js 调用，页面加载后直接渲染，避免旧缓存脚本没调用
    let submitWidget = null;
    function autoRenderSubmit() {
        const box = document.getElementById('submitTurnstile');
        if (!box || submitWidget) return;
        render(box).then(t => { submitWidget = t; }).catch(() => {});
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoRenderSubmit);
    } else {
        autoRenderSubmit();
    }

    window.StarlinkTurnstile = {
        render,
        getSubmitToken: () => (submitWidget ? submitWidget.getToken() : '')
    };
})();
