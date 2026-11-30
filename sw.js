const CACHE_NAME = 'starlink-static-v1';
const ASSETS = ['/', '/index.html', '/assets/logo.png'];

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
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  
  // 核心安全策略：只要是请求你的 API 域名，或者任何跨域请求，直接放行，不经过缓存层
  if (url.hostname === 'api.xjdh688.ccwu.cc' || url.hostname !== self.location.hostname) {
    return;
  }
  
  // 静态资源：网络优先，失败回退到缓存
  if (e.request.method === 'GET') {
    e.respondWith(
      fetch(e.request).catch(() => caches.match(e.request))
    );
  }
});