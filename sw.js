/* sw.js - 工业级缓存与离线支持 */
const CACHE_VERSION = 'v1.0.3'; // 版本号更新，强制覆盖旧缓存
const STATIC_CACHE = `starlink-static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `starlink-dynamic-${CACHE_VERSION}`;

const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/manifest.json',
    '/css/style.css',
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
    '/css/responsive.css',
    '/js/main.js',
    '/js/utils.js',
    '/js/constants.js',
    '/js/storage.js',
    '/js/toast.js',
    '/js/error-handler.js',
    '/js/modules/navigation.js',
    '/js/modules/greeting.js',
    '/js/modules/wallpaper.js',
    '/js/modules/search.js',
    '/js/modules/weather.js',
    '/js/modules/about.js',
    '/js/modules/theme.js',
    '/js/components/sidebar.js',
    '/js/components/navbar.js',
    '/assets/logo.png',
    '/assets/logo.webp'
];

// 安装事件：预缓存核心资源（容错版）
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            console.log('[SW] 正在预缓存核心资源...');
            // 使用 allSettled 防止单个文件 404 导致整个 SW 安装失败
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

// 激活事件：清理旧版本缓存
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

// 拦截请求策略
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // 1. 忽略 API 请求、后台请求、第三方请求，直接走网络
    if (
        request.method !== 'GET' ||
        url.pathname.includes('admin.html') || 
        url.pathname.includes('/admin') || 
        url.pathname.includes('/csp-report') ||
        url.hostname.includes('api.') ||
        url.origin !== self.location.origin 
    ) {
        return;
    }

    // 2. 针对 HTML 页面：网络优先（保证发版立刻生效），断网回退缓存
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

    // 3. 针对图片等资源：缓存优先，后台静默更新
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

    // 4. 针对 JS / CSS 等：Cache-First，后台拉取最新文件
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

// 监听来自主线程的消息
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});