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

            // 监听所有输入框的 focus 事件（事件委托）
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

            // 使用 visualViewport API 监听视口变化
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

            // 监听窗口大小变化（备用）
            window.addEventListener('resize', () => {
                if (this.activeInput && window.innerHeight < 600) {
                    this.scrollToInput(this.activeInput);
                }
            });
        }

        handleFocus(input) {
            // 延迟执行，等待键盘弹出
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

                    // 修复：正确计算键盘高度，若键盘已弹出（高度大于 150px）
                    if (keyboardHeight > 150) {
                        // 计算目标滚动位置，确保输入框在可视区域内偏上的位置
                        const visualTop = window.scrollY + (window.visualViewport ? window.visualViewport.offsetTop : 0);
                        const targetY = visualTop + rect.top - 80; // 留出 80px 的顶部间距
                        
                        window.scrollTo({
                            top: Math.max(0, targetY),
                            behavior: 'smooth'
                        });
                    }
                } catch (e) {
                    // 降级：简单滚动到元素
                    try {
                        input.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    } catch (_) {}
                }
                this.scrollTimeout = null;
            });
        }

        // 手动触发滚动（供外部调用）
        scrollToActiveInput() {
            if (this.activeInput) {
                this.scrollToInput(this.activeInput);
            }
        }
    }

    // 初始化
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
   ⭐ 浏览器底部工具栏高度监听（星聚笔记 / 访问排行榜 共用）
   ============================================================ */
(function() {
    'use strict';

    if (!window.visualViewport) return;

    const vv = window.visualViewport;
    const root = document.documentElement;
    let rafId = null;
    let lastInset = -1;

    // 需要联动计算底部遮挡高度的模态框 ID 列表
    const TARGET_MODAL_IDS = ['notebookModal', 'rankModal'];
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

            // 底部被工具栏 / 键盘遮挡的高度
            let bottomInset = layoutHeight - visualHeight - vvOffsetTop;
            if (!isFinite(bottomInset) || bottomInset < 0) bottomInset = 0;

            // 抖动过滤：变化小于 1px 不触发写入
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