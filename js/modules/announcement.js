/* announcement.js - 公告模块（支持 HTML 渲染 & 纯文本智能兼容） */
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
        this.setupRefreshListeners(); // 【新增】监听刷新事件
        this.isInitialized = true;
    }

    // 【新增】监听后台发来的更新信号
    setupRefreshListeners() {
        // 监听本地存储变化（跨标签页通信）
        window.addEventListener('storage', (e) => {
            if (e.key === 'nav_refresh_required') {
                this.loadAnnouncements();
            }
        });
        
        // 监听同页面的自定义事件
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
            // 【修改】加上时间戳参数，强制打破浏览器和 CDN 的 HTTP 缓存
            const url = `${this.apiBase}/admin/announcements?t=${Date.now()}`;
            const response = await Utils.safeFetch(url, { timeout: 5000 });
            const data = await response.json();
            
            if (data && data.length > 0) {
                const activeAnn = data.find(a => a.is_active === 1) || data[0];
                this.currentData = activeAnn;
                
                if (activeAnn && activeAnn.is_active === 1) {
                    const annBtn = document.getElementById('announcementBtn');
                    if (annBtn) {
                        annBtn.classList.add('has-unread');
                        const badge = annBtn.querySelector('.nav-badge');
                        if (badge) badge.classList.add('show');
                    }
                }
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

        if (focusSection && focusContent) {
            if (this.currentData.important && this.currentData.important.trim()) {
                focusSection.style.display = 'block';
                focusContent.innerHTML = this.currentData.important;
            } else {
                focusSection.style.display = 'none';
            }
        }

        if (updatesContent) {
            let contentHtml = this.currentData.content || '';
            
            // 修复：彻底检测并解码被转义的 HTML 实体，防止显示源码
            if (contentHtml.includes('&lt;') || contentHtml.includes('&gt;')) {
                const txt = document.createElement('textarea');
                txt.innerHTML = contentHtml;
                contentHtml = txt.value;
                // 处理可能的二次转义
                if (contentHtml.includes('&lt;') || contentHtml.includes('&gt;')) {
                    txt.innerHTML = contentHtml;
                    contentHtml = txt.value;
                }
            }

            // 智能兼容纯文本
            if (!contentHtml.includes('<') && !contentHtml.includes('>')) {
                const lines = contentHtml.split('\n').map(l => l.trim()).filter(l => l);
                if (lines.length > 0) {
                    contentHtml = `<ul style="padding-left: 20px; margin: 0; list-style-type: disc;">` + 
                        lines.map(line => `<li style="margin-bottom: 6px;">${line}</li>`).join('') + 
                        `</ul>`;
                }
            }
            updatesContent.innerHTML = contentHtml;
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
        if (!this.currentData) return;
        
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