const CACHE_NAME = 'starlink-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/assets/logo.png'
];

// 安装时缓存基础资源
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 激活时清理旧缓存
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

// 拦截网络请求：网络优先，失败回退到缓存
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  
  // 后台页面不缓存，直接走网络
  const url = new URL(e.request.url);
  if (url.pathname.includes('admin.html') || url.pathname.includes('/admin')) {
      return;
  }

  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});