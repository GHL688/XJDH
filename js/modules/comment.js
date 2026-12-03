/* comment.js - 按需加载 Twikoo + 修复关闭弹窗导致的页面无法滑动问题 */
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
        // 如果侧边栏开着，先关侧边栏
        if (window.Starlink?.sidebar?.isVisible?.()) {
            window.Starlink.sidebar.hide();
        }

        this.modal.classList.add('active');
        
        // 核心修复：直接注册 this，而不是匿名对象，确保注册和注销是同一个引用
        if (window.Starlink?.app) {
            window.Starlink.app.registerModal(this);
        }

        // 如果还没加载过 Twikoo，则开始加载
        if (!this.isTwikooLoaded && !this.isLoading) {
            this.loadTwikooAndInit();
        }
    }

    hide() {
        this.modal.classList.remove('active');
        
        // 核心修复：注销 this，这样 main.js 才能正确移除 modal-open，恢复页面滑动
        if (window.Starlink?.app) {
            window.Starlink.app.unregisterModal(this);
        }
    }

    // 提供给 main.js 调用的状态接口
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

        // 如果页面中已经有 twikoo 了，直接初始化
        if (window.twikoo) {
            this.isTwikooLoaded = true;
            this.isLoading = false;
            this.initTwikoo();
            return;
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
        
        // 加上 try-catch，防止用户刚打开就关闭导致 Twikoo 内部抛出 "未知错误"
        try {
            twikoo.init({
                envId: this.twikooEnvId,
                el: '#twikoo-comment'
            }).catch(err => {
                console.error('Twikoo 初始化异步失败:', err);
                // 此处不再向上抛出，防止触发全局的系统错误弹窗
            });
        } catch (e) {
            console.error('Twikoo 初始化同步报错:', e);
        }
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