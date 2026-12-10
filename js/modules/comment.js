/* comment.js - 按需加载 Twikoo（消除重复版本冲突） */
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
        
        this.commentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.show();
        });

        const closeBtn = this.modal.querySelector('.feedback-modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }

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
            window.Starlink.app.registerModal(this);
        }

        if (!this.isTwikooLoaded && !this.isLoading) {
            this.loadTwikooAndInit();
        }
    }

    hide() {
        this.modal.classList.remove('active');
        
        if (window.Starlink?.app) {
            window.Starlink.app.unregisterModal(this);
        }
    }

    isVisible() {
        return this.modal.classList.contains('active');
    }

    loadTwikooAndInit() {
        if (this.isLoading) return;
        this.isLoading = true;

        const container = document.getElementById('twikoo-comment');
        if (container) {
            container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--text-secondary);font-size:13px;"><i class="fas fa-spinner fa-spin"></i> 评论组件加载中...</div>';
        }

        // 修复：不再动态注入 2.0.15 脚本。
        // index.html 中已 defer 引入了 2.0.18 版本的 twikoo，直接轮询等待即可。
        let attempts = 0;
        const checkReady = () => {
            if (window.twikoo) {
                this.isTwikooLoaded = true;
                this.isLoading = false;
                this.initTwikoo();
                return;
            }
            attempts++;
            if (attempts >= 20) { // 最长等待 5 秒
                this.isLoading = false;
                if (container) {
                    container.innerHTML = '<div style="text-align:center;padding:20px;color:var(--error-color);">加载评论组件失败，请检查网络</div>';
                }
                return;
            }
            setTimeout(checkReady, 250);
        };
        checkReady();
    }

    initTwikoo() {
        if (typeof twikoo === 'undefined') return;
        
        try {
            twikoo.init({
                envId: this.twikooEnvId,
                el: '#twikoo-comment'
            }).catch(err => {
                console.error('Twikoo 初始化异步失败:', err);
            });
        } catch (e) {
            console.error('Twikoo 初始化同步报错:', e);
        }
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.commentModule = new CommentModule();
    });
} else {
    window.commentModule = new CommentModule();
}