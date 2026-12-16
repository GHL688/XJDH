(function() {
    function initStatsSync() {
        const keys = ['uptime', 'onlineCount', 'todayCount', 'totalCount'];
        keys.forEach(key => {
            const desktopEl = document.getElementById(key);
            const mobileEl = document.getElementById('m-' + key);
            if (desktopEl && mobileEl) {
                mobileEl.textContent = desktopEl.textContent;
                const observer = new MutationObserver(() => {
                    mobileEl.textContent = desktopEl.textContent;
                });
                observer.observe(desktopEl, { childList: true, characterData: true, subtree: true });
            }
        });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initStatsSync);
    } else {
        initStatsSync();
    }
})();
