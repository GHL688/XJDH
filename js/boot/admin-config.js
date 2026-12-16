(function() {
    const apiBase = (window.APP_CONFIG && window.APP_CONFIG.API_BASE) || (() => {
        const hostname = window.location.hostname;
        const protocol = window.location.protocol;
        if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:8787';
        if (hostname.includes('.pages.dev')) {
            const projectName = hostname.replace('.pages.dev', '');
            return `https://api-${projectName}.pages.dev`;
        }
        return `${protocol}//${hostname}/api`;
    })();
    window.ADMIN_API_BASE = apiBase;
})();
