const CACHE_NAME = 'starlink-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/assets/logo.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  
  // 后台页面和接口不缓存，直接走网络
  const url = new URL(e.request.url);
  if (url.pathname.includes('admin.html') || url.pathname.includes('/admin') || url.pathname.includes('/csp-report')) {
      return;
  }

  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});