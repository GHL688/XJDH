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
            this.currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        this.applyThemeImmediate();
    }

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

        // 稍微多算一点，确保哪怕最边缘的角也能完全盖住
        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        ) + 10;

        if (document.startViewTransition) {
            // 冻结全局过渡动画，彻底杜绝子元素重绘干扰
            document.documentElement.classList.add('is-theme-transitioning');
            
            // 通过 CSS 变量锁定层级
            if (nextIsDark) {
                document.documentElement.style.setProperty('--vt-old-z', '1');
                document.documentElement.style.setProperty('--vt-new-z', '2');
            } else {
                document.documentElement.style.setProperty('--vt-old-z', '2');
                document.documentElement.style.setProperty('--vt-new-z', '1');
            }

            const transition = document.startViewTransition(() => {
                this.applyThemeImmediate();
            });

            transition.ready.then(() => {
                if (nextIsDark) {
                    // 变深色：新画面扩散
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
                    // 变亮色：旧画面收缩（注意这里收缩到 0.5px 而不是 0px，防止边缘抗锯齿闪烁）
                    document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(${endRadius}px at ${x}px ${y}px)`,
                                `circle(0.5px at ${x}px ${y}px)`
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

            transition.finished.finally(() => {
                // 核心防闪烁：延迟释放状态，等浏览器把底层的亮色图层完全绘制完毕后再解锁
                setTimeout(() => {
                    document.documentElement.classList.remove('is-theme-transitioning');
                    document.documentElement.style.removeProperty('--vt-old-z');
                    document.documentElement.style.removeProperty('--vt-new-z');
                }, 150); 
            });
        } else {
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