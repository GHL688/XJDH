/* theme.js - 专业优化版 */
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
            // 只有当用户没有手动锁定主题时，才跟随系统变化
            if (!localStorage.getItem(this.THEME_KEY)) {
                this.currentTheme = e.matches ? 'dark' : 'light';
                this.applyThemeImmediate(false); // 系统切换时不使用炫酷动画，平滑过渡即可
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
        
        // 如果是用户手动切换，记录到 localStorage；如果是跟随系统，则不记录
        if (isUserTriggered) {
            localStorage.setItem(this.THEME_KEY, this.currentTheme);
        }
    }

    updateMetaThemeColor(isDark) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) {
            // 深色模式：#121212，浅色模式：#ffffff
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

        // 强制记录用户的选择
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

        // 检查用户是否偏好减少动效 (无障碍适配)
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // 如果支持 View Transitions 且用户不排斥动画
        if (document.startViewTransition && !prefersReducedMotion) {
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
                        duration: 500, // 稍微缩短到 500ms，感觉更干脆
                        easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                        pseudoElement: '::view-transition-new(root)'
                    }
                );
            });

            transition.finished.finally(() => {
                document.documentElement.classList.remove('is-theme-transitioning');
                this.isSwitching = false;
            });
        } else {
            // 降级方案：不支持 View Transitions 或用户偏好减少动效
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
            // 移除监听器，这里为了安全直接重新赋值 null 即可（因为没保存引用）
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