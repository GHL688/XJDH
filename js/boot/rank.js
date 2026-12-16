(function() {
    'use strict';

    const rankBtn = document.getElementById('rankBtn');
    const rankModal = document.getElementById('rankModal');
    const rankModalClose = document.getElementById('rankModalClose');
    const rankListContent = document.getElementById('rankListContent');
    let rankModalRef = null;

    if (!rankBtn || !rankModal || !rankModalClose || !rankListContent) return;

    async function loadRankData() {
        rankListContent.innerHTML = '<div class="loading"><div class="loading-spinner" style="display:inline-block;width:24px;height:24px;border:3px solid var(--border-color);border-top-color:var(--primary-color);border-radius:50%;animation:spin 0.8s linear infinite;"></div> 加载中...</div>';

        try {
            const apiBase = window.APP_CONFIG?.API_BASE || 'https://api.xjdh688.ccwu.cc';
            const response = await fetch(`${apiBase}/topclicks?limit=20`);
            if (!response.ok) throw new Error('请求失败');
            const data = await response.json();

            if (!data || !data.length) {
                rankListContent.innerHTML = '<div class="empty">📊 暂无排行数据</div>';
                return;
            }

            let html = '<div class="rank-list">';
            data.forEach(function(item, index) {
                var medal = '';
                if (index === 0) medal = '🥇';
                else if (index === 1) medal = '🥈';
                else if (index === 2) medal = '🥉';
                else medal = (index + 1) + '.';

                var title = item.title || '未命名';
                var url = item.url || '#';
                var count = item.count || 0;

                html += `
                    <div class="rank-item">
                        <span class="rank-number">${medal}</span>
                        <a href="${url}" target="_blank" rel="noopener noreferrer" class="rank-title">${title}</a>
                        <span class="rank-count">${count}次</span>
                    </div>
                `;
            });
            html += '</div>';
            rankListContent.innerHTML = html;

        } catch (error) {
            console.error('加载排行榜失败:', error);
            rankListContent.innerHTML = '<div class="error">❌ 加载失败，请稍后重试</div>';
        }
    }

    function openRankModal() {
        if (rankModalRef && window.Starlink && window.Starlink.app) {
            window.Starlink.app.unregisterModal(rankModalRef);
            rankModalRef = null;
        }

        if (window.Starlink && window.Starlink.sidebar && window.Starlink.sidebar.isVisible && window.Starlink.sidebar.isVisible()) {
            window.Starlink.sidebar.hide();
        } else if (window.sidebar && window.sidebar.isVisible && window.sidebar.isVisible()) {
            window.sidebar.hide();
        }

        rankModal.classList.add('active');
        loadRankData();

        rankModalRef = {
            hide: function() {
                rankModal.classList.remove('active');
            },
            isVisible: function() {
                return rankModal.classList.contains('active');
            }
        };
        if (window.Starlink && window.Starlink.app) {
            window.Starlink.app.registerModal(rankModalRef);
        }
    }

    function closeRankModal() {
        rankModal.classList.remove('active');
        if (rankModalRef && window.Starlink && window.Starlink.app) {
            window.Starlink.app.unregisterModal(rankModalRef);
            rankModalRef = null;
        }
    }

    rankBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        if (rankModal.classList.contains('active')) {
            closeRankModal();
        } else {
            openRankModal();
        }
    });

    rankModalClose.addEventListener('click', function(e) {
        e.stopPropagation();
        closeRankModal();
    });

    rankModal.addEventListener('click', function(e) {
        if (e.target === rankModal) {
            closeRankModal();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && rankModal.classList.contains('active')) {
            closeRankModal();
        }
    });

})();
