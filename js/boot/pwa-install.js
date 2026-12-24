// PWA 安装入口：浏览器判定可安装时才显示侧栏按钮
(function () {
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    var btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = '';
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    var btn = document.getElementById('pwaInstallBtn');
    if (btn) btn.style.display = 'none';
  });
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('pwaInstallBtn');
    if (!btn) return;
    if (deferred) btn.style.display = '';
    btn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; btn.style.display = 'none'; });
    });
  });
})();
