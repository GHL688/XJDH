/* theme.js - 带圆形扩散过渡的主题切换逻辑 */
class ThemeModule {
    constructor() {
        if (window.Starlink && window.Starlink.theme) return window.Starlink.theme;

        this.THEME_KEY = 'starlink_theme';
        this.DARK_CLASS = 'dark-mode';
        this.availableThemes = ['light', 'dark', 'auto'];
        this.currentTheme = null;
        this.themeToggleBtn = null;
        this.isInitialized = false;
        this.systemThemeQuery = null;
        this.systemThemeHandler = null;
        
        this._boundToggleTheme = this.toggleTheme.bind(this);
        this._boundSystemThemeHandler = null;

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
        if (savedTheme && this.availableThemes.includes(savedTheme)) {
            this.currentTheme = savedTheme;
        } else {
            this.currentTheme = 'auto';
        }
        this.applyTheme();
    }

    // 核心：判断某个主题状态实际是否为暗色
    getIsDark(themeState) {
        if (themeState === 'dark') return true;
        if (themeState === 'light') return false;
        if (themeState === 'auto') {
            return window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        return false;
    }

    applyTheme() {
        const htmlElement = document.documentElement;
        // 系统自动切换或无需动画时，保留柔和过渡
        htmlElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';

        const shouldBeDark = this.getIsDark(this.currentTheme);

        if (shouldBeDark) {
            htmlElement.classList.add(this.DARK_CLASS);
        } else {
            htmlElement.classList.remove(this.DARK_CLASS);
        }

        this.updateButtonIcon(shouldBeDark);
        localStorage.setItem(this.THEME_KEY, this.currentTheme);

        setTimeout(() => {
            htmlElement.style.transition = '';
        }, 300);
    }

    updateButtonIcon(isDark) {
        if (!this.themeToggleBtn) return;
        const icon = this.themeToggleBtn.querySelector('i');
        if (icon) {
            if (isDark) {
                icon.className = 'fas fa-sun';
            } else {
                icon.className = 'fas fa-moon';
            }
        }
        this.themeToggleBtn.setAttribute('aria-label', isDark ? '切换到亮色模式' : '切换到深色模式');
    }

    toggleTheme(e) {
        // 计算下一个状态
        let nextTheme = 'light';
        if (this.currentTheme === 'light') {
            nextTheme = 'dark';
        } else if (this.currentTheme === 'dark') {
            nextTheme = 'auto';
        } else if (this.currentTheme === 'auto') {
            nextTheme = 'light';
        }

        const currentIsDark = this.getIsDark(this.currentTheme);
        const nextIsDark = this.getIsDark(nextTheme);

        this.currentTheme = nextTheme;

        // 如果实际颜色没有变化（比如深色切到系统且系统为深色），直接静默应用
        if (currentIsDark === nextIsDark) {
            this.applyTheme();
            this.showThemeToast();
            return;
        }

        // 颜色反转，触发遮罩扩散动画
        this.performTransition(nextIsDark, e);
        this.showThemeToast();
    }

    performTransition(isDark, e) {
        let x, y;
        // 获取点击坐标
        if (e && e.clientX !== undefined) {
            x = e.clientX;
            y = e.clientY;
        } else {
            // 如果通过代码触发（没有 event），则默认从按钮中心扩散
            const rect = this.themeToggleBtn.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }

        // 计算最大扩散半径（勾股定理确保覆盖全屏）
        const maxRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        // 遮罩背景色：目标主题的底色
        const targetBg = isDark ? '#121212' : '#ffffff';

        // 创建遮罩层
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0; left: 0; width: 100vw; height: 100vh;
            z-index: 999999;
            background-color: ${targetBg};
            pointer-events: none;
            clip-path: circle(0px at ${x}px ${y}px);
            transition: clip-path 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        `;
        document.body.appendChild(overlay);

        // 强制浏览器重绘，确保过渡动画触发
        overlay.offsetHeight;

        // 扩散动画开始
        overlay.style.clipPath = `circle(${maxRadius}px at ${x}px ${y}px)`;

        // 动画进行到一半时（0.3s），底层的页面瞬间换色，此时被遮罩完全挡住
        setTimeout(() => {
            // 关掉全局过渡，避免和 clip-path 动画冲突导致闪烁
            document.documentElement.style.transition = 'none';
            
            if (isDark) {
                document.documentElement.classList.add(this.DARK_CLASS);
            } else {
                document.documentElement.classList.remove(this.DARK_CLASS);
            }
            this.updateButtonIcon(isDark);
            localStorage.setItem(this.THEME_KEY, this.currentTheme);
            
            // 触发自定义事件，方便其他模块响应
            document.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: this.currentTheme } }));
        }, 300);

        // 动画结束后清理
        setTimeout(() => {
            overlay.remove();
            document.documentElement.style.transition = '';
        }, 600);
    }

    showThemeToast() {
        const toast = window.Starlink?.toast || window.toast;
        if (toast && toast.show) {
            const themeName = this.currentTheme === 'auto' ? '跟随系统' : (this.currentTheme === 'dark' ? '深色模式' : '亮色模式');
            toast.show(`已切换至 ${themeName}`, 'info');
        }
    }

    bindEvents() {
        // 点击事件直接传参，获取鼠标/触控坐标
        this.themeToggleBtn.addEventListener('click', this._boundToggleTheme);
        
        if (window.matchMedia) {
            this.systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
            
            this._boundSystemThemeHandler = (e) => {
                // 只有在“跟随系统”模式下，且系统切换了颜色，才触发直接过渡
                if (this.currentTheme === 'auto') {
                    this.applyTheme();
                }
            };
            this.systemThemeQuery.addEventListener('change', this._boundSystemThemeHandler);
        }
    }

    destroy() {
        if (this.systemThemeQuery && this._boundSystemThemeHandler) {
            this.systemThemeQuery.removeEventListener('change', this._boundSystemThemeHandler);
            this.systemThemeQuery = null;
            this._boundSystemThemeHandler = null;
        }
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