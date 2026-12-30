(function () {
  try {
    var saved = localStorage.getItem('starlink_theme');
    var isDark = saved === 'dark' || saved === 'light' ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isDark) document.documentElement.classList.add('dark', 'dark-mode');
    document.addEventListener('DOMContentLoaded', function () {
      document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content', isDark ? '#121212' : '#ffffff')});
    });
  } catch (e) {}
  // 白屏自愈：8 秒未挂载（多为旧 SW 缓存指向已删 chunk）则清 SW/缓存重载一次
  setTimeout(function () {
    if (window.__xjdhMounted) return;
    try {
      if (sessionStorage.getItem('xjdh_heal')) return;
      sessionStorage.setItem('xjdh_heal', '1');
    } catch (e) { return; }
    var done = function () { location.reload(); };
    var jobs = [];
    if ('serviceWorker' in navigator) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
    if ('caches' in window) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }));
    Promise.all(jobs).then(done, done);
  }, 8000);
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      var swShown = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (swShown) return; swShown = true;
        var bar = document.createElement('button');
        bar.textContent = '新版本已就绪，点击刷新';
        bar.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:100001;background:#5578f2;color:#fff;border:none;border-radius:999px;padding:8px 18px;font-size:13px;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer';
        bar.onclick = function () { location.reload(); };
        document.body.appendChild(bar);
        setTimeout(function () { bar.remove(); }, 15000);
      });
    }
  } catch (e) {}
})();
