/* theme.js - 使用 View Transitions API 实现原生圆形扩散与收缩 */
class ThemeModule {
    constructor() {
        if (window.Starlink && window.Starlink.theme) return window.Starlink.theme;

        this.THEME_KEY = 'starlink_theme';
        this.DARK_CLASS = 'dark-mode';
        this.currentTheme = null;
        this.themeToggleBtn = null;
        this.isInitialized = false;
        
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
        this.isInitialized = true;
    }

    loadThemePreference() {
        const savedTheme = localStorage.getItem(this.THEME_KEY);
        if (savedTheme === 'dark' || savedTheme === 'light') {
            this.currentTheme = savedTheme;
        } else {
            // 默认根据系统
            this.currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        this.applyThemeImmediate();
    }

    // 初始应用（无动画）
    applyThemeImmediate() {
        if (this.currentTheme === 'dark') {
            document.documentElement.classList.add(this.DARK_CLASS);
        } else {
            document.documentElement.classList.remove(this.DARK_CLASS);
        }
        this.updateButtonIcon(this.currentTheme === 'dark');
        localStorage.setItem(this.THEME_KEY, this.currentTheme);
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
        const isDark = this.currentTheme === 'dark';
        this.currentTheme = isDark ? 'light' : 'dark';
        const nextIsDark = this.currentTheme === 'dark';

        // 获取点击坐标 (如果是键盘触发等无事件，则回退到按钮中心)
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

        // 计算点击位置到屏幕最远角的半径
        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        // 核心逻辑：如果浏览器支持 View Transitions API（Chrome/Edge/Opera 等均已支持）
        if (document.startViewTransition) {
            // 如果是切回亮色，给 html 加个 reverse 标记，以便 CSS 控制层级实现“收缩”
            if (!nextIsDark) {
                document.documentElement.classList.add('is-theme-reverse');
            } else {
                document.documentElement.classList.remove('is-theme-reverse');
            }

            const transition = document.startViewTransition(() => {
                // 这个回调里只更新 DOM 状态，浏览器会自动截取前后画面做对比
                this.applyThemeImmediate();
            });

            transition.ready.then(() => {
                if (nextIsDark) {
                    // 切换到深色：新画面从圆心扩散
                    document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(0px at ${x}px ${y}px)`,
                                `circle(${endRadius}px at ${x}px ${y}px)`
                            ]
                        },
                        {
                            duration: 500,
                            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                            pseudoElement: '::view-transition-new(root)'
                        }
                    );
                } else {
                    // 切换到亮色：旧画面（深色）向圆心收缩消失
                    document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(${endRadius}px at ${x}px ${y}px)`,
                                `circle(0px at ${x}px ${y}px)`
                            ]
                        },
                        {
                            duration: 500,
                            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
                            pseudoElement: '::view-transition-old(root)'
                        }
                    );
                }
            });

            // 动画结束后清理标记
            transition.finished.finally(() => {
                document.documentElement.classList.remove('is-theme-reverse');
            });
        } else {
            // 降级方案：浏览器不支持 API（如老版本 Safari），直接无动画瞬切
            this.applyThemeImmediate();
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