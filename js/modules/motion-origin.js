/* 统一动效：所有弹窗原位展开 + 所有切换流体高亮。
   性能原则：不监听全页 class 变化、不在每次点击时遍历/量尺寸，
   只盯弹窗根元素自身的 class，懒加载弹窗只看 body 直接子节点增删。 */
(function () {
    var last = null;
    document.addEventListener('pointerdown', function (e) {
        last = { x: e.clientX, y: e.clientY, t: Date.now() };
    }, { capture: true, passive: true });

    /* ---------- 原位展开：全部弹窗 ---------- */
    var CONTENT_SEL = [
        '.feedback-modal-content', '.search-modal .modal-content',
        '.announcement-modal-container', '.weather-modal-content',
        '.about-modal-content', '.donate-modal-content',
        '.city-prompt-content', '.report-confirm-content'
    ].join(',');
    var ROOT_SEL = [
        '.feedback-modal', '.search-modal', '.announcement-modal-simple',
        '.weather-modal-card', '.about-modal', '.donate-modal',
        '.city-prompt-modal', '.report-confirm-modal'
    ].join(',');
    function setOrigin(content) {
        if (!last || Date.now() - last.t > 5000) return;
        var r = content.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var ox = Math.round(Math.min(100, Math.max(0, (last.x - r.left) / r.width * 100)));
        var oy = Math.round(Math.min(100, Math.max(0, (last.y - r.top) / r.height * 100)));
        var val = ox + '% ' + oy + '%';
        if (content.style.transformOrigin !== val) content.style.transformOrigin = val;
    }
    var rootObserver = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
            var root = muts[i].target;
            if (!root.classList || !root.classList.contains('active')) continue;
            var content = root.querySelector(CONTENT_SEL);
            if (content) setOrigin(content);
        }
    });
    function watchRoot(root) {
        if (!root || root.dataset.motionWatched) return;
        root.dataset.motionWatched = '1';
        rootObserver.observe(root, { attributes: true, attributeFilter: ['class'] });
        /* 懒加载弹窗插入时就预设 origin，等 active 再设过渡已开始、来不及 */
        var content = root.querySelector(CONTENT_SEL);
        if (content) setOrigin(content);
    }
    function watchModals() {
        document.querySelectorAll(ROOT_SEL).forEach(watchRoot);
        /* 懒加载弹窗插入 body 时补盯；只看直接子节点，不扫子树 */
        new MutationObserver(function (muts) {
            for (var i = 0; i < muts.length; i++) {
                var added = muts[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    var node = added[j];
                    if (node.nodeType !== 1) continue;
                    if (node.matches && node.matches(ROOT_SEL)) watchRoot(node);
                    else if (node.querySelector) {
                        var inner = node.querySelector(ROOT_SEL);
                        if (inner) watchRoot(inner);
                    }
                }
            }
        }).observe(document.body, { childList: true });
    }

    /* ---------- 流体高亮：全部切换 ---------- */
    function fluidGroup(container, itemSel) {
        if (!container || container.dataset.fluid) return;
        container.dataset.fluid = '1';
        var pill = document.createElement('span');
        pill.className = 'fluid-pill';
        container.appendChild(pill);
        var lastGeo = '';
        function move(animate) {
            var active = container.querySelector(itemSel + '.active');
            if (!active || !active.offsetWidth) {
                if (pill.style.opacity !== '0') pill.style.opacity = '0';
                lastGeo = '';
                return;
            }
            var geo = active.offsetWidth + 'x' + active.offsetHeight +
                '@' + active.offsetLeft + ',' + active.offsetTop;
            if (geo === lastGeo && pill.style.opacity === '1') return;
            lastGeo = geo;
            if (!animate) pill.style.transition = 'none';
            pill.style.opacity = '1';
            pill.style.width = active.offsetWidth + 'px';
            pill.style.height = active.offsetHeight + 'px';
            pill.style.transform = 'translate(' + active.offsetLeft + 'px,' + active.offsetTop + 'px)';
            if (!animate) requestAnimationFrame(function () { pill.style.transition = ''; });
        }
        var moveQueued = false;
        function queueMove() {
            if (moveQueued) return;
            moveQueued = true;
            requestAnimationFrame(function () { moveQueued = false; move(true); });
        }
        /* 只盯组内 class（元素很少），回调合并到一帧 */
        new MutationObserver(queueMove)
            .observe(container, { attributes: true, subtree: true, attributeFilter: ['class'] });
        var resizeQueued = false;
        window.addEventListener('resize', function () {
            if (resizeQueued) return;
            resizeQueued = true;
            requestAnimationFrame(function () { resizeQueued = false; move(false); });
        }, { passive: true });
        move(false);
    }
    function init() {
        watchModals();
        document.querySelectorAll('.bottom-tabs').forEach(function (c) { fluidGroup(c, '.tab-btn'); });
        document.querySelectorAll('.engine-dropdown').forEach(function (c) { fluidGroup(c, '.engine-dropdown-item'); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
