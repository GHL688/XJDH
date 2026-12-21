/* js/modules/turnstile.js - Cloudflare Turnstile 人机验证（投稿 / 死链反馈）
   修复 300010（widget 创建失败）：不在隐藏弹窗里预渲染、不重复渲染同一容器、
   等容器真正可见后再渲染，失败自动重试一次，error 回调不清空容器 */
(function () {
    const SITEKEY = '0x4AAAAAAG0ldwLlzEj4L3Zm';
    let loadPromise = null;
    const widgets = new WeakMap(); // container -> Promise<{getToken, reset}>
    const states = new WeakMap();  // container -> state

    function loadScript() {
        if (window.turnstile) return Promise.resolve();
        if (!loadPromise) {
            loadPromise = new Promise((resolve, reject) => {
                // 必须用官方 onload 回调：script 的 onload 触发时 window.turnstile 可能还没就绪
                window.onStarlinkTurnstileLoad = () => resolve();
                const s = document.createElement('script');
                s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onStarlinkTurnstileLoad';
                s.async = true;
                s.onerror = () => { loadPromise = null; reject(new Error('turnstile script blocked')); };
                document.head.appendChild(s);
            });
        }
        return loadPromise;
    }

    // 等容器可见（有尺寸且 visibility 不是 hidden）再渲染，隐藏状态渲染会报 300010
    function waitVisible(container, timeoutMs) {
        return new Promise((resolve) => {
            const start = Date.now();
            (function check() {
                const rect = container.getBoundingClientRect();
                const style = getComputedStyle(container);
                if (rect.width > 0 && style.visibility !== 'hidden' && style.display !== 'none') return resolve(true);
                if (Date.now() - start > timeoutMs) return resolve(false);
                requestAnimationFrame(check);
            })();
        });
    }

    async function renderOnce(container, state) {
        await loadScript();
        await waitVisible(container, 1500);
        container.innerHTML = '';
        state.widgetId = window.turnstile.render(container, {
            sitekey: SITEKEY,
            appearance: 'always',
            retry: 'auto',
            'retry-interval': 3000,
            callback: (t) => { state.token = t; },
            'expired-callback': () => { state.token = ''; },
            'error-callback': (code) => {
                state.token = '';
                if (!state.retried) {
                    state.retried = true;
                    setTimeout(() => {
                        try { if (state.widgetId) window.turnstile.remove(state.widgetId); } catch (e) {}
                        renderOnce(container, state).catch(() => showRetry(container, state, code));
                    }, 800);
                } else {
                    showRetry(container, state, code);
                }
            }
        });
    }

    function showRetry(container, state, code) {
        container.innerHTML = '';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = '人机验证加载失败（' + code + '），点击重试';
        btn.style.cssText = 'padding:8px 14px;border:1px solid #e9ecef;border-radius:6px;background:#f8f9fa;cursor:pointer;font-size:13px;';
        btn.addEventListener('click', () => {
            state.retried = false;
            renderOnce(container, state).catch(() => showRetry(container, state, code));
        });
        container.appendChild(btn);
    }

    function render(container) {
        if (widgets.has(container)) return widgets.get(container);
        const state = { token: '', widgetId: null, retried: false };
        states.set(container, state);
        const promise = renderOnce(container, state).then(() => ({
            getToken: () => state.token,
            reset: () => {
                state.token = '';
                try { if (state.widgetId) window.turnstile.reset(state.widgetId); } catch (e) {}
            }
        })).catch((e) => {
            widgets.delete(container);
            showRetry(container, state, 'load');
            throw e;
        });
        widgets.set(container, promise);
        return promise;
    }

    window.StarlinkTurnstile = {
        render,
        getSubmitToken: () => {
            const box = document.getElementById('submitTurnstile');
            const state = box ? states.get(box) : null;
            return state ? state.token : '';
        }
    };
})();
