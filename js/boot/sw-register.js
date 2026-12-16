if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then(registration => {
            registration.onupdatefound = () => {
                const installingWorker = registration.installing;
                if (installingWorker == null) return;
                installingWorker.onstatechange = () => {
                    if (installingWorker.state === 'installed') {
                        if (navigator.serviceWorker.controller) {
                            if (window.toast && typeof window.toast.show === 'function') {
                                window.toast.show('🌟 发现新版本，刷新页面即可体验', 'info', 5000);
                            }
                        }
                    }
                };
            };
        });
    });
}
