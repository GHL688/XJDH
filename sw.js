/* sw.js - 工业级缓存与离线支持 */
const CACHE_VERSION = 'v1.0.38';
const STATIC_CACHE = `starlink-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `starlink-dynamic-${CACHE_VERSION}`;

const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/manifest.json',
    '/css/boot.css',
    '/css/style.css',
    '/css/responsive.css',
    '/css/modules/navbar.css',
    '/css/modules/sidebar.css',
    '/css/modules/navigation.css',
    '/css/modules/wallpaper.css',
    '/css/modules/greeting.css',
    '/css/modules/about.css',
    '/css/modules/search.css',
    '/css/modules/weather.css',
    '/css/modules/stats.css',
    '/css/modules/compact-tags.css',
    '/css/modules/announcement.css',
    '/css/modules/comment.css',
    '/css/modules/motion.css',
    '/css/xfyy1/music-player.css',
    '/js/boot/theme-init.js',
    '/js/boot/sw-register.js',
    '/js/boot/app-config.js',
    '/js/boot/scroll-progress.js',
    '/js/boot/stats-sync.js',
    '/js/boot/cookie-consent.js',
    '/js/boot/rank.js',
    '/js/constants.js',
    '/js/utils.js',
    '/js/toast.js',
    '/js/error-handler.js',
    '/js/storage.js',
    '/js/main.js',
    '/js/partner.js',
    '/js/components/navbar.js',
    '/js/components/sidebar.js',
    '/js/modules/navigation.js',
    '/js/modules/greeting.js',
    '/js/modules/wallpaper.js',
    '/js/modules/search.js',
    '/js/modules/weather.js',
    '/js/modules/about.js',
    '/js/modules/theme.js',
    '/js/modules/announcement.js',
    '/js/modules/stats.js',
    '/js/modules/compact-tags.js',
    '/js/modules/comment.js',
    '/js/modules/submit.js',
    '/js/modules/turnstile.js',
    '/js/modules/keyboard-adapter.js',
    '/js/xfyy/cache-manager.js',
    '/js/xfyy/lyric-parser.js',
    '/js/xfyy/plugin-manager.js',
    '/js/xfyy/music-player.js',
    '/js/xfyy/music-main.js',
    '/data/local-music-data.js',
    '/assets/logo-512.webp'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            return Promise.allSettled(
                ASSETS_TO_CACHE.map(url => {
                    return cache.add(url).catch(err => {
                        console.warn('[SW] 预缓存失败:', url, err);
                    });
                })
            );
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                        console.log('[SW] 清理旧缓存:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // 精确匹配 admin 路径，避免误伤其他资源
    if (
        request.method !== 'GET' ||
        url.pathname === '/admin.html' ||
        url.pathname.startsWith('/admin/') ||
        url.pathname.startsWith('/api/') ||
        url.pathname === '/csp-report' ||
        url.origin !== self.location.origin 
    ) {
        return; // 直接走网络
    }

    const acceptHeader = request.headers.get('accept');
    if (request.mode === 'navigate' || (acceptHeader && acceptHeader.includes('text/html'))) {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    const responseClone = networkResponse.clone();
                    caches.open(STATIC_CACHE).then((cache) => {
                        cache.put(request, responseClone);
                    });
                    return networkResponse;
                })
                .catch(() => caches.match(request).then(cached => cached || caches.match('/index.html')))
        );
        return;
    }

    if (request.destination === 'image') {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                const fetchPromise = fetch(request).then((networkResponse) => {
                    caches.open(DYNAMIC_CACHE).then((cache) => {
                        cache.put(request, networkResponse.clone());
                    });
                    return networkResponse;
                }).catch(() => null);
                return cachedResponse || fetchPromise;
            })
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((cachedResponse) => {
            const fetchPromise = fetch(request).then((networkResponse) => {
                caches.open(STATIC_CACHE).then((cache) => {
                    cache.put(request, networkResponse.clone());
                });
                return networkResponse;
            }).catch(() => null);
            return cachedResponse || fetchPromise;
        })
    );
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});