/* keyboard-adapter.js - 移动端键盘遮挡修复 + 浏览器底部工具栏高度计算 */
(function() {
    'use strict';

    class KeyboardAdapter {
        constructor() {
            this.initialized = false;
            this.activeInput = null;
            this.scrollTimeout = null;
            this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            this.init();
        }

        init() {
            if (!this.isMobile || this.initialized) return;
            this.initialized = true;

            document.addEventListener('focusin', (e) => {
                const target = e.target;
                if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
                    this.activeInput = target;
                    this.handleFocus(target);
                }
            });

            document.addEventListener('focusout', () => {
                this.activeInput = null;
                if (this.scrollTimeout) {
                    cancelAnimationFrame(this.scrollTimeout);
                    this.scrollTimeout = null;
                }
            });

            if (window.visualViewport) {
                window.visualViewport.addEventListener('resize', () => {
                    if (this.activeInput) {
                        this.scrollToInput(this.activeInput);
                    }
                });
                window.visualViewport.addEventListener('scroll', () => {
                    if (this.activeInput) {
                        this.scrollToInput(this.activeInput);
                    }
                });
            }

            window.addEventListener('resize', () => {
                if (this.activeInput && window.innerHeight < 600) {
                    this.scrollToInput(this.activeInput);
                }
            });
        }

        handleFocus(input) {
            setTimeout(() => {
                this.scrollToInput(input);
            }, 300);
        }

        scrollToInput(input) {
            if (!input) return;
            if (this.scrollTimeout) {
                cancelAnimationFrame(this.scrollTimeout);
                this.scrollTimeout = null;
            }

            this.scrollTimeout = requestAnimationFrame(() => {
                try {
                    const rect = input.getBoundingClientRect();
                    const visualHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
                    const layoutHeight = window.innerHeight;
                    const keyboardHeight = layoutHeight - visualHeight;

                    if (keyboardHeight > 150) {
                        const visualTop = window.scrollY + (window.visualViewport ? window.visualViewport.offsetTop : 0);
                        const targetY = visualTop + rect.top - 80;

                        window.scrollTo({
                            top: Math.max(0, targetY),
                            behavior: 'smooth'
                        });
                    }
                } catch (e) {
                    try {
                        input.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    } catch (_) {}
                }
                this.scrollTimeout = null;
            });
        }

        scrollToActiveInput() {
            if (this.activeInput) {
                this.scrollToInput(this.activeInput);
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            if (!window.Starlink) window.Starlink = {};
            if (!window.Starlink.keyboardAdapter) {
                window.Starlink.keyboardAdapter = new KeyboardAdapter();
            }
        });
    } else {
        if (!window.Starlink) window.Starlink = {};
        if (!window.Starlink.keyboardAdapter) {
            window.Starlink.keyboardAdapter = new KeyboardAdapter();
        }
    }

})();

/* ============================================================
   ⭐ 浏览器底部工具栏高度监听（星聚笔记 / 访问排行榜 / 侧滑栏 共用）
   ============================================================ */
(function() {
    'use strict';

    if (!window.visualViewport) return;

    const vv = window.visualViewport;
    const root = document.documentElement;
    let rafId = null;
    let lastInset = -1;

    // 需要联动计算底部遮挡高度的面板 ID 列表（侧滑栏也纳入）
    const TARGET_MODAL_IDS = ['notebookModal', 'rankModal', 'sidebar'];
    const targetModals = TARGET_MODAL_IDS
        .map(id => document.getElementById(id))
        .filter(Boolean);

    if (targetModals.length === 0) return;

    const computeBottomInset = () => {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
            rafId = null;

            const layoutHeight = Math.max(
                window.innerHeight || 0,
                root.clientHeight || 0
            );
            const visualHeight = vv.height || 0;
            const vvOffsetTop = vv.offsetTop || 0;

            let bottomInset = layoutHeight - visualHeight - vvOffsetTop;
            if (!isFinite(bottomInset) || bottomInset < 0) bottomInset = 0;

            if (Math.abs(bottomInset - lastInset) < 1) return;
            lastInset = bottomInset;

            root.style.setProperty('--browser-bottom-inset', bottomInset + 'px');
        });
    };

    const resetBottomInset = () => {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        lastInset = -1;
        root.style.setProperty('--browser-bottom-inset', '0px');
    };

    const isAnyTargetOpen = () => targetModals.some(m => m.classList.contains('active'));

    const syncInset = () => {
        if (isAnyTargetOpen()) {
            computeBottomInset();
        } else {
            resetBottomInset();
        }
    };

    targetModals.forEach(modal => {
        const observer = new MutationObserver(syncInset);
        observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
    });

    if (isAnyTargetOpen()) {
        computeBottomInset();
    }

    vv.addEventListener('resize', computeBottomInset);
    vv.addEventListener('scroll', computeBottomInset, { passive: true });
    window.addEventListener('orientationchange', () => {
        setTimeout(syncInset, 300);
    });
})();