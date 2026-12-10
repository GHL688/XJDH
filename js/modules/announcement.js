/* announcement.js - 公告模块（修复接口冲突，改用公开 API） */
class AnnouncementModule {
    constructor() {
        if (window.Starlink && window.Starlink.announcement) return window.Starlink.announcement;
        
        this.modalElement = null;
        this.isShowing = false;
        this.isInitialized = false;
        this.currentData = null;
        this.apiBase = Utils.getApiBase();
        
        if (window.Starlink) window.Starlink.announcement = this;
        window.announcementModule = this;
    }

    init() {
        if (this.isInitialized) return;
        this.createModal();
        this.bindEvents();
        this.loadAnnouncements();
        this.setupRefreshListeners();
        this.isInitialized = true;
    }

    // 监听后台发来的更新信号
    setupRefreshListeners() {
        window.addEventListener('storage', (e) => {
            if (e.key === 'nav_refresh_required') {
                this.loadAnnouncements();
            }
        });
        
        document.addEventListener('navRefreshRequested', () => {
            this.loadAnnouncements();
        });
    }

    createModal() {
        if (this.modalElement) return;
        this.modalElement = document.createElement('div');
        this.modalElement.id = 'announcementModal';
        this.modalElement.className = 'announcement-modal-simple';
        
        this.modalElement.innerHTML = `
            <div class="announcement-modal-container">
                <div class="announcement-header">
                    <h3 class="announcement-title">
                        <i class="fas fa-bullhorn" style="color: var(--primary-color);"></i>
                        <span id="annTitleText">公告</span>
                    </h3>
                    <button class="announcement-close" id="annCloseBtn" aria-label="关闭公告">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="announcement-body">
                    <div class="focus-section" id="annFocusSection" style="display: none;">
                        <p class="focus-content" id="annFocusContent"></p>
                    </div>
                    <div class="updates-section">
                        <div class="updates-title">
                            <i class="fas fa-sync-alt" style="color: var(--success-color);"></i>
                            <span>更新内容</span>
                        </div>
                        <div id="annUpdatesContent"></div>
                    </div>
                </div>
                <div class="announcement-footer">
                    <div class="announcement-date">
                        <i class="far fa-calendar-alt"></i>
                        <span id="annDateText"></span>
                    </div>
                    <button class="announcement-ack-btn" id="annAckBtn">已查阅</button>
                </div>
            </div>
        `;
        document.body.appendChild(this.modalElement);
    }

    bindEvents() {
        const closeBtn = document.getElementById('annCloseBtn');
        const ackBtn = document.getElementById('annAckBtn');
        
        const closeHandler = () => this.hide();
        if (closeBtn) closeBtn.addEventListener('click', closeHandler);
        if (ackBtn) ackBtn.addEventListener('click', closeHandler);

        this.modalElement.addEventListener('click', (e) => {
            if (e.target === this.modalElement) this.hide();
        });

        const annBtn = document.getElementById('announcementBtn');
        if (annBtn) {
            annBtn.addEventListener('click', () => this.show());
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isShowing) this.hide();
        });
    }

    async loadAnnouncements() {
        try {
            // 核心修复：普通用户没有 Cloudflare Access 权限访问 /admin/announcements
            // 改用专门给前端提供的公开接口 /announcement/active
            const url = `${this.apiBase}/announcement/active?t=${Date.now()}`;
            const response = await Utils.safeFetch(url, { timeout: 5000 });
            const data = await response.json();
            
            // /announcement/active 返回的是单条对象 { id, title, content, ... } 或 { hasAnnouncement: false }
            if (data && data.id) {
                this.currentData = data;
                const annBtn = document.getElementById('announcementBtn');
                if (annBtn) {
                    annBtn.classList.add('has-unread');
                    const badge = annBtn.querySelector('.nav-badge');
                    if (badge) badge.classList.add('show');
                }
            } else {
                this.currentData = null;
            }
        } catch (error) {
            console.error('加载公告失败:', error);
        }
    }

    renderContent() {
        if (!this.currentData) return;

        const titleText = document.getElementById('annTitleText');
        const focusSection = document.getElementById('annFocusSection');
        const focusContent = document.getElementById('annFocusContent');
        const updatesContent = document.getElementById('annUpdatesContent');
        const dateText = document.getElementById('annDateText');

        if (titleText) titleText.textContent = this.currentData.title || '系统公告';

        // 安全渲染：过滤重要提示
        if (focusSection && focusContent) {
            if (this.currentData.important && this.currentData.important.trim()) {
                focusSection.style.display = 'block';
                const safeImportant = window.DOMPurify ? window.DOMPurify.sanitize(this.currentData.important) : this.currentData.important;
                focusContent.innerHTML = safeImportant;
            } else {
                focusSection.style.display = 'none';
            }
        }

        // 安全渲染：过滤更新内容
        if (updatesContent) {
            let contentHtml = this.currentData.content || '';
            
            if (contentHtml.includes('&lt;') || contentHtml.includes('&gt;')) {
                const txt = document.createElement('textarea');
                txt.innerHTML = contentHtml;
                contentHtml = txt.value;
                if (contentHtml.includes('&lt;') || contentHtml.includes('&gt;')) {
                    txt.innerHTML = contentHtml;
                    contentHtml = txt.value;
                }
            }

            if (!contentHtml.includes('<') && !contentHtml.includes('>')) {
                const lines = contentHtml.split('\n').map(l => l.trim()).filter(l => l);
                if (lines.length > 0) {
                    contentHtml = `<ul style="padding-left: 20px; margin: 0; list-style-type: disc;">` + 
                        lines.map(line => `<li style="margin-bottom: 6px;">${line}</li>`).join('') + 
                        `</ul>`;
                }
            }
            
            const safeContent = window.DOMPurify ? window.DOMPurify.sanitize(contentHtml) : contentHtml;
            updatesContent.innerHTML = safeContent;
        }

        if (dateText) {
            const dateStr = this.currentData.date || this.currentData.created_at;
            if (dateStr) {
                const d = new Date(dateStr);
                if (!isNaN(d.getTime())) {
                    dateText.textContent = d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
                } else {
                    dateText.textContent = dateStr;
                }
            }
        }
    }

    show() {
        if (!this.currentData) {
            window.toast && window.toast.show('暂无最新公告', 'info');
            return;
        }
        
        this.createModal();
        this.renderContent();
        
        this.isShowing = true;
        this.modalElement.classList.add('active');
        
        const annBtn = document.getElementById('announcementBtn');
        if (annBtn) {
            annBtn.classList.remove('has-unread');
            const badge = annBtn.querySelector('.nav-badge');
            if (badge) badge.classList.remove('show');
        }

        if (window.Starlink && window.Starlink.app) {
            window.Starlink.app.registerModal(this);
        }
    }

    hide() {
        if (!this.modalElement || !this.isShowing) return;
        this.isShowing = false;
        this.modalElement.classList.remove('active');
        
        if (window.Starlink && window.Starlink.app) {
            window.Starlink.app.unregisterModal(this);
        }
    }

    isVisible() {
        return this.isShowing;
    }

    destroy() {
        if (this.modalElement && this.modalElement.parentNode) {
            this.modalElement.parentNode.removeChild(this.modalElement);
        }
        this.modalElement = null;
        this.isShowing = false;
        this.isInitialized = false;
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.Starlink) window.Starlink = {};
        if (!window.Starlink.announcement) {
            window.Starlink.announcement = new AnnouncementModule();
            window.Starlink.announcement.init();
        }
    });
} else {
    if (!window.Starlink) window.Starlink = {};
    if (!window.Starlink.announcement) {
        window.Starlink.announcement = new AnnouncementModule();
        window.Starlink.announcement.init();
    }
}