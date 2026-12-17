/* js/modules/turnstile.js - Cloudflare Turnstile 人机验证（投稿 / 死链反馈） */
(function () {
    const SITEKEY = '0x4AAAAAAG0ldwLlzEj4L3Zm';
    let loadPromise = null;

    function loadScript() {
        if (window.turnstile) return Promise.resolve();
        if (!loadPromise) {
            loadPromise = new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
                s.async = true;
                s.onload = resolve;
                s.onerror = reject;
                document.head.appendChild(s);
            });
        }
        return loadPromise;
    }

    // 在容器里渲染验证框，返回 { getToken, reset }
    async function render(container) {
        await loadScript();
        let token = '';
        const widgetId = window.turnstile.render(container, {
            sitekey: SITEKEY,
            callback: (t) => { token = t; },
            'expired-callback': () => { token = ''; },
            'error-callback': () => { token = ''; }
        });
        return {
            getToken: () => token,
            reset: () => { token = ''; window.turnstile.reset(widgetId); }
        };
    }

    window.StarlinkTurnstile = { render };
})();
