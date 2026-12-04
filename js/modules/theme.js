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

        if (document.startViewTransition) {
            document.documentElement.classList.add('is-theme-transitioning');
            document.documentElement.style.setProperty('--mx', x + 'px');
            document.documentElement.style.setProperty('--my', y + 'px');

            const transition = document.startViewTransition(() => {
                this.applyThemeImmediate();
            });

            transition.finished.finally(() => {
                document.documentElement.classList.remove('is-theme-transitioning');
                document.documentElement.style.removeProperty('--mx');
                document.documentElement.style.removeProperty('--my');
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
