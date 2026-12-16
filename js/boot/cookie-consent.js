(function() {
    'use strict';
    const CONSENT_KEY = 'cookie_consent';
    const CONSENT_VALUE = 'accepted';

    function hasConsented() {
        try { return localStorage.getItem(CONSENT_KEY) === CONSENT_VALUE; } catch { return false; }
    }

    function setConsented() {
        try {
            localStorage.setItem(CONSENT_KEY, CONSENT_VALUE);
            const expiry = new Date();
            expiry.setDate(expiry.getDate() + 365);
            document.cookie = CONSENT_KEY + '=' + CONSENT_VALUE + '; expires=' + expiry.toUTCString() + '; path=/; SameSite=Lax';
        } catch(e) {}
    }

    function rejectConsent() {
        try {
            localStorage.setItem(CONSENT_KEY, 'rejected');
            document.cookie = CONSENT_KEY + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        } catch(e) {}
    }

    function createBanner() {
        if (hasConsented()) return;
        try {
            if (localStorage.getItem(CONSENT_KEY) === 'rejected') return;
        } catch(e) {}

        const banner = document.createElement('div');
        banner.id = 'cookieBanner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', 'Cookie 使用声明');
        banner.style.cssText = `
            position: fixed; bottom: 0; left: 0; right: 0; z-index: 99999;
            background: var(--bg-card, #ffffff); border-top: 1px solid var(--border-color, #e0e0e0);
            box-shadow: 0 -4px 20px rgba(0,0,0,0.08);
            padding: 14px 20px; transform: translateY(100%);
            transition: transform 0.4s cubic-bezier(0.2, 0.9, 0.4, 1.1);
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            font-size: 13px; line-height: 1.5;
            color: var(--text-primary, #1e293b);
        `;

        banner.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;max-width:1100px;margin:0 auto;">
                <div style="display:flex;align-items:flex-start;gap:10px;justify-content:center;text-align:left;width:100%;">
                    <span style="font-size:22px;flex-shrink:0;line-height:1.5;">🍪</span>
                    <span style="font-size:13px;color:var(--text-secondary, #475569);text-align:left;line-height:1.6;word-break:break-word;flex:1;">
                        我们以Cookie为您打造流畅舒心的浏览体验，详情可参考
                        <a href="/pages/others/privacy-terms.html" style="color:var(--primary-color,#4361ee);text-decoration:none;font-weight:500;" target="_blank">隐私政策与用户协议</a>。
                    </span>
                </div>
                <div style="display:flex;justify-content:space-between;width:100%;gap:12px;">
                    <button class="cookie-reject-btn" style="padding:6px 20px;border:1px solid var(--border-color,#e0e0e0);border-radius:8px;background:transparent;color:var(--text-secondary,#6c757d);cursor:pointer;font-size:13px;transition:all 0.2s;font-family:inherit;flex-shrink:0;">拒绝</button>
                    <button class="cookie-accept-btn" style="padding:6px 20px;border:none;border-radius:8px;background:var(--primary-color,#4361ee);color:#fff;cursor:pointer;font-size:13px;font-weight:500;transition:all 0.2s;font-family:inherit;flex-shrink:0;">接受</button>
                </div>
            </div>
        `;
        document.body.appendChild(banner);

        const acceptBtn = banner.querySelector('.cookie-accept-btn');
        const rejectBtn = banner.querySelector('.cookie-reject-btn');

        const accept = function() {
            setConsented();
            banner.style.transform = 'translateY(100%)';
            setTimeout(function() { if (banner.parentNode) banner.parentNode.removeChild(banner); }, 400);
            if (window.toast) window.toast.show('✅ 已接受 Cookie 使用', 'success', 2000);
        };

        const reject = function() {
            rejectConsent();
            banner.style.transform = 'translateY(100%)';
            setTimeout(function() { if (banner.parentNode) banner.parentNode.removeChild(banner); }, 400);
            if (window.toast) window.toast.show('已拒绝 Cookie，部分功能可能受限', 'info', 3000);
        };

        acceptBtn.addEventListener('click', accept);
        rejectBtn.addEventListener('click', reject);

        acceptBtn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); accept(); }
        });
        rejectBtn.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reject(); }
        });

        requestAnimationFrame(function() {
            banner.style.transform = 'translateY(0)';
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createBanner);
    } else {
        createBanner();
    }
})();
