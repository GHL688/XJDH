const CACHE_NAME = 'starlink-static-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/assets/logo.png'
];

// 安装时缓存基础静态资源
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
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

// 拦截网络请求：只对静态资源做缓存，API 请求直接放行
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  
  // 排除 API 请求和跨域请求，直接交给浏览器处理
  if (url.pathname.startsWith('/api/') || url.hostname !== self.location.hostname) {
    return;
  }
  
  // 静态资源：网络优先，失败回退到缓存
  if (e.request.method === 'GET') {
    e.respondWith(
      fetch(e.request).catch(() => caches.match(e.request))
    );
  }
});