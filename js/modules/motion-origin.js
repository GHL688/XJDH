/* 统一动效：所有弹窗原位展开 + 所有切换流体高亮。
   只设 transform-origin / 滑动底色，不干预弹窗开关逻辑与 Turnstile 渲染时机。 */
(function () {
    var last = null;
    document.addEventListener('pointerdown', function (e) {
        last = { x: e.clientX, y: e.clientY, t: Date.now() };
        /* 弹窗已在 DOM 时提前设 origin，赶在展开动画开始前 */
        document.querySelectorAll(CONTENT_SEL).forEach(setOrigin);
    }, true);

    /* ---------- 原位展开：全部弹窗 ---------- */
    var CONTENT_SEL = [
        '.feedback-modal-content', '.search-modal .modal-content',
        '.announcement-modal-container', '.weather-modal-content',
        '.about-modal-content', '.donate-modal-content',
        '.city-prompt-content', '.report-confirm-content'
    ].join(',');
    function setOrigin(content) {
        if (!last || Date.now() - last.t > 5000) return;
        var r = content.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var ox = Math.min(100, Math.max(0, (last.x - r.left) / r.width * 100));
        var oy = Math.min(100, Math.max(0, (last.y - r.top) / r.height * 100));
        content.style.transformOrigin = ox + '% ' + oy + '%';
    }
    /* 懒加载弹窗（公告/天气/关于/捐赠）打开时才进 DOM 或改 class/style，统一监听 */
    function watchModals() {
        new MutationObserver(function (muts) {
            muts.forEach(function (m) {
                var el = m.target;
                if (el.nodeType !== 1) return;
                if (el.matches && el.matches(CONTENT_SEL)) setOrigin(el);
                if (el.querySelectorAll) el.querySelectorAll(CONTENT_SEL).forEach(setOrigin);
            });
        }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }

    /* ---------- 流体高亮：全部切换 ---------- */
    /* 分类 level1/level2 已有 nav-indicator 滑动（motion.css），这里补音乐标签与搜索引擎下拉 */
    function fluidGroup(container, itemSel) {
        if (!container || container.dataset.fluid) return;
        container.dataset.fluid = '1';
        var pill = document.createElement('span');
        pill.className = 'fluid-pill';
        container.appendChild(pill);
        function move(animate) {
            var active = container.querySelector(itemSel + '.active');
            if (!active || !active.offsetWidth) { pill.style.opacity = '0'; return; }
            if (!animate) pill.style.transition = 'none';
            pill.style.opacity = '1';
            pill.style.width = active.offsetWidth + 'px';
            pill.style.height = active.offsetHeight + 'px';
            pill.style.transform = 'translate(' + active.offsetLeft + 'px,' + active.offsetTop + 'px)';
            if (!animate) requestAnimationFrame(function () { pill.style.transition = ''; });
        }
        new MutationObserver(function () { move(true); })
            .observe(container, { attributes: true, subtree: true, attributeFilter: ['class'] });
        window.addEventListener('resize', function () { move(false); });
        move(false);
        /* 下拉展开时尺寸才可测，展开后补定位 */
        container.addEventListener('transitionend', function () { move(false); });
        document.addEventListener('pointerdown', function () {
            setTimeout(function () { move(false); }, 50);
        }, true);
    }
    function init() {
        watchModals();
        document.querySelectorAll('.bottom-tabs').forEach(function (c) { fluidGroup(c, '.tab-btn'); });
        document.querySelectorAll('.engine-dropdown').forEach(function (c) { fluidGroup(c, '.engine-dropdown-item'); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
