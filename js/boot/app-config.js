(function() {
    let apiBase = '';
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        apiBase = 'http://localhost:8787';
    } else if (hostname.includes('.pages.dev')) {
        const projectName = hostname.replace('.pages.dev', '');
        apiBase = `https://api-${projectName}.pages.dev`;
    } else {
        apiBase = `${protocol}//${hostname}/api`;
    }
    
    window.APP_CONFIG = {
        API_BASE: apiBase,
        TWIKOO_ENV_ID: 'https://pl688.ccwu.cc'
    };
    window.Starlink = window.Starlink || {};
})();
