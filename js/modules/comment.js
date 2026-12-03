/* comment.js - 按需加载 Twikoo */
class CommentModule {
    constructor() {
        this.isTwikooLoaded = false;
        this.isLoading = false;
        this.twikooEnvId = window.APP_CONFIG?.TWIKOO_ENV_ID || 'https://pl688.ccwu.cc';
        this.modal = document.getElementById('commentModal');
        this.commentBtn = document.getElementById('commentBtn');
        this.init();
    }

    init() {
        if (!this.modal || !this.commentBtn) return;
        
        // 绑定浮动按钮点击事件
        this.commentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.show();
        });

        // 绑定关闭按钮
        const closeBtn = this.modal.querySelector('.feedback-modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }

        // 点击遮罩关闭
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.hide();
        });
    }

    show() {
        if (window.Starlink?.sidebar?.isVisible?.()) {
            window.Starlink.sidebar.hide();
        }

        this.modal.classList.add('active');
        
        if (window.Starlink?.app) {
            window.Starlink.app.registerModal({
                hide: () => this.hide(),
                isVisible: () => this.modal.classList.contains('active')
            });
        }

        // 如果还没加载过 Twikoo，则开始加载
        if (!this.isTwikooLoaded) {
            this.loadTwikooAndInit();
        }
    }

    hide() {
        this.modal.classList.remove('active');
        if (window.Starlink?.app) {
            window.Starlink.app.unregisterModal(this);
        }
    }

    loadTwikooAndInit() {
        if (this.isLoading) return;
        this.isLoading = true;

        const container = document.getElementById('twikoo-comment');
        if (container) {
            container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary);font-size:13px;"><i class="fas fa-spinner fa-spin"></i> 评论组件加载中...</div>';
        }

        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/twikoo@2.0.15/dist/twikoo.min.js';
        script.onload = () => {
            this.isTwikooLoaded = true;
            this.isLoading = false;
            this.initTwikoo();
        };
        script.onerror = () => {
            this.isLoading = false;
            if (container) {
                container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--error-color);">加载评论组件失败，请检查网络</div>';
            }
        };
        document.head.appendChild(script);
    }

    initTwikoo() {
        if (typeof twikoo === 'undefined') return;
        
        twikoo.init({
            envId: this.twikooEnvId,
            el: '#twikoo-comment',
            onCommentLoaded: () => {
                // 评论加载完成后的回调
            }
        }).catch(err => {
            console.error('Twikoo 初始化失败:', err);
            const container = document.getElementById('twikoo-comment');
            if (container) {
                container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--error-color);">评论加载失败，请稍后重试</div>';
            }
        });
    }
}

// 初始化评论模块
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.commentModule = new CommentModule();
    });
} else {
    window.commentModule = new CommentModule();
}