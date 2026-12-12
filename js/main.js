/* main.js */
class App {
    constructor() {
        this.components = {};
        this.modules = {};
        this.activeModals = [];
        this.isInitialized = false;
        this.lastWeatherUpdate = null;
        this.notebookModalHideRef = null;
        this._cleanupErrorHandler = null;
        this._storageListenerBound = false;
        this._navPollingTimer = null;
        this._isDestroyed = false;
        this._errorOverlayShown = false;
        this.audioCtx = null;
        
        // 保存绑定后的函数引用，方便统一解绑
        this._boundStorageChange = this.handleStorageChange.bind(this);
        this._boundNavRefreshRequested = this.refreshNavigationIfReady.bind(this);
        this._boundVisibilityChange = this.handleVisibilityChange.bind(this);
        this._boundBeforeUnload = this.handleBeforeUnload.bind(this);
        this._lastRefreshMark = '';

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => { this.init(); });
        } else {
            this.init();
        }
    }

    setupGlobalErrorHandling() {
        return;
    }

    showErrorFallback(message = '页面加载失败，请刷新重试') {
        if (this._errorOverlayShown || document.getElementById('error-fallback-overlay')) return;

        const container = document.querySelector('.main-content');
        if (!container) return;

        this._errorOverlayShown = true;
        const overlay = document.createElement('div');
        overlay.id = 'error-fallback-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: var(--bg-primary, #ffffff);
            z-index: 99999;
            padding: 20px;
            text-align: center;
        `;
        overlay.innerHTML = `
            <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
            <h2 style="font-size: 18px; margin-bottom: 8px; color: var(--text-primary, #1e293b);">${Utils.escapeHtml(message)}</h2>
            <p style="font-size: 13px; color: var(--text-secondary, #64748b); margin-bottom: 20px;">请检查网络连接后刷新页面</p>
            <button onclick="window.location.reload()" style="
                padding: 10px 24px;
                background: var(--primary-color, #4361ee);
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                cursor: pointer;
            ">刷新页面</button>
        `;
        document.body.appendChild(overlay);
    }

    hideErrorFallback() {
        const overlay = document.getElementById('error-fallback-overlay');
        if (overlay) overlay.remove();
        this._errorOverlayShown = false;
    }

    async loadNotebookData() {
        const listEl = document.getElementById('notebook-list');
        if (!listEl) return;
        listEl.innerHTML = '<div class="skeleton-notebook-item"></div>'.repeat(5);

        try {
            const apiBase = Utils.getApiBase();
            const response = await Utils.safeFetch(`${apiBase}/notebook`, { timeout: 8000 });
            const data = await response.json();
            const items = data.items || [];
            if (items.length === 0) {
                listEl.innerHTML = '<div class="empty">暂无笔记记录<br><small style="color:#999">请稍后刷新页面或联系管理员</small></div>';
                return;
            }
            items.sort((a, b) => a.numid - b.numid);
            const html = items.map(item => {
                const title = Utils.escapeHtml((item.title || '').trim());
                const time = Utils.escapeHtml(item.time || '--');
                const words = Utils.escapeHtml((item.words || '').trim()).replace(/\n/g, '<br>');
                const numid = item.numid;
                return `
                    <div class="notebook-item">
                        <div class="notebook-header">
                            <span class="notebook-id">#${numid}</span>
                            <span class="notebook-time"><i class="far fa-calendar-alt"></i> ${time}</span>
                        </div>
                        <div class="notebook-title">${title}</div>
                        <div class="notebook-content">${words}</div>
                    </div>
                `;
            }).join('');
            listEl.innerHTML = html;
        } catch (error) {
            console.error('加载星聚笔记失败:', error);
            listEl.innerHTML = `<div class="error">加载失败：${Utils.escapeHtml(error.message)}<br><small>可尝试刷新页面</small></div>`;
        }
    }

    showNotebookModal() {
        const modalEl = document.getElementById('notebookModal');
        if (!modalEl) return;
        if (!this.notebookModalHideRef) {
            this.notebookModalHideRef = {
                hide: () => this.hideNotebookModal(),
                isVisible: () => modalEl.classList.contains('active')
            };
        }
        this.registerModal(this.notebookModalHideRef);
        modalEl.classList.add('active');
        this.loadNotebookData();
    }

    hideNotebookModal() {
        const modalEl = document.getElementById('notebookModal');
        if (!modalEl) return;
        modalEl.classList.remove('active');
        const onTransitionEnd = () => {
            modalEl.removeEventListener('transitionend', onTransitionEnd);
            if (this.notebookModalHideRef) {
                this.unregisterModal(this.notebookModalHideRef);
            }
        };
        modalEl.addEventListener('transitionend', onTransitionEnd, { once: true });
        setTimeout(onTransitionEnd, 400);
    }

    initNotebookModalEvents() {
        const modal = document.getElementById('notebookModal');
        const closeBtn = modal?.querySelector('.feedback-modal-close');
        if (!modal) return;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.hideNotebookModal();
        });
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideNotebookModal());
        }
    }

    initImageFallbackHandler() {
        document.addEventListener('error', (e) => {
            const img = e.target;
            if (img.tagName !== 'IMG' || !img.classList.contains('js-img-fallback')) return;
            e.preventDefault();
            const fbType = img.dataset.fallbackType;
            const parent = img.parentElement;
            img.classList.remove('js-img-fallback');
            if (fbType === 'hideAndShowIcon') {
                img.style.display = 'none';
                if (parent && !parent.querySelector('.js-fallback-icon')) {
                    const iconClass = img.dataset.fallbackIconClass || 'fas fa-rocket';
                    const icon = document.createElement('i');
                    icon.className = `${iconClass} js-fallback-icon`;
                    parent.appendChild(icon);
                }
            } else if (fbType === 'defaultAvatar') {
                const defaultSvg = img.dataset.defaultSvg || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiM0QTVGOTkiLz4KPHBhdGggZD0iTTQwIDQ0QzQ2LjYyODQgNDQgNTIgMzguNjI4NCA1MiAzMkM1MiAyNS4zNzE2IDQ2LjYyODQgMjAgNDAgMjBDMzMuMzcxNiAyMCAyOCAyNS4zNzE2IDI4IDMyQzI4IDM4LjYyODQgMzMuMzcxNiA0NCA0MCA0NFoiIGZpbGw9IndoaXRlIi8+CjxwYXRoIGQ9Ik00MCA1MEMzMCA1MCAxNiA1NCAxNiA2NFY4MEg2NFY1NkM2NCA1NCA1MCA1MCA0MCA1MFoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=';
                img.src = defaultSvg;
            } else if (fbType === 'icon') {
                if (!parent.querySelector('i.fa-link')) {
                    img.style.display = 'none';
                    const icon = document.createElement('i');
                    icon.className = 'fas fa-link';
                    parent.appendChild(icon);
                }
            }
        }, true);
    }

    initServiceWorkerMessageListener() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', (event) => {
                if (event.data && event.data.type === 'NAV_UPDATED') {
                    if (window.optimizedNavigation && typeof window.optimizedNavigation.refreshCurrentSubcategory === 'function') {
                        window.optimizedNavigation.refreshCurrentSubcategory();
                    } else {
                        setTimeout(() => {
                            if (!document.hidden) window.location.reload();
                        }, 3000);
                    }
                }
            });
        }
    }

    setupNavRefreshListener() {
        if (this._storageListenerBound) return;
        this._storageListenerBound = true;

        window.addEventListener('storage', this._boundStorageChange);
        document.addEventListener('navRefreshRequested', this._boundNavRefreshRequested);
        document.addEventListener('visibilitychange', this._boundVisibilityChange);
        window.addEventListener('beforeunload', this._boundBeforeUnload);

        this._lastRefreshMark = localStorage.getItem('nav_refresh_required') || '';
        this._navPollingTimer = setInterval(() => {
            if (document.hidden) return;
            const currentMark = localStorage.getItem('nav_refresh_required') || '';
            if (currentMark !== this._lastRefreshMark && currentMark) {
                this._lastRefreshMark = currentMark;
                this.refreshNavigationIfReady();
            }
        }, 10000);
    }

    handleStorageChange(e) {
        if (e.key === 'nav_refresh_required' && e.newValue) {
            this.refreshNavigationIfReady();
        }
    }

    handleVisibilityChange() {
        if (document.hidden) {
            if (this._navPollingTimer) {
                clearInterval(this._navPollingTimer);
                this._navPollingTimer = null;
            }
        } else {
            const currentMark = localStorage.getItem('nav_refresh_required') || '';
            if (currentMark !== this._lastRefreshMark && currentMark) {
                this._lastRefreshMark = currentMark;
                this.refreshNavigationIfReady();
            }
            if (!this._navPollingTimer) {
                this._navPollingTimer = setInterval(() => {
                    if (document.hidden) return;
                    const mark = localStorage.getItem('nav_refresh_required') || '';
                    if (mark !== this._lastRefreshMark && mark) {
                        this._lastRefreshMark = mark;
                        this.refreshNavigationIfReady();
                    }
                }, 10000);
            }
        }
    }

    handleBeforeUnload() {
        if (this._navPollingTimer) {
            clearInterval(this._navPollingTimer);
            this._navPollingTimer = null;
        }
    }

    refreshNavigationIfReady() {
        if (window.optimizedNavigation && typeof window.optimizedNavigation.refreshCurrentSubcategory === 'function') {
            window.optimizedNavigation.refreshCurrentSubcategory().catch(err => {
                console.warn('[App] 刷新导航失败:', err);
            });
        } else {
            setTimeout(() => {
                if (window.optimizedNavigation && typeof window.optimizedNavigation.refreshCurrentSubcategory === 'function') {
                    window.optimizedNavigation.refreshCurrentSubcategory().catch(err => {
                        console.warn('[App] 延迟刷新导航失败:', err);
                    });
                } else {
                    if (!document.hidden) window.location.reload();
                }
            }, 1500);
        }
    }

    initPartnerModule() {
        if (!window.Starlink) window.Starlink = {};
        if (!window.Starlink.partner) {
            let retryCount = 0;
            const maxRetries = 10;
            const checkPartner = () => {
                if (typeof PartnerModule !== 'undefined') {
                    window.Starlink.partner = new PartnerModule();
                } else if (retryCount < maxRetries) {
                    retryCount++;
                    setTimeout(checkPartner, 200);
                } else {
                    console.warn('[App] PartnerModule 加载失败，已重试', maxRetries, '次');
                }
            };
            checkPartner();
        }
        window.partnerModule = window.Starlink.partner;
    }

    init() {
        if (this.isInitialized || this._isDestroyed) return;

        this.setupGlobalErrorHandling();

        try {
            this.initImageFallbackHandler();
            this.initStorage();
            this.initCoreComponents();
            this.initModules();
            this.initDependentComponents();
            this.setupGlobalEvents();
            this.initNotebookModalEvents();
            this.initFloatingButtonsEffect();
            this.initServiceWorkerMessageListener();
            this.setupNavRefreshListener();
            this.initPartnerModule();
            this.initLogoEasterEgg(); 

            this.isInitialized = true;
            this.hideErrorFallback();

            window.showNotebookModal = this.showNotebookModal.bind(this);
            window.hideNotebookModal = this.hideNotebookModal.bind(this);
        } catch (error) {
            console.error('[App] 初始化失败:', error);
            this.showErrorFallback('应用初始化失败，请刷新重试');
            this.isInitialized = true;
        }
    }

    initLogoEasterEgg() {
        const brandLogo = document.querySelector('.nav-brand');
        if (!brandLogo) return;

        let isConfettiLoaded = false;
        let isFiring = false;

        brandLogo.style.cursor = 'pointer';

        brandLogo.addEventListener('click', async (e) => {
            e.preventDefault(); 
            
            if (isFiring) return;
            isFiring = true;
            setTimeout(() => { isFiring = false; }, 1000); 

            this.playCannonSound();

            if (!isConfettiLoaded) {
                try {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js';
                        script.onload = resolve;
                        script.onerror = reject;
                        document.head.appendChild(script);
                    });
                    isConfettiLoaded = true;
                } catch (err) {
                    console.error('彩蛋加载失败:', err);
                    return;
                }
            }

            if (typeof window.confetti === 'function') {
                this.fireConfetti();
            }
        });
    }

    playCannonSound() {
        try {
            if (!this.audioCtx) {
                this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }

            const ctx = this.audioCtx;
            const now = ctx.currentTime;

            const punchOsc = ctx.createOscillator();
            const punchGain = ctx.createGain();
            
            punchOsc.type = 'sine';
            punchOsc.frequency.setValueAtTime(180, now);
            punchOsc.frequency.exponentialRampToValueAtTime(30, now + 0.15);
            
            punchGain.gain.setValueAtTime(0, now);
            punchGain.gain.linearRampToValueAtTime(0.8, now + 0.01);
            punchGain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            
            punchOsc.connect(punchGain);
            punchGain.connect(ctx.destination);
            punchOsc.start(now);
            punchOsc.stop(now + 0.2);

            const bufferSize = ctx.sampleRate * 0.4; 
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            
            const hissFilter = ctx.createBiquadFilter();
            hissFilter.type = 'highpass';
            hissFilter.frequency.setValueAtTime(2000, now);
            hissFilter.frequency.exponentialRampToValueAtTime(6000, now + 0.2);
            
            const hissGain = ctx.createGain();
            hissGain.gain.setValueAtTime(0, now);
            hissGain.gain.linearRampToValueAtTime(0.35, now + 0.02);
            hissGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
            
            noise.connect(hissFilter);
            hissFilter.connect(hissGain);
            hissGain.connect(ctx.destination);
            noise.start(now);
            noise.stop(now + 0.4);

            const sizzleFilter = ctx.createBiquadFilter();
            sizzleFilter.type = 'bandpass';
            sizzleFilter.frequency.value = 3000;
            
            const sizzleGain = ctx.createGain();
            sizzleGain.gain.setValueAtTime(0, now);
            sizzleGain.gain.linearRampToValueAtTime(0.2, now + 0.05);
            sizzleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
            
            const sizzleNoise = ctx.createBufferSource();
            sizzleNoise.buffer = buffer;
            
            sizzleNoise.connect(sizzleFilter);
            sizzleFilter.connect(sizzleGain);
            sizzleGain.connect(ctx.destination);
            sizzleNoise.start(now);
            sizzleNoise.stop(now + 0.6);

        } catch (e) {
            console.warn('浏览器不支持 Web Audio API', e);
        }
    }

    fireConfetti() {
        const logoRect = document.querySelector('.nav-brand').getBoundingClientRect();
        const x = (logoRect.left + logoRect.width / 2) / window.innerWidth;
        const y = (logoRect.top + logoRect.height / 2) / window.innerHeight;

        const colors = ['#4361ee', '#ff7a00', '#10b981', '#f59e0b', '#ef4444', '#3a0ca3'];

        window.confetti({
            particleCount: 120,
            spread: 80,
            origin: { x, y },
            colors: colors,
            disableForReducedMotion: true,
            zIndex: 100000,
            startVelocity: 45
        });

        setTimeout(() => {
            window.confetti({
                particleCount: 60,
                angle: 60,
                spread: 60,
                origin: { x: 0, y: 0.9 },
                colors: colors,
                disableForReducedMotion: true,
                zIndex: 100000
            });
            window.confetti({
                particleCount: 60,
                angle: 120,
                spread: 60,
                origin: { x: 1, y: 0.9 },
                colors: colors,
                disableForReducedMotion: true,
                zIndex: 100000
            });
        }, 100);
        
        if (window.toast) {
            window.toast.show('🎉 发现隐藏彩蛋！', 'success', 2000);
        }
    }

    initFloatingButtonsEffect() {
        let scrollTimer;
        const floatingBtns = document.querySelector('.floating-buttons');
        if (!floatingBtns) return;
        
        const handleScroll = Utils.throttle(() => {
            floatingBtns.style.opacity = '0.4';
            floatingBtns.style.transition = 'opacity 0.3s ease';
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                floatingBtns.style.opacity = '1';
            }, 1000);
        }, 100);

        window.addEventListener('scroll', handleScroll, { passive: true });
    }

    initCoreComponents() {
        try {
            if (window.Starlink && window.Starlink.sidebar) {
                this.components.sidebar = window.Starlink.sidebar;
            } else if (window.sidebar) {
                this.components.sidebar = window.sidebar;
            }
        } catch (error) {
            console.error('核心组件初始化失败:', error);
            this.showToast('核心组件初始化失败', 'error');
        }
    }

    initModules() {
        try {
            const initPromises = [];

            if (typeof NewSearchModule !== 'undefined') {
                if (!window.newSearchModule) {
                    this.modules.search = new NewSearchModule();
                    window.newSearchModule = this.modules.search;
                } else {
                    this.modules.search = window.newSearchModule;
                }
                initPromises.push(this.modules.search.init?.());
            }

            if (typeof WallpaperModule !== 'undefined') {
                this.modules.wallpaper = new WallpaperModule();
                initPromises.push(this.modules.wallpaper.init?.());
            }

            if (typeof GreetingModule !== 'undefined') {
                this.modules.greeting = new GreetingModule();
                initPromises.push(this.modules.greeting.init?.());
            }

            if (typeof OptimizedNavigation !== 'undefined') {
                this.modules.navigation = new OptimizedNavigation();
                window.optimizedNavigation = this.modules.navigation;
                initPromises.push(this.modules.navigation.init?.());
            }

            if (typeof FooterModule !== 'undefined') {
                this.modules.footer = new FooterModule();
                initPromises.push(this.modules.footer.init?.());
            }

            if (typeof WeatherModule !== 'undefined') {
                this.modules.weather = new WeatherModule();
                initPromises.push(this.modules.weather.init?.());
            }

            if (typeof AnnouncementModule !== 'undefined') {
                if (!window.announcementModule) {
                    this.modules.announcement = new AnnouncementModule();
                    window.announcementModule = this.modules.announcement;
                } else {
                    this.modules.announcement = window.announcementModule;
                }
            }

            if (typeof AboutModule !== 'undefined') {
                if (!window.aboutModule) {
                    this.modules.about = new AboutModule();
                    window.aboutModule = this.modules.about;
                    this.modules.about.init();
                } else {
                    this.modules.about = window.aboutModule;
                }
            }

            Promise.all(initPromises.map(p => p?.catch((err) => {
                console.warn('模块初始化警告:', err);
                return null;
            }))).then(() => {
            });
        } catch (error) {
            console.error('模块初始化失败:', error);
            this.showToast('部分模块初始化失败', 'warning');
        }
    }

    initDependentComponents() {
        try {
            if (typeof Navbar !== 'undefined') {
                this.components.navbar = new Navbar();
            }
        } catch (error) {
            console.error('依赖组件初始化失败:', error);
        }
    }

    initStorage() {
        if (typeof Storage === 'undefined') {
            console.error('浏览器不支持localStorage');
            this.showToast('浏览器不支持本地存储，部分功能可能受限', 'warning');
            return;
        }
        this.initDefaultData();
    }

    initDefaultData() {
        if (!Storage.get('first_visit_time')) {
            Storage.set('first_visit_time', new Date().toISOString());
        }
        this.updateVisitStats();
    }

    updateVisitStats() {
        try {
            let visitCount = Storage.get('visit_count') || 0;
            visitCount++;
            Storage.set('visit_count', visitCount);
            Storage.set('last_visit_time', new Date().toISOString());
        } catch (error) {
            console.warn('更新访问统计失败:', error);
        }
    }

    setupGlobalEvents() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeAllModals();
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.showSearch();
            }
        });
        window.addEventListener('online', () => this.showToast('网络已连接', 'success'));
        window.addEventListener('offline', () => {
            this.showToast('网络已断开，部分功能可能受限', 'warning');
            if (!document.getElementById('offline-indicator')) {
                const indicator = document.createElement('div');
                indicator.id = 'offline-indicator';
                indicator.style.cssText = `
                    position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
                    background: var(--error-color, #ef4444); color: white;
                    padding: 8px 16px; border-radius: 8px;
                    font-size: 12px; z-index: 9999;
                `;
                indicator.textContent = '⚠️ 网络已断开，部分功能不可用';
                document.body.appendChild(indicator);
            }
        });
        window.addEventListener('online', () => {
            const indicator = document.getElementById('offline-indicator');
            if (indicator) indicator.remove();
        });
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) this.refreshOnVisibility();
        });
    }

    refreshOnVisibility() {
        if (this.modules.greeting && this.modules.greeting.updateDateTime) {
            this.modules.greeting.updateDateTime();
        }
        const now = Date.now();
        if (this.lastWeatherUpdate && (now - this.lastWeatherUpdate > 10 * 60 * 1000)) {
            if (this.modules.weather && this.modules.weather.loadWeatherData) {
                this.modules.weather.loadWeatherData();
                this.lastWeatherUpdate = now;
            }
        }
    }

    registerModal(modal) {
        if (!modal || typeof modal.hide !== 'function') return;
        if (!this.activeModals.includes(modal)) {
            if (this.activeModals.length > 0) {
                const previous = this.activeModals[this.activeModals.length - 1];
                if (previous !== modal && typeof previous.hide === 'function') {
                    previous.hide();
                }
            }
            this.activeModals.push(modal);
            document.body.classList.add('modal-open');

            if (this.components.sidebar && this.components.sidebar !== modal && this.components.sidebar.isVisible && this.components.sidebar.isVisible()) {
                this.components.sidebar.hide();
            }
        }
    }

    unregisterModal(modal) {
        const index = this.activeModals.indexOf(modal);
        if (index > -1) {
            this.activeModals.splice(index, 1);
            if (this.activeModals.length === 0) {
                document.body.classList.remove('modal-open');
            }
        }
    }

    closeAllModals() {
        const modals = [...this.activeModals];
        modals.forEach(modal => {
            if (modal && typeof modal.hide === 'function') {
                modal.hide();
            }
        });
        this.activeModals = [];
        document.body.classList.remove('modal-open');

        if (this.components.sidebar?.isVisible?.()) this.components.sidebar.hide();
        if (this.components.navbar?.hideMusicPlayer) this.components.navbar.hideMusicPlayer();
        if (this.modules.search?.isModalOpen && this.modules.search.hide) this.modules.search.hide();
        this.hideNotebookModal();
        if (window.walineFeedback?.isVisible) window.walineFeedback.hide();
        if (window.partnerModule && window.partnerModule.isVisible) {
            window.partnerModule.close();
        }
    }

    showToast(message, type = 'info') {
        if (window.toast && window.toast.show) {
            window.toast.show(message, type);
        }
    }

    getVisitStats() {
        const visitCount = Storage.get('visit_count') || 0;
        const firstVisitTime = Storage.get('first_visit_time');
        const lastVisitTime = Storage.get('last_visit_time');
        return {
            count: visitCount,
            firstVisit: firstVisitTime ? new Date(firstVisitTime) : null,
            lastVisit: lastVisitTime ? new Date(lastVisitTime) : null,
            formatted: `访问 ${visitCount} 次`
        };
    }

    updateAnnouncement(newContent) {
        if (!this.modules.announcement || !newContent) return;
        this.modules.announcement.updateAnnouncement(newContent);
    }

    refreshWallpaper() {
        if (!this.modules.wallpaper) {
            this.showToast('壁纸模块未初始化', 'warning');
            return;
        }
        this.modules.wallpaper.refreshWallpaper();
        this.showToast('正在刷新壁纸...', 'info');
    }

    refreshPageWithAnimation() {
        this.showToast('正在刷新页面数据...', 'info');
        document.body.style.opacity = '0.8';
        document.body.style.transition = 'opacity 0.3s ease';
        setTimeout(() => {
            this.refreshAllModules();
            setTimeout(() => {
                document.body.style.opacity = '1';
                this.showToast('页面刷新完成', 'success');
            }, 500);
        }, 300);
    }

    toggleSidebar() {
        if (this.components.sidebar && this.components.sidebar.toggle) {
            this.components.sidebar.toggle();
        }
    }

    showSidebar() {
        if (this.components.sidebar && this.components.sidebar.show) {
            this.components.sidebar.show();
        }
    }

    hideSidebar() {
        if (this.components.sidebar && this.components.sidebar.hide) {
            this.components.sidebar.hide();
        }
    }

    showSearch() {
        if (this.modules.search && this.modules.search.showModal) {
            this.modules.search.showModal();
        } else {
            this.showToast('搜索功能暂不可用', 'warning');
        }
    }

    showAnnouncement() {
        if (this.modules.announcement && this.modules.announcement.showModal) {
            this.modules.announcement.showModal();
        } else {
            this.showToast('公告功能暂不可用', 'warning');
        }
    }

    showWeather() {
        if (this.modules.weather && typeof this.modules.weather.showModal === 'function') {
            this.modules.weather.showModal();
        } else {
            console.error('天气模块未正确初始化');
            this.showToast('天气功能暂不可用', 'warning');
        }
    }

    showAbout() {
        if (this.modules.about && this.modules.about.show) {
            this.modules.about.show();
        } else {
            this.showToast('关于功能暂不可用', 'warning');
        }
    }

    toggleMusicPlayer() {
        if (this.components.navbar && this.components.navbar.toggleMusicPlayer) {
            this.components.navbar.toggleMusicPlayer();
        } else {
            this.showToast('音乐播放器暂不可用', 'warning');
        }
    }

    refreshAllModules() {
        this.showToast('开始刷新所有模块', 'info');
        if (this.modules.wallpaper && this.modules.wallpaper.refreshWallpaper) {
            this.modules.wallpaper.refreshWallpaper().catch(err => console.error('壁纸刷新失败:', err));
        }
        if (this.modules.weather && this.modules.weather.loadWeatherData) {
            this.modules.weather.loadWeatherData().catch(err => console.error('天气刷新失败:', err));
        }
        if (this.modules.announcement && this.modules.announcement.loadAnnouncements) {
            this.modules.announcement.loadAnnouncements();
        }
        if (this.components.sidebar) {
            if (this.components.sidebar.loadWallpaperUserInfo) this.components.sidebar.loadWallpaperUserInfo();
            if (this.components.sidebar.loadDailyQuote) this.components.sidebar.loadDailyQuote();
        }
        this.refreshNavigationIfReady();
        setTimeout(() => {
            this.showToast('所有模块已刷新', 'success');
        }, 1500);
    }

    // 修复：重置应用时正确匹配 musicPlayer 的键名（点号形式）
    resetApp() {
        if (!confirm('确定要重置应用状态吗？这将清除所有临时数据，但不会删除您的个人配置。')) return;
        this.closeAllModals();
        
        // 清理使用点号存储的配置
        const dotKeysToRemove = [
            'musicPlayer.volume',
            'musicPlayer.playbackSpeed',
            'musicPlayer.playMode',
            'musicPlayer.playState',
            'musicPlayer.lyricsMode'
        ];
        dotKeysToRemove.forEach(key => Storage.remove(key));

        // 清理使用下划线存储的配置
        const underscoreKeysToRemove = [
            'sidebar_categories_state',
            'last_wallpaper_update'
        ];
        underscoreKeysToRemove.forEach(key => Storage.remove(key));

        setTimeout(() => this.refreshAllModules(), 500);
        this.showToast('应用状态已重置', 'success');
    }

    destroy() {
        if (this._isDestroyed) return;
        this._isDestroyed = true;

        this.closeAllModals();

        if (this._cleanupErrorHandler) {
            this._cleanupErrorHandler();
            this._cleanupErrorHandler = null;
        }

        if (this._navPollingTimer) {
            clearInterval(this._navPollingTimer);
            this._navPollingTimer = null;
        }
        
        // 修复：彻底解绑全局事件，防止单页应用重载时内存泄漏
        if (this._storageListenerBound) {
            window.removeEventListener('storage', this._boundStorageChange);
            document.removeEventListener('navRefreshRequested', this._boundNavRefreshRequested);
            document.removeEventListener('visibilitychange', this._boundVisibilityChange);
            window.removeEventListener('beforeunload', this._boundBeforeUnload);
            this._storageListenerBound = false;
        }

        Object.entries(this.components).forEach(([name, component]) => {
            if (component && typeof component.destroy === 'function') {
                try { component.destroy(); } catch (error) { console.error(`销毁组件 ${name} 失败:`, error); }
            }
        });

        Object.entries(this.modules).forEach(([name, module]) => {
            if (module && typeof module.destroy === 'function') {
                try { module.destroy(); } catch (error) { console.error(`销毁模块 ${name} 失败:`, error); }
            }
        });

        this.components = {};
        this.modules = {};
        this.activeModals = [];
        this.isInitialized = false;
        this._errorOverlayShown = false;
        if (this.audioCtx) {
            this.audioCtx.close().catch(() => {});
            this.audioCtx = null;
        }
    }
}

if (!window.Starlink) window.Starlink = {};
if (!window.Starlink.app) {
    window.Starlink.app = new App();
}
window.app = window.Starlink.app;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        if (window.app && !window.app.isInitialized) {
            window.app.init();
        }
    });
} else {
    if (window.app && !window.app.isInitialized) {
        window.app.init();
    }
}
window.getApp = function() { return window.app; };