/* 原位展开：记录最近点击位置，弹窗打开时把 transform-origin 设到点击处，
   关闭时沿同一 origin 缩回。只改 origin，不干预弹窗开关逻辑/Turnstile 渲染时机。 */
(function () {
    var last = null;
    document.addEventListener('pointerdown', function (e) {
        last = { x: e.clientX, y: e.clientY, t: Date.now() };
    }, true);
    function setOrigin(modal) {
        var content = modal.querySelector('.feedback-modal-content, .modal-content');
        if (!content) return;
        if (!last || Date.now() - last.t > 1500) { content.style.transformOrigin = '50% 50%'; return; }
        var r = content.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var ox = Math.min(100, Math.max(0, (last.x - r.left) / r.width * 100));
        var oy = Math.min(100, Math.max(0, (last.y - r.top) / r.height * 100));
        content.style.transformOrigin = ox + '% ' + oy + '%';
    }
    function watch() {
        document.querySelectorAll('.feedback-modal, .search-modal').forEach(function (modal) {
            new MutationObserver(function () {
                if (modal.classList.contains('active')) setOrigin(modal);
            }).observe(modal, { attributes: true, attributeFilter: ['class'] });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
    else watch();
})();
