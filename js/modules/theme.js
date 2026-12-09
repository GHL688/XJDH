/* theme.js - 适配多端设备，修复滚动后圆心错位问题 */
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

        // ===== 核心修复：使用文档绝对坐标，兼容各个端滚动后的场景 =====
        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        
        if (this.themeToggleBtn) {
            const rect = this.themeToggleBtn.getBoundingClientRect();
            // 必须加上 scrollX / scrollY，将其转换为文档绝对坐标，否则滚动后圆心会飞走
            x = rect.left + rect.width / 2 + window.scrollX;
            y = rect.top + rect.height / 2 + window.scrollY;
        } else if (e && e.clientX !== undefined && e.clientX !== 0) {
            x = e.clientX + window.scrollX;
            y = e.clientY + window.scrollY;
        }

        // 计算圆的扩散半径：必须覆盖当前视口的所有边角
        // 视口在文档中的坐标范围是 [scrollX, scrollX + innerWidth]
        const maxDistanceX = Math.max(x - window.scrollX, window.scrollX + window.innerWidth - x);
        const maxDistanceY = Math.max(y - window.scrollY, window.scrollY + window.innerHeight - y);
        const endRadius = Math.hypot(maxDistanceX, maxDistanceY);
        // ========================================================

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (document.startViewTransition && !prefersReducedMotion) {
            document.documentElement.classList.add('is-theme-transitioning');

            const transition = document.startViewTransition(() => {
                this.applyThemeImmediate(false);
            });

            transition.ready.then(() => {
                // 1. 使用极柔和的对称正弦曲线 (Sine In-Out)
                // 2. 去掉 blur，仅使用纯净的圆形裁剪
                // 3. 时长延长到 800ms，给眼睛更多反应时间
                document.documentElement.animate(
                    {
                        clipPath: [
                            `circle(0px at ${x}px ${y}px)`,
                            `circle(${endRadius}px at ${x}px ${y}px)`
                        ]
                    },
                    {
                        duration: 800,
                        easing: 'cubic-bezier(0.37, 0, 0.63, 1)', // Sine In-Out，起步慢，中段稳，收尾柔
                        pseudoElement: '::view-transition-new(root)'
                    }
                );

                // 旧图做极其轻微的变暗处理，配合“收回”的错觉
                document.documentElement.animate(
                    {
                        opacity: [1, 0.9]
                    },
                    {
                        duration: 800,
                        easing: 'cubic-bezier(0.37, 0, 0.63, 1)',
                        pseudoElement: '::view-transition-old(root)'
                    }
                );
            });

            transition.finished.finally(() => {
                document.documentElement.classList.remove('is-theme-transitioning');
                this.isSwitching = false;
            });
        } else {
            // 降级处理：针对不支持 View Transitions API 的设备（如旧版 Safari、部分移动端浏览器）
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