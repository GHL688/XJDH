/* theme.js - 专业丝滑版 */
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

        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        if (e && e.clientX !== undefined) {
            x = e.clientX;
            y = e.clientY;
        } else if (this.themeToggleBtn) {
            const rect = this.themeToggleBtn.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }

        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (document.startViewTransition && !prefersReducedMotion) {
            document.documentElement.classList.add('is-theme-transitioning');

            const transition = document.startViewTransition(() => {
                this.applyThemeImmediate(false);
            });

            transition.ready.then(() => {
                // 优化点 1：修改了缓动曲线，使用类似 iOS 原生极其平滑的 cubic-bezier
                // 优化点 2：时长从 500 延长到 700，过程更舒缓
                // 优化点 3：添加了 filter 的模糊效果，像是在“聚焦”
                document.documentElement.animate(
                    {
                        clipPath: [
                            `circle(0px at ${x}px ${y}px)`,
                            `circle(${endRadius}px at ${x}px ${y}px)`
                        ],
                        filter: ['blur(2px)', 'blur(0px)'] 
                    },
                    {
                        duration: 700,
                        easing: 'cubic-bezier(0.16, 1, 0.3, 1)', // 丝滑减速曲线，没有生硬的回弹
                        pseudoElement: '::view-transition-new(root)'
                    }
                );

                // 让旧页面稍微有一点变暗的退场感
                document.documentElement.animate(
                    {
                        opacity: [1, 0.8]
                    },
                    {
                        duration: 700,
                        easing: 'ease-out',
                        pseudoElement: '::view-transition-old(root)'
                    }
                );
            });

            transition.finished.finally(() => {
                document.documentElement.classList.remove('is-theme-transitioning');
                this.isSwitching = false;
            });
        } else {
            document.documentElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
            this.applyThemeImmediate(false);
            setTimeout(() => {
                document.documentElement.style.transition = '';
                this.isSwitching = false;
            }, 350);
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