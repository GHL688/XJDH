/* theme.js - 适配多端设备，增加动画容错防止卡死，修复滚轮后扩散中心异常 */
class ThemeModule {
    constructor() {
        if (window.Starlink && window.Starlink.theme) return window.Starlink.theme;
        this.THEME_KEY = 'starlink_theme';
        this.DARK_CLASS = 'dark-mode';
        this.currentTheme = null;
        this.themeToggleBtn = null;
        this.isInitialized = false;
        this.isSwitching = false;
        this.systemMediaQuery = null;

        this._boundToggleTheme = this.toggleTheme.bind(this);
        if (window.Starlink) window.Starlink.theme = this;
        window.themeModule = this;
    }

    init() {
        if (this.isInitialized) return;
        this.themeToggleBtn = document.getElementById('themeToggleBtn');
        if (!this.themeToggleBtn) return;
        this.loadThemePreference();
        this.bindEvents();
        this.listenSystemThemeChange();
        this.isInitialized = true;
    }

    loadThemePreference() {
        const savedTheme = localStorage.getItem(this.THEME_KEY);
        if (savedTheme === 'dark' || savedTheme === 'light') {
            this.currentTheme = savedTheme;
        } else {
            this.currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        this.applyThemeImmediate();
    }

    listenSystemThemeChange() {
        this.systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        this.systemMediaQuery.addEventListener('change', (e) => {
            if (!localStorage.getItem(this.THEME_KEY)) {
                this.currentTheme = e.matches ? 'dark' : 'light';
                this.applyThemeImmediate(false);
            }
        });
    }

    applyThemeImmediate(isUserTriggered = false) {
        const isDark = this.currentTheme === 'dark';
        if (isDark) {
            document.documentElement.classList.add(this.DARK_CLASS);
        } else {
            document.documentElement.classList.remove(this.DARK_CLASS);
        }
        
        this.updateButtonIcon(isDark);
        this.updateMetaThemeColor(isDark);
        
        if (isUserTriggered) {
            localStorage.setItem(this.THEME_KEY, this.currentTheme);
        }
    }

    updateMetaThemeColor(isDark) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            meta.setAttribute('content', isDark ? '#121212' : '#ffffff');
        }
    }

    updateButtonIcon(isDark) {
        if (!this.themeToggleBtn) return;
        const icon = this.themeToggleBtn.querySelector('i');
        if (icon) {
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
        this.themeToggleBtn.setAttribute('aria-label', isDark ? '切换到亮色模式' : '切换到深色模式');
    }

    toggleTheme(e) {
        if (this.isSwitching) return;
        this.isSwitching = true;

        const isDark = this.currentTheme === 'dark';
        this.currentTheme = isDark ? 'light' : 'dark';
        const nextIsDark = this.currentTheme === 'dark';

        localStorage.setItem(this.THEME_KEY, this.currentTheme);

        // 修复：扩散圆心坐标完全基于视口（Viewport）计算，不能加上 scrollX/scrollY
        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        
        if (this.themeToggleBtn) {
            const rect = this.themeToggleBtn.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        } else if (e && e.clientX !== undefined && e.clientX !== 0) {
            x = e.clientX;
            y = e.clientY;
        }

        // 修复：结束半径也基于视口计算，确保能覆盖整个屏幕
        const maxDistanceX = Math.max(x, window.innerWidth - x);
        const maxDistanceY = Math.max(y, window.innerHeight - y);
        const endRadius = Math.hypot(maxDistanceX, maxDistanceY);

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (document.startViewTransition && !prefersReducedMotion) {
            try {
                document.documentElement.classList.add('is-theme-transitioning');

                const transition = document.startViewTransition(() => {
                    this.applyThemeImmediate(false);
                });

                transition.ready.then(() => {
                    document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(0px at ${x}px ${y}px)`,
                                `circle(${endRadius}px at ${x}px ${y}px)`
                            ]
                        },
                        {
                            duration: 800,
                            easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
                            pseudoElement: '::view-transition-new(root)'
                        }
                    );

                    document.documentElement.animate(
                        { opacity: [1, 0.9] },
                        {
                            duration: 800,
                            easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
                            pseudoElement: '::view-transition-old(root)'
                        }
                    );
                }).catch(err => {
                    console.warn('View Transition 动画失败', err);
                });

                transition.finished.finally(() => {
                    document.documentElement.classList.remove('is-theme-transitioning');
                    this.isSwitching = false;
                }).catch(() => {
                    this.isSwitching = false;
                });
            } catch (error) {
                console.warn('View Transitions API 异常', error);
                this.applyThemeImmediate(false);
                this.isSwitching = false;
            }
        } else {
            // 降级方案
            document.documentElement.style.transition = 'background-color 0.4s ease, color 0.4s ease';
            this.applyThemeImmediate(false);
            setTimeout(() => {
                document.documentElement.style.transition = '';
                this.isSwitching = false;
            }, 400);
        }

        const toast = window.Starlink?.toast || window.toast;
        if (toast && toast.show) {
            toast.show(`已切换至 ${nextIsDark ? '深色模式' : '亮色模式'}`, 'info');
        }
    }

    bindEvents() {
        this.themeToggleBtn.addEventListener('click', this._boundToggleTheme);
    }

    destroy() {
        if (this.themeToggleBtn) {
            this.themeToggleBtn.removeEventListener('click', this._boundToggleTheme);
        }
        if (this.systemMediaQuery) {
            this.systemMediaQuery = null;
        }
        this.isInitialized = false;
    }
}

if (!window.Starlink) window.Starlink = {};
if (!window.Starlink.theme) {
    window.Starlink.theme = new ThemeModule();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => window.Starlink.theme.init());
    } else {
        window.Starlink.theme.init();
    }
}
window.themeModule = window.Starlink.theme;