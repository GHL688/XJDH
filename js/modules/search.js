/* search.js - 修复搜索联想词竞态条件与接口硬编码 */
class NewSearchModule {
    constructor() {
        if (window.Starlink && window.Starlink.search) return window.Starlink.search;
        
        // 国内直连有效的引擎组合；谷歌国内打不开已移除
        this.engines = [
            { key: 'bing',     label: '必应',   url: 'https://cn.bing.com/search?q=', icon: 'fab fa-microsoft' },
            { key: 'baidu',    label: '百度',   url: 'https://www.baidu.com/s?wd=', icon: 'fas fa-paw' },
            { key: 'sogou',    label: '搜狗',   url: 'https://www.sogou.com/web?query=', icon: 'fas fa-magnifying-glass' },
            { key: '360',      label: '360',    url: 'https://www.so.com/s?q=', icon: 'fas fa-shield-alt' },
            { key: 'douyin',   label: '抖音',   url: 'https://www.douyin.com/search/', icon: 'fas fa-music' },
            { key: 'bilibili', label: 'B站',    url: 'https://search.bilibili.com/all?keyword=', icon: 'fab fa-bilibili' }
        ];
        this.currentEngine = this.loadSetting('currentEngine2', 'bing');
        // 老用户存的引擎可能已下线（如 google），兜底迁移到必应
        if (!this.engines.some(e => e.key === this.currentEngine)) {
            this.currentEngine = 'bing';
            this.saveSetting('currentEngine2', 'bing');
        }
        this.history = this.loadSetting('searchHistory2', []);
        this.maxHistory = 20;

        this.modal = document.getElementById('searchModal');
        this.input = document.getElementById('searchInput');
        this.triggerBtn = document.getElementById('engineTriggerBtn');
        this.engineIcon = document.getElementById('engineIcon');
        this.dropdown = document.getElementById('engineDropdown');
        this.suggestionsContainer = document.getElementById('suggestions');
        this.historyList = document.getElementById('historyList');
        this.historyPanel = document.getElementById('historyPanel');
        this.clearHistoryBtn = document.getElementById('clearHistory');

        this.isOpen = false;
        this.suggestTimer = null;
        this.suggestAbortController = null;

        this.updateModalPosition = this.updateModalPosition.bind(this);
        this.handleResize = this.handleResize.bind(this);
        this.isResizeListenerAdded = false;

        if (this.modal) {
            this.renderDropdown();
            this.renderHistory();
            this.updateTriggerIcon();
            this.bindEvents();

            if (this.input) {
                this.input.addEventListener('input', () => this.showSuggestions());
                this.input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') this.submitSearch();
                });
            }

            const searchSubmit = this.modal.querySelector('.search-submit-btn');
            if (searchSubmit) searchSubmit.addEventListener('click', () => this.submitSearch());
        }
        
        if (window.Starlink) window.Starlink.search = this;
        window.newSearchModule = this;
    }

    // 统一走 Storage 类；首次迁移时保留旧 localStorage key，防止多 tab 并发覆盖
    loadSetting(key, def) {
        if (typeof Storage !== 'undefined') {
            if (Storage.has(key)) return Storage.get(key, def);
            // 兼容旧版本：直接写在 localStorage 的 key
            try {
                const raw = localStorage.getItem(key);
                if (raw !== null) {
                    const parsed = JSON.parse(raw);
                    Storage.set(key, parsed);
                    return parsed;
                }
            } catch {}
            return def;
        }
        // Storage 未加载时兜底
        try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : def; } catch { return def; }
    }

    saveSetting(key, value) {
        if (typeof Storage !== 'undefined') {
            Storage.set(key, value);
        } else {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
        }
    }

    renderDropdown() {
        if (!this.dropdown) return;
        this.dropdown.innerHTML = this.engines.map(eng =>
            `<div class="engine-dropdown-item${eng.key === this.currentEngine ? ' active' : ''}" data-key="${eng.key}">
                <i class="${eng.icon}"></i> ${Utils.escapeHtml(eng.label)}
            </div>`
        ).join('');
    }

    renderHistory() {
        if (!this.historyList) return;
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<div class="history-empty">暂无搜索记录</div>';
            return;
        }
        this.historyList.innerHTML = this.history.map(q =>
            `<div class="history-item">
                <span class="history-text">${Utils.escapeHtml(q)}</span>
                <i class="fas fa-times delete-history"></i>
            </div>`
        ).join('');

        this.historyList.querySelectorAll('.history-text').forEach(el => {
            el.addEventListener('click', () => {
                this.input.value = el.textContent;
                this.submitSearch();
            });
        });
        this.historyList.querySelectorAll('.delete-history').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                const text = el.parentNode.querySelector('.history-text').textContent;
                this.removeHistory(text);
            });
        });
    }

    removeHistory(query) {
        this.history = this.history.filter(q => q !== query);
        this.saveSetting('searchHistory2', this.history);
        this.renderHistory();
    }

    updateTriggerIcon() {
        const eng = this.engines.find(e => e.key === this.currentEngine);
        if (this.engineIcon && eng) this.engineIcon.className = eng.icon;
    }

    bindEvents() {
        this.modal.addEventListener('click', (e) => { if (e.target === this.modal) this.hide(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.isOpen) this.hide(); });
        if (this.triggerBtn) this.triggerBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleDropdown(); });
        if (this.dropdown) {
            this.dropdown.addEventListener('click', (e) => {
                const item = e.target.closest('.engine-dropdown-item');
                if (item) { this.setEngine(item.dataset.key); this.closeDropdown(); }
            });
        }
        if (this.clearHistoryBtn) {
            this.clearHistoryBtn.addEventListener('click', () => {
                this.history = [];
                this.saveSetting('searchHistory2', []);
                this.renderHistory();
            });
        }
        document.addEventListener('click', (e) => {
            if (this.dropdown && this.dropdown.classList.contains('active') && e.target !== this.triggerBtn) this.closeDropdown();
        });
    }

    updateModalPosition() {
        if (!this.modal) return;
        const navbar = document.querySelector('.navbar');
        const navbarHeight = navbar ? navbar.offsetHeight : 60;
        const wallpaperSec = document.querySelector('.wallpaper-section');
        let extraGap = 0;
        if (wallpaperSec) {
            const style = window.getComputedStyle(wallpaperSec);
            const paddingTop = parseFloat(style.paddingTop);
            if (!isNaN(paddingTop)) extraGap = paddingTop;
        }
        const topPos = navbarHeight + extraGap;
        const modalContent = this.modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.top = `${topPos}px`;
        }
    }

    positionDropdown() {
        if (!this.triggerBtn || !this.dropdown || !this.modal) return;
        const contentEl = this.modal.querySelector('.modal-content');
        if (!contentEl) return;

        const triggerRect = this.triggerBtn.getBoundingClientRect();
        const contentRect = contentEl.getBoundingClientRect();
        const cs = window.getComputedStyle(contentEl);
        const borderLeft = parseFloat(cs.borderLeftWidth) || 0;
        const borderTop  = parseFloat(cs.borderTopWidth)  || 0;

        this.dropdown.style.top  = `${triggerRect.bottom - contentRect.top  - borderTop  + 6}px`;
        this.dropdown.style.left = `${triggerRect.left   - contentRect.left - borderLeft}px`;
    }

    handleResize() {
        if (this.isOpen) {
            this.updateModalPosition();
            if (this.dropdown && this.dropdown.classList.contains('active')) {
                this.positionDropdown();
            }
        }
    }

    toggle() { this.isOpen ? this.hide() : this.show(); }

    show() {
        if (!this.modal || this.isOpen) return;
        this.updateModalPosition();
        if (!this.isResizeListenerAdded) {
            window.addEventListener('resize', this.handleResize);
            this.isResizeListenerAdded = true;
        }
        if (window.Starlink?.sidebar && typeof window.Starlink.sidebar.isVisible === 'function' && window.Starlink.sidebar.isVisible()) {
            window.Starlink.sidebar.hide();
        } else if (window.sidebar && typeof window.sidebar.isVisible === 'function' && window.sidebar.isVisible()) {
            window.sidebar.hide();
        }
        this.modal.classList.add('active');
        this.isOpen = true;
        this.input.value = '';
        this.input.focus();
        this.renderHistory();
        this.clearSuggestions();
        this.closeDropdown();
        if (window.Starlink?.app) window.Starlink.app.registerModal(this);
        else if (window.app) window.app.registerModal(this);
    }

    hide() {
        if (!this.modal || !this.isOpen) return;
        this.modal.classList.remove('active');
        this.isOpen = false;
        this.clearSuggestions();
        this.closeDropdown();
        
        if (this.suggestTimer) {
            clearTimeout(this.suggestTimer);
            this.suggestTimer = null;
        }

        if (this.suggestAbortController) {
            this.suggestAbortController.abort();
            this.suggestAbortController = null;
        }

        if (this.isResizeListenerAdded) {
            window.removeEventListener('resize', this.handleResize);
            this.isResizeListenerAdded = false;
        }
        if (window.Starlink?.app) window.Starlink.app.unregisterModal(this);
        else if (window.app) window.app.unregisterModal(this);
    }

    setEngine(key) {
        this.currentEngine = key;
        this.saveSetting('currentEngine2', key);
        this.updateTriggerIcon();
        this.renderDropdown();
    }

    toggleDropdown() { this.dropdown.classList.contains('active') ? this.closeDropdown() : this.openDropdown(); }

    openDropdown() {
        if (!this.dropdown) return;
        this.positionDropdown();
        this.dropdown.classList.add('active');
    }

    closeDropdown() { this.dropdown.classList.remove('active'); }

    submitSearch() {
        const query = this.input.value.trim();
        if (!query) return;
        const eng = this.engines.find(e => e.key === this.currentEngine) || this.engines[0];
        window.open(eng.url + encodeURIComponent(query), '_blank');
        this.history = [query, ...this.history.filter(q => q !== query)].slice(0, this.maxHistory);
        this.saveSetting('searchHistory2', this.history);
        this.hide();
    }

    async fetchSuggestions(type, query, signal) {
        const apiBase = Utils.getApiBase();
        try {
            // 走 Utils.safeFetch 加超时保护；signal 透传支持 abort
            const resp = await Utils.safeFetch(
                `${apiBase}/search/${type}?q=${encodeURIComponent(query)}`,
                { signal, timeout: 8000 }
            );
            const data = await resp.json();
            return data.code === 200 && Array.isArray(data.data) ? data.data : [];
        } catch (e) {
            if (e.name === 'AbortError') throw e;
            return [];
        }
    }

    // 百度联想 JSONP：国内直连快；后端 apihz 上游常需3-8秒只作兜底
    fetchBaiduSuggestions(query) {
        return new Promise(resolve => {
            const cb = '__xjdhSuggest' + Date.now() + Math.floor(Math.random() * 1e6);
            const script = document.createElement('script');
            let done = false;
            const finish = words => {
                if (done) return; done = true;
                delete window[cb]; script.remove();
                resolve(Array.isArray(words) ? words.filter(w => typeof w === 'string' && w.trim()).slice(0, 10) : []);
            };
            window[cb] = data => finish(data && data.s);
            script.charset = 'gb2312';
            script.src = 'https://suggestion.baidu.com/su?wd=' + encodeURIComponent(query) + '&cb=' + cb;
            script.onerror = () => finish([]);
            setTimeout(() => finish([]), 3000);
            document.head.appendChild(script);
        });
    }

    showSuggestions() {
        const q = this.input.value.trim();
        if (this.historyPanel) this.historyPanel.style.display = q ? 'none' : '';
        if (!q) { this.clearSuggestions(); return; }
        clearTimeout(this.suggestTimer);
        
        this.suggestTimer = setTimeout(async () => {
            if (this.suggestAbortController) {
                this.suggestAbortController.abort();
            }
            this.suggestAbortController = new AbortController();
            const signal = this.suggestAbortController.signal;

            // 联想先到先显示，相关搜索慢就后补，不再等两个都回来
            let words = [];
            try {
                words = await this.fetchBaiduSuggestions(q);
                if (!words.length && !signal.aborted) words = await this.fetchSuggestions('suggest', q, signal);
                if (signal.aborted || this.input.value.trim() !== q) return;
                if (words.length) this.renderAllSuggestions(words, []);
            } catch (e) {
                if (e.name === 'AbortError') return;
            }
            try {
                const related = await this.fetchSuggestions('related', q, signal);
                if (signal.aborted || this.input.value.trim() !== q) return;
                if (words.length || related.length) this.renderAllSuggestions(words, related);
            } catch (e) {
                if (e.name === 'AbortError') return;
            } finally {
                if (this.suggestAbortController && this.suggestAbortController.signal === signal) this.suggestAbortController = null;
            }
        }, 200);
    }

    renderAllSuggestions(words, related) {
        if (!this.suggestionsContainer) return;
        let html = '';
        if (words && words.length > 0) {
            html += words.map(w => `<div class="suggestion-item">${Utils.escapeHtml(w)}</div>`).join('');
        }
        if (related && related.length > 0) {
            html += '<div style="text-align:center;color:var(--text-secondary);font-size:11px;padding:10px 0 6px;letter-spacing:1px;opacity:0.8;">— 相关搜索 —</div>';
            html += related.map(r => `<div class="suggestion-item related-item">${Utils.escapeHtml(r)}</div>`).join('');
        }
        this.suggestionsContainer.innerHTML = html;
        this.suggestionsContainer.classList.add('active');
        this.suggestionsContainer.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                this.input.value = item.textContent;
                this.clearSuggestions();
                this.submitSearch();
            });
        });
    }

    clearSuggestions() {
        if (this.suggestionsContainer) {
            this.suggestionsContainer.innerHTML = '';
            this.suggestionsContainer.classList.remove('active');
        }
    }
}

if (document.readyState !== 'loading') {
    if (!window.Starlink) window.Starlink = {};
    if (!window.Starlink.search) {
        window.Starlink.search = new NewSearchModule();
    }
    window.newSearchModule = window.Starlink.search;
} else {
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.Starlink) window.Starlink = {};
        if (!window.Starlink.search) {
            window.Starlink.search = new NewSearchModule();
        }
        window.newSearchModule = window.Starlink.search;
    });
}