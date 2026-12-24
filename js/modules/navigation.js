/* 液体拉伸胶囊：先拉长覆盖新旧位置再缩回目标（WAAPI，连点取消旧动画从当前视觉位置接着走） */
window.__liquidPill = function (el, tx, ty, w, h, animate) {
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var parent = el.offsetParent || el.parentElement;
    var cur = null;
    if (animate && !reduced && el.animate && parent && el.style.opacity === '1') {
        var r = el.getBoundingClientRect(), pr = parent.getBoundingClientRect();
        cur = {
            x: r.left - pr.left + (parent.scrollLeft || 0) - el.offsetLeft,
            y: r.top - pr.top + (parent.scrollTop || 0) - el.offsetTop,
            w: r.width, h: r.height
        };
        if (!cur.w || Math.abs(cur.x - tx) < 2) cur = null;
    }
    if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); });
    el.style.width = w + 'px';
    if (h) el.style.height = h + 'px';
    el.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
    el.style.opacity = '1';
    if (!cur) return;
    var left = Math.min(cur.x, tx), right = Math.max(cur.x + cur.w, tx + w);
    var hh = h || cur.h;
    var dist = Math.abs(tx - cur.x);
    el.animate([
        { transform: 'translate(' + cur.x + 'px,' + cur.y + 'px)', width: cur.w + 'px', height: cur.h + 'px' },
        { transform: 'translate(' + left + 'px,' + (ty + hh * 0.1) + 'px)', width: (right - left) + 'px', height: (hh * 0.8) + 'px', offset: 0.45, easing: 'cubic-bezier(0.22,1,0.36,1)' },
        { transform: 'translate(' + tx + 'px,' + ty + 'px)', width: w + 'px', height: hh + 'px' }
    ], { duration: Math.min(560, Math.max(380, 320 + dist * 0.5)), easing: 'cubic-bezier(0.34,1.25,0.64,1)' });
};

class OptimizedNavigation {
    constructor() {
        if (window.Starlink && window.Starlink.navigation) return window.Starlink.navigation;

        this.apiBase = Utils.getApiBase();
        this._dataVersion = localStorage.getItem('nav_refresh_required') || '173';
        this.categoryCache = {};
        this.currentLevel1 = null;
        this.currentLevel2 = null;
        this.isInitialized = false;
        this.totalSites = 0;
        this.searchQuery = '';
        this.isSearching = false;

        this.pageSize = 20;
        this.currentPage = 1;
        this.hasMoreData = true;
        this.isLoadingMore = false;

        this.siteCache = new Map();
        this.subCounts = {};

        this.iconCache = this.loadIconCache();
        this.MAX_ICON_CACHE_SIZE = 200;

        this.searchAbortController = null;
        this._renderSeq = 0;
        this._cardAnim = null;
        this.searchTimer = null;
        this.lastInputTime = 0;

        this.level1Nav = document.getElementById('level1Nav');
        this.level2Nav = document.getElementById('level2Nav');
        this.level3Content = document.getElementById('level3Content');
        this.siteCountEl = document.getElementById('siteCount');
        this.invalidCountEl = document.getElementById('invalidCount');

        this.intersectionObserver = null;
        this.loadMoreTrigger = null;
        this._isDestroyed = false;
        
        this.imageObserver = null;
        this.clickThrottleMap = new Map();
        
        this._isEventsBound = false;
        this._boundResizeHandler = this.handleResize.bind(this);

        if (window.Starlink) window.Starlink.navigation = this;
        window.optimizedNavigation = this;
    }

    _freshUrl(path) {
        const sep = path.includes('?') ? '&' : '?';
        return `${this.apiBase}${path}${sep}_r=${encodeURIComponent(this._dataVersion)}`;
    }

    async refreshAll() {
        this._dataVersion = localStorage.getItem('nav_refresh_required') || String(Date.now());
        this.siteCache.clear();
        this.categoryCache = {};
        this.subCounts = {};
        try {
            const keys = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('starlink_nav_data_')) keys.push(key);
            }
            keys.forEach(key => localStorage.removeItem(key));
        } catch (e) {}
        const resp = await Utils.safeFetch(this._freshUrl('/navigation/structure'), { timeout: 15000, cache: 'no-store' });
        const structure = await resp.json();
        const categories = Object.keys(structure);
        if (!categories.length) return;
        const keepLevel1 = categories.includes(this.currentLevel1) ? this.currentLevel1 : categories[0];
        const keepLevel2 = this.currentLevel2;
        this.level1Nav.innerHTML = categories.map(cat =>
            `<button class="level1-btn ${cat === keepLevel1 ? 'active' : ''}" data-level1="${cat}">${this._escapeHtml(cat)}</button>`
        ).join('');
        this.currentLevel1 = null;
        await this.selectLevel1(keepLevel1, true);
        if (keepLevel2 && (this.categoryCache[keepLevel1] || []).some(sub => sub.id === keepLevel2)) {
            await this.selectLevel2(keepLevel2, true);
        }
        await this.updateStats();
    }

    loadIconCache() {
        try {
            const raw = localStorage.getItem('nav_icon_cache');
            if (raw) {
                const data = JSON.parse(raw);
                if (data.timestamp && (Date.now() - data.timestamp) < 7 * 24 * 60 * 60 * 1000) {
                    return data.map || {};
                }
            }
        } catch (e) {}
        return {};
    }

    saveIconCache() {
        try {
            const keys = Object.keys(this.iconCache);
            if (keys.length > this.MAX_ICON_CACHE_SIZE) {
                const toRemove = keys.slice(0, keys.length - this.MAX_ICON_CACHE_SIZE);
                toRemove.forEach(key => delete this.iconCache[key]);
            }
            localStorage.setItem('nav_icon_cache', JSON.stringify({
                map: this.iconCache,
                timestamp: Date.now()
            }));
        } catch (e) {}
    }

    _getCachedIcon(domain) { return this.iconCache[domain] || null; }
    _setCachedIcon(domain, iconUrl) {
        if (!domain) return;
        this.iconCache[domain] = iconUrl;
        this.saveIconCache();
    }

    _escapeHtml(str) { return Utils.escapeHtml(str); }
    
    _formatViews(views) {
        if (views >= 10000) return (views / 10000).toFixed(1).replace(/\.0$/, '') + 'W';
        if (views >= 1000) return (views / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
        return String(views || 0);
    }

    _getDomain(url) {
        try { return new URL(url).hostname; } catch { return ''; }
    }

    updateIndicator(navEl) {
        if (!navEl) return;
        let indicator = navEl.querySelector('.nav-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'nav-indicator';
            navEl.appendChild(indicator);
        }

        const activeBtn = navEl.querySelector('.active');
        if (activeBtn) {
            const offsetLeft = activeBtn.offsetLeft;
            const width = activeBtn.offsetWidth;
            
            const animate = indicator.style.opacity === '1';
            window.__liquidPill(indicator, offsetLeft, 0, width, 28, animate);
        } else {
            indicator.style.opacity = '0';
        }
    }

    handleResize() {
        this.updateIndicator(this.level1Nav);
        this.updateIndicator(this.level2Nav);
    }



    _renderSites(sites) {
        const container = this.level3Content;
        if (!container) return;

        if (!sites || !sites.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon"><i class="fas fa-folder-open"></i></div><h3 class="empty-title">暂无站点</h3></div>`;
            this.hasMoreData = false;
            return;
        }

        this.hasMoreData = sites.length >= this.pageSize;

        let html = '';
        sites.forEach((site, index) => {
            const views = site.views || 0;
            const formattedViews = this._formatViews(views);
            const desc = site.description || '暂无描述';
            const domain = this._getDomain(site.url);
            
            let imgSrc = site.icon && (site.icon.startsWith('http')) ? site.icon : '';
            if (!imgSrc && domain) {
                const cachedIcon = this._getCachedIcon(domain);
                imgSrc = cachedIcon || `${this.apiBase}/icon?domain=${encodeURIComponent(domain)}`;
            }
            const isHighViews = views >= 100;
            const viewsClass = isHighViews ? 'high-views' : '';
            const fallbackDisplay = imgSrc ? 'none' : 'flex';
            
            const isEagerLoad = index < 12;
            const imgTag = imgSrc 
                ? (isEagerLoad 
                    ? `<img src="${imgSrc}" class="site-logo" loading="eager">` 
                    : `<img data-src="${imgSrc}" class="site-logo lazy-icon" loading="lazy">`)
                : '';

            html += `
                <a href="${this._escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer" class="site-card${(site.valid === false || site.is_valid === 0) ? ' invalid' : ''}" data-id="${site.id}" data-views="${views}">
                    <div class="site-logo-wrap">
                        ${imgTag}
                        <div class="site-logo-fallback" style="display:${fallbackDisplay};">${this._escapeHtml(site.title.charAt(0))}</div>
                    </div>
                    <div class="card-top-bar">
                        <span class="view-count ${viewsClass}">${formattedViews}</span>
                        <button class="card-report-btn" title="报告死链" data-url="${this._escapeHtml(site.url)}" data-title="${this._escapeHtml(site.title)}"><i class="fas fa-exclamation"></i></button>
                    </div>
                    <div class="card-info">
                        <span class="site-title">${this._escapeHtml(site.title)}</span>
                    </div>
                    <div class="card-desc">
                        <div class="card-desc-inner">${this._escapeHtml(desc)}</div>
                    </div>
                </a>
            `;
        });

        container.innerHTML = html;
        this._bindCardEvents(container, sites);
        this._initImageLazyLoad();
        this.updateLoadMoreTrigger();
        this._animateCardsIn(container);
    }

    // 卡片入场动效：只动画首屏可见卡片，尊重减少动态效果偏好
    _cancelCardAnim() {
        if (this._cardAnim) {
            try { this._cardAnim.cancel ? this._cardAnim.cancel() : this._cardAnim.pause(); } catch (e) {}
            this._cardAnim = null;
        }
    }
    _animateCardsIn(container) {
        this._cancelCardAnim();
        if (!window.anime || !window.anime.animate) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const vh = window.innerHeight || 800;
        const cards = Array.from(container.querySelectorAll('.site-card'))
            .filter(card => card.getBoundingClientRect().top < vh)
            .slice(0, 24);
        if (!cards.length) return;
        this._cardAnim = window.anime.animate(cards, {
            opacity: [0, 1],
            translateY: [16, 0],
            duration: 420,
            delay: window.anime.stagger(18),
            ease: 'outCubic'
        });
    }

    _appendSites(sites) {
        const container = this.level3Content;
        if (!container) return;

        const existingTrigger = container.querySelector('.load-more-trigger');
        if (existingTrigger) existingTrigger.remove();
        const emptyState = container.querySelector('.empty-state');
        if (emptyState) emptyState.remove();

        if (!sites || !sites.length) {
            this.hasMoreData = false;
            this.updateLoadMoreTrigger();
            return;
        }

        let html = '';
        sites.forEach(site => {
            const views = site.views || 0;
            const formattedViews = this._formatViews(views);
            const desc = site.description || '暂无描述';
            const domain = this._getDomain(site.url);
            
            let imgSrc = site.icon && (site.icon.startsWith('http')) ? site.icon : '';
            if (!imgSrc && domain) {
                const cachedIcon = this._getCachedIcon(domain);
                imgSrc = cachedIcon || `${this.apiBase}/icon?domain=${encodeURIComponent(domain)}`;
            }
            const isHighViews = views >= 100;
            const viewsClass = isHighViews ? 'high-views' : '';
            const fallbackDisplay = imgSrc ? 'none' : 'flex';

            const imgTag = imgSrc ? `<img data-src="${imgSrc}" class="site-logo lazy-icon" loading="lazy">` : '';

            html += `
                <a href="${this._escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer" class="site-card${(site.valid === false || site.is_valid === 0) ? ' invalid' : ''}" data-id="${site.id}" data-views="${views}">
                    <div class="site-logo-wrap">
                        ${imgTag}
                        <div class="site-logo-fallback" style="display:${fallbackDisplay};">${this._escapeHtml(site.title.charAt(0))}</div>
                    </div>
                    <div class="card-top-bar">
                        <span class="view-count ${viewsClass}">${formattedViews}</span>
                        <button class="card-report-btn" title="报告死链" data-url="${this._escapeHtml(site.url)}" data-title="${this._escapeHtml(site.title)}"><i class="fas fa-exclamation"></i></button>
                    </div>
                    <div class="card-info">
                        <span class="site-title">${this._escapeHtml(site.title)}</span>
                    </div>
                    <div class="card-desc">
                        <div class="card-desc-inner">${this._escapeHtml(desc)}</div>
                    </div>
                </a>
            `;
        });

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const newNodes = Array.from(tempDiv.children);
        const newSitesData = [];
        
        newNodes.forEach(node => {
            container.appendChild(node);
            const id = parseInt(node.dataset.id);
            const site = sites.find(s => s.id === id);
            if (site) newSitesData.push(site);
        });

        this._bindCardEvents(container, newSitesData);
        this._initImageLazyLoad();
        this.hasMoreData = sites.length >= this.pageSize;
        this.updateLoadMoreTrigger();
    }

    _initImageLazyLoad() {
        if (!('IntersectionObserver' in window)) {
            document.querySelectorAll('.lazy-icon').forEach(img => {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
            });
            return;
        }

        if (!this.imageObserver) {
            this.imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        observer.unobserve(img);
                    }
                });
            }, { rootMargin: '100px 0px' });
        }

        document.querySelectorAll('.lazy-icon').forEach(img => {
            if (img.dataset.src && !img.src) {
                this.imageObserver.observe(img);
            }
        });
    }

    _bindCardEvents(container, sites) {
        container.querySelectorAll('.site-card').forEach(card => {
            if (card.dataset.bound) return;
            card.dataset.bound = 'true';

            const id = parseInt(card.dataset.id);
            const site = sites.find(s => s.id === id);
            if (!site) return;

            const imgEl = card.querySelector('.site-logo');
            const fallbackEl = card.querySelector('.site-logo-fallback');
            
            if (imgEl) {
                imgEl.onload = () => {
                    const domain = this._getDomain(site.url);
                    if (domain && imgEl.src) this._setCachedIcon(domain, imgEl.src);
                };
                imgEl.onerror = () => {
                    imgEl.style.display = 'none';
                    fallbackEl.style.display = 'flex';
                };
            }

            card.addEventListener('click', (e) => {
                if (e.target.closest('.card-report-btn')) return;
                /* Ctrl/Cmd/Shift/中键保持浏览器原生新标签打开习惯 */
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) { this._recordSiteOpen(site, card); return; }
                e.preventDefault();
                this._showSiteDetail(site, card);
            });
            const reportBtn = card.querySelector('.card-report-btn');
            if (reportBtn) {
                reportBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this._showReportConfirm(site, card);
                });
            }
        });
    }

    async _recordSiteOpen(site, card) {
            // 记录最近访问（侧滑栏展示，本地存储）
            try {
                const recentKey = 'starlink_recent_sites';
                let recent = JSON.parse(localStorage.getItem(recentKey) || '[]');
                if (!Array.isArray(recent)) recent = [];
                recent = recent.filter(x => x && x.url !== site.url);
                recent.unshift({ id: site.id || null, title: String(site.title), url: String(site.url), icon: (site.icon && site.icon.startsWith('http')) ? site.icon : '', ts: Date.now() });
                localStorage.setItem(recentKey, JSON.stringify(recent.slice(0, 8)));
                if (window.Starlink && window.Starlink.sidebar && window.Starlink.sidebar.renderRecent) window.Starlink.sidebar.renderRecent();
            } catch (err) {}

            const viewEl = card.querySelector('.view-count');
            const oldViews = parseInt(viewEl.dataset.views) || 0;
            const optimisticViews = oldViews + 1;
            
            viewEl.dataset.views = optimisticViews;
            viewEl.textContent = this._formatViews(optimisticViews);
            if (optimisticViews >= 100) viewEl.classList.add('high-views');
            
            const now = Date.now();
            const lastClick = this.clickThrottleMap.get(site.id) || 0;
            if (now - lastClick < 3000) {
                return; 
            }
            this.clickThrottleMap.set(site.id, now);
            // 防止 Map 无限增长：超过 500 条时删除最早的记录（Map 保持插入顺序）
            if (this.clickThrottleMap.size > 500) {
                const firstKey = this.clickThrottleMap.keys().next().value;
                this.clickThrottleMap.delete(firstKey);
            }

            let updateSuccess = false;
            try {
                const response = await Utils.safeFetch(`${this.apiBase}/click`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: site.id, url: site.url }),
                    keepalive: true
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data.views !== undefined) {
                        const correctedViews = data.views;
                        viewEl.dataset.views = correctedViews;
                        viewEl.textContent = this._formatViews(correctedViews);
                        if (correctedViews >= 100) viewEl.classList.add('high-views');
                        else viewEl.classList.remove('high-views');
                        updateSuccess = true;
                    }
                }
            } catch (err) {}

            if (!updateSuccess) {
                viewEl.dataset.views = oldViews;
                viewEl.textContent = this._formatViews(oldViews);
                if (oldViews >= 100) viewEl.classList.add('high-views');
                else viewEl.classList.remove('high-views');
            }
    }

    _showSiteDetail(site, card) {
        const existing = document.getElementById('siteDetailModal');
        if (existing) existing.remove();
        const invalid = card.classList.contains('invalid') || site.valid === false || site.is_valid === 0;
        const desc = site.description || '暂无描述';
        const views = parseInt(card.dataset.views) || site.views || 0;
        // currentLevel2 存的是子分类 ID，显示前映射回子分类名，映射不到就不显示 ID
        const subName = (() => {
            if (!this.currentLevel2) return '';
            const subs = this.categoryCache[this.currentLevel1] || [];
            const hit = subs.find(s => String(s.id) === String(this.currentLevel2));
            if (hit && hit.name) return hit.name;
            const btn = this.level2Nav && this.level2Nav.querySelector('.level2-btn.active');
            return (btn && btn.dataset.level2Name) || '';
        })();
        const cat = (!this.isSearching && this.currentLevel1)
            ? (this.currentLevel1 + (subName ? ' / ' + subName : '')) : '';
        const imgEl = card.querySelector('.site-logo');
        const iconSrc = (imgEl && (imgEl.currentSrc || imgEl.src)) || '';
        const modal = document.createElement('div');
        modal.id = 'siteDetailModal';
        modal.className = 'site-detail-modal';
        modal.innerHTML = `
            <div class="site-detail-content" role="dialog" aria-modal="true" aria-label="${this._escapeHtml(site.title)}">
                <button class="site-detail-close" aria-label="关闭">&times;</button>
                <div class="site-detail-head">
                    ${iconSrc ? `<img class="site-detail-icon" src="${this._escapeHtml(iconSrc)}" alt="">` : `<div class="site-detail-icon site-detail-fallback">${this._escapeHtml(site.title.charAt(0))}</div>`}
                    <div class="site-detail-titles">
                        <h3>${this._escapeHtml(site.title)}${invalid ? ' <span class="site-detail-invalid">已失效</span>' : ''}</h3>
                        <div class="site-detail-actions">
                            ${invalid
                                ? `<button class="site-detail-open" disabled>链接已失效</button>`
                                : `<a class="site-detail-open" href="${this._escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer">打开网站</a>`}
                            <button class="site-detail-copy">复制链接</button>
                            <button class="site-detail-report">报告死链</button>
                        </div>
                    </div>
                </div>
                <p class="site-detail-desc">${this._escapeHtml(desc)}</p>
                <div class="site-detail-footer">
                    ${cat ? `<div class="site-detail-meta"><span>${this._escapeHtml(cat)}</span></div>` : '<span></span>'}
                    <div class="site-detail-views"><span class="views-num ${views>=100?'views-hot':views>=50?'views-warm':views>=10?'views-mid':'views-low'}">${this._formatViews(views)}</span> 次访问</div>
                </div>
            </div>`;
        document.body.appendChild(modal);
        const content = modal.querySelector('.site-detail-content');
        const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        const cardRect = card.getBoundingClientRect();
        const flip = () => {
            const r = content.getBoundingClientRect();
            const cr = card.isConnected ? card.getBoundingClientRect() : cardRect;
            return {
                dx: (cr.left + cr.width / 2) - (r.left + r.width / 2),
                dy: (cr.top + cr.height / 2) - (r.top + r.height / 2),
                sx: Math.max(0.1, cr.width / r.width),
                sy: Math.max(0.1, cr.height / r.height)
            };
        };
        requestAnimationFrame(() => {
            modal.classList.add('active');
            if (!reduced && content.animate) {
                const f = flip();
                content.animate([
                    { transform: `translate(${f.dx}px,${f.dy}px) scale(${f.sx},${f.sy})`, opacity: 0.5, borderRadius: '16px' },
                    { transform: 'translate(0,0) scale(1,1)', opacity: 1 }
                ], { duration: 420, easing: 'cubic-bezier(0.22,1.2,0.36,1)' });
            }
        });
        let closing = false;
        const close = () => {
            if (closing) return; closing = true;
            document.removeEventListener('keydown', onKey);
            modal.classList.remove('active');
            const done = () => modal.remove();
            if (!reduced && content.animate && card.isConnected) {
                const f = flip();
                const anim = content.animate([
                    { transform: 'translate(0,0) scale(1,1)', opacity: 1 },
                    { transform: `translate(${f.dx}px,${f.dy}px) scale(${f.sx},${f.sy})`, opacity: 0.4 }
                ], { duration: 320, easing: 'cubic-bezier(0.55,0,0.55,0.2)', fill: 'forwards' });
                anim.onfinish = done; setTimeout(done, 400);
            } else setTimeout(done, reduced ? 0 : 200);
        };
        const onKey = (e) => { if (e.key === 'Escape') close(); };
        document.addEventListener('keydown', onKey);
        modal.querySelector('.site-detail-close').addEventListener('click', close);
        modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
        const openBtn = modal.querySelector('a.site-detail-open');
        if (openBtn) openBtn.addEventListener('click', () => { this._recordSiteOpen(site, card); close(); });
        modal.querySelector('.site-detail-copy').addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(site.url); }
            catch (e) {
                const ta = document.createElement('textarea');
                ta.value = site.url; document.body.appendChild(ta); ta.select();
                try { document.execCommand('copy'); } catch (err) {}
                ta.remove();
            }
            if (window.toast) window.toast.show('链接已复制', 'success');
        });
        modal.querySelector('.site-detail-report').addEventListener('click', () => { close(); this._showReportConfirm(site, card); });
    }

    _showReportConfirm(site, card) {
        const existing = document.getElementById('reportConfirmModal');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.id = 'reportConfirmModal';
        modal.className = 'report-confirm-modal';
        modal.innerHTML = `
            <div class="report-confirm-content">
                <h3>确认反馈</h3>
                <p>确定已失效「<strong>${this._escapeHtml(site.title)}</strong>」吗？</p>
                <div class="report-turnstile" style="margin: 10px 0;"></div>
                <div class="report-confirm-actions">
                    <button class="btn-cancel">取消</button>
                    <button class="btn-confirm">确认反馈</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        requestAnimationFrame(() => { modal.classList.add('active'); });
        let reportTurnstile = null;
        if (window.StarlinkTurnstile) {
            window.StarlinkTurnstile.render(modal.querySelector('.report-turnstile'))
                .then(t => { reportTurnstile = t; }).catch(() => {});
        }

        const close = () => {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 200);
        };

        modal.querySelector('.btn-cancel').addEventListener('click', close);
        modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

        modal.querySelector('.btn-confirm').addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            const turnstileToken = reportTurnstile ? reportTurnstile.getToken() : '';
            btn.disabled = true;
            btn.textContent = '提交中...';
            try {
                const res = await Utils.safeFetch(`${this.apiBase}/report-dead-link`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: site.url, title: site.title, turnstileToken })
                });
                if (res.ok) {
                    window.toast.show('已反馈，管理员将处理', 'success');
                    card.classList.add('invalid');
                    close();
                } else {
                    const err = await res.json().catch(() => ({}));
                    window.toast.show(err.error || '反馈失败', 'error');
                    btn.disabled = false;
                    btn.textContent = '确认反馈';
                }
            } catch (err) {
                window.toast.show('网络错误', 'error');
                btn.disabled = false;
                btn.textContent = '确认反馈';
            }
        });
    }

    _showSkeleton() {
        const container = this.level3Content;
        if (!container) return;
        let html = '';
        for (let i = 0; i < 18; i++) {
            html += `<div class="skeleton-card"></div>`;
        }
        container.innerHTML = html;
    }

    _showError(message = '加载失败，请点击重试') {
        const container = this.level3Content;
        if (!container) return;
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"><i class="fas fa-exclamation-triangle"></i></div>
                <h3 class="empty-title">${this._escapeHtml(message)}</h3>
                <button class="retry-btn" id="navRetryBtn">重试</button>
            </div>
        `;
        const retryBtn = container.querySelector('#navRetryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                if (this.currentLevel2) this.selectLevel2(this.currentLevel2, true);
            });
        }
    }

    updateLoadMoreTrigger() {
        const container = this.level3Content;
        if (!container) return;
        const oldTrigger = container.querySelector('.load-more-trigger');
        if (oldTrigger) oldTrigger.remove();
        if (this.isSearching) return;

        if (!this.hasMoreData || this.currentLevel2 === null) {
            const footer = document.createElement('div');
            footer.className = 'load-more-trigger is-end';
            footer.textContent = '就这些啦，发现好站欢迎投稿🎉';
            container.appendChild(footer);
            return;
        }

        const trigger = document.createElement('div');
        trigger.className = 'load-more-trigger';
        container.appendChild(trigger);
        this.setupIntersectionObserver(trigger);
    }

    setupIntersectionObserver(trigger) {
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
            this.intersectionObserver = null;
        }
        this.intersectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.isLoadingMore && this.hasMoreData && !this.isSearching) {
                    this.loadMoreSites();
                }
            });
        }, { rootMargin: '0px 0px 200px 0px', threshold: 0.1 });

        if (trigger) {
            this.intersectionObserver.observe(trigger);
            this.loadMoreTrigger = trigger;
        }
    }

    async loadMoreSites() {
        if (this.isLoadingMore || !this.hasMoreData || !this.currentLevel2 || this.isSearching) return;
        this.isLoadingMore = true;
        const nextPage = this.currentPage + 1;
        const cacheKey = `${this.currentLevel2}_${nextPage}`;

        if (this.siteCache.has(cacheKey)) {
            const data = this.siteCache.get(cacheKey);
            this._appendSites(data.sites);
            this.currentPage = nextPage;
            this.isLoadingMore = false;
            return;
        }

        const subAtStart = this.currentLevel2;
        try {
            const data = await this.loadSubcategorySites(subAtStart, nextPage);
            this.siteCache.set(cacheKey, data);
            if (this.currentLevel2 !== subAtStart) return;
            this._appendSites(data.sites);
            this.currentPage = nextPage;
        } catch (error) {
            const container = this.level3Content;
            const trigger = container.querySelector('.load-more-trigger');
            if (trigger) {
                trigger.style.visibility = 'visible';
                trigger.style.height = 'auto';
                trigger.style.padding = '20px';
                trigger.innerHTML = `<button class="retry-btn" id="navLoadMoreRetry">重试加载更多</button>`;
                const retryBtn = trigger.querySelector('#navLoadMoreRetry');
                retryBtn.addEventListener('click', () => {
                    trigger.remove();
                    this.loadMoreSites();
                });
            }
        } finally {
            this.isLoadingMore = false;
        }
    }

    async loadSubcategorySites(subId, page) {
        const url = this._freshUrl(`/navigation/sites?subcategory_id=${subId}&page=${page}&limit=${this.pageSize}`);
        const response = await Utils.safeFetch(url, { timeout: 10000 });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    }

    async refreshCurrentSubcategory() {
        if (!this.currentLevel2) return;
        const keysToDelete = [];
        for (const key of this.siteCache.keys()) {
            if (key.startsWith(`${this.currentLevel2}_`)) keysToDelete.push(key);
        }
        keysToDelete.forEach(key => this.siteCache.delete(key));

        this.currentPage = 1;
        this.hasMoreData = true;
        await this.selectLevel2(this.currentLevel2, true);
        await this.updateStats();
    }

    async selectLevel1(categoryName, isUserClick = false) {
        if (this.currentLevel1 === categoryName && !isUserClick && this.currentLevel2 && this.level2Nav && this.level2Nav.querySelector('.level2-btn')) return;
        const seq = ++this._renderSeq;
        this._cancelCardAnim();
        this.currentLevel1 = categoryName;
        this.currentLevel2 = null;
        this.currentPage = 1;
        this.hasMoreData = true;

        document.querySelectorAll('.level1-btn').forEach(b => {
            b.classList.toggle('active', b.dataset.level1 === categoryName);
        });
        this.updateIndicator(this.level1Nav);

        const data = await this.loadCategoryData(categoryName);
        this.categoryCache[categoryName] = data.subcategories || [];
        if (seq !== this._renderSeq) return;

        this.renderLevel2(categoryName, seq);

        const subs = this.categoryCache[categoryName];
        if (subs && subs.length) {
            await this.selectLevel2(subs[0].id, true);
        } else {
            this.level3Content.innerHTML = `<div class="empty-state"><div class="empty-icon"><i class="fas fa-folder-open"></i></div><h3 class="empty-title">该分类下暂无子分类</h3></div>`;
        }
        await this.updateStats();
    }

    async loadCategoryData(categoryName, forceRefresh = false) {
        const cacheKey = `nav_data_${categoryName}`;
        const cached = Storage.get(cacheKey);
        const now = Date.now();

        const versionTime = parseInt(this._dataVersion, 10) || 0;
        if (!forceRefresh && cached && cached.data && cached.timestamp && cached.timestamp >= versionTime) {
            if (now - cached.timestamp < 30 * 60 * 1000) return cached.data;
        }

        const MAX_RETRIES = 3;
        let lastError = null;
        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const response = await Utils.safeFetch(
                    this._freshUrl(`/navigation/category-sites?category=${encodeURIComponent(categoryName)}`),
                    { timeout: 15000 }
                );
                if (response.status === 503 && attempt < MAX_RETRIES - 1) {
                    await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
                    continue;
                }
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const json = await response.json();
                if (!json.subcategories) throw new Error('Invalid response');

                Storage.set(cacheKey, { data: json, timestamp: now });
                return json;
            } catch (error) {
                lastError = error;
                if (attempt < MAX_RETRIES - 1) {
                    await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
                }
            }
        }
        throw lastError || new Error('加载失败');
    }

    renderLevel2(categoryName, seq) {
        const subs = this.categoryCache[categoryName] || [];
        if (!subs.length) {
            this.level2Nav.innerHTML = '<div style="padding:16px;color:var(--text-secondary);font-size:11px;text-align:center;">暂无子分类</div>';
            this.updateIndicator(this.level2Nav);
            return;
        }
        // 子分类立即同步渲染，计数异步补徽标，避免连点时子分类与卡片错位
        this.level2Nav.innerHTML = subs.map((sub) => {
            const isActive = (this.currentLevel2 === sub.id);
            return `<button class="level2-btn ${isActive ? 'active' : ''}" data-level2="${sub.id}" data-level2-name="${this._escapeHtml(sub.name)}"><span class="level2-btn-text">${this._escapeHtml(sub.name)}</span></button>`;
        }).join('');
        this.level2Nav.querySelectorAll('.level2-btn').forEach(btn => {
            btn.addEventListener('click', () => { this.selectLevel2(parseInt(btn.dataset.level2), true); });
        });
        this.updateIndicator(this.level2Nav);
        this.fetchSubcategoryCounts(subs.map(x => x.id)).then(counts => {
            if (seq !== undefined && seq !== this._renderSeq && this.currentLevel1 !== categoryName) return;
            if (this.currentLevel1 !== categoryName) return;
            this.subCounts = counts;
            this.level2Nav.querySelectorAll('.level2-btn').forEach(btn => {
                const count = counts[btn.dataset.level2] || 0;
                if (count > 0 && !btn.querySelector('.level2-btn-count')) {
                    const badge = document.createElement('span');
                    badge.className = 'level2-btn-count';
                    badge.textContent = count;
                    btn.appendChild(badge);
                }
            });
            this.updateIndicator(this.level2Nav);
        }).catch(() => {});
    }

    async fetchSubcategoryCounts(subIds) {
        if (!subIds || !subIds.length) return {};
        try {
            const response = await Utils.safeFetch(this._freshUrl(`/subcategory/counts?ids=${subIds.join(',')}`), { timeout: 5000 });
            return await response.json();
        } catch (e) { return {}; }
    }

    async selectLevel2(subId, forceRefresh = false) {
        if (this.currentLevel2 === subId && !forceRefresh) return;
        const seq = ++this._renderSeq;
        this._cancelCardAnim();
        this.currentLevel2 = subId;
        this.currentPage = 1;
        this.hasMoreData = true;
        this.isSearching = false;

        document.querySelectorAll('.level2-btn').forEach(b => {
            b.classList.toggle('active', parseInt(b.dataset.level2) === subId);
        });
        this.updateIndicator(this.level2Nav);

        if (forceRefresh) {
            const keysToDelete = [];
            for (const key of this.siteCache.keys()) {
                if (key.startsWith(`${subId}_`)) keysToDelete.push(key);
            }
            keysToDelete.forEach(key => this.siteCache.delete(key));
        }

        const cacheKey = `${subId}_1`;
        if (!forceRefresh && this.siteCache.has(cacheKey)) {
            const data = this.siteCache.get(cacheKey);
            this._renderSites(data.sites);
            return;
        }

        this._showSkeleton();
        try {
            const data = await this.loadSubcategorySites(subId, 1);
            this.siteCache.set(cacheKey, data);
            if (seq !== this._renderSeq) return;
            this._renderSites(data.sites);
        } catch (error) {
            if (seq !== this._renderSeq) return;
            this._showError('加载失败，请点击重试');
        }
    }

    initSwipeGesture() {
        if (!this.level3Content) return;

        let startX = 0;
        let startY = 0;
        let isSwiping = false;

        this.level3Content.addEventListener('touchstart', (e) => {
            if (this.isSearching || !this.currentLevel2) return;
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            isSwiping = false;
        }, { passive: true });

        this.level3Content.addEventListener('touchmove', (e) => {
            if (this.isSearching || !this.currentLevel2) return;
            const touch = e.touches[0];
            const deltaX = touch.clientX - startX;
            const deltaY = touch.clientY - startY;

            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 30) {
                isSwiping = true;
            }
        }, { passive: true });

        this.level3Content.addEventListener('touchend', (e) => {
            if (this.isSearching || !this.currentLevel2 || !isSwiping) return;

            const touch = e.changedTouches[0];
            const deltaX = touch.clientX - startX;

            if (Math.abs(deltaX) < 60) return;

            const subs = this.categoryCache[this.currentLevel1] || [];
            if (subs.length <= 1) return; 

            const currentIndex = subs.findIndex(s => s.id === this.currentLevel2);
            if (currentIndex === -1) return;

            let nextIndex = -1;
            if (deltaX < 0) {
                nextIndex = currentIndex + 1;
                if (nextIndex >= subs.length) nextIndex = 0;
            } else {
                nextIndex = currentIndex - 1;
                if (nextIndex < 0) nextIndex = subs.length - 1;
            }

            this.level3Content.style.opacity = '0.5';
            setTimeout(() => {
                this.selectLevel2(subs[nextIndex].id, true);
                const targetBtn = document.querySelector(`.level2-btn[data-level2="${subs[nextIndex].id}"]`);
                if (targetBtn) {
                    targetBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }
                setTimeout(() => { this.level3Content.style.opacity = '1'; }, 100);
            }, 100);
        }, { passive: true });
    }

    createSearchBox() {
        const navHeader = document.querySelector('.navigation-header');
        if (!navHeader || navHeader.querySelector('.nav-search-box')) return;
        const container = document.createElement('div');
        container.className = 'nav-search-box';
        container.innerHTML = `
            <div class="search-input-wrapper">
                <i class="fas fa-search search-icon-prefix"></i>
                <input type="text" id="navSearchInput" placeholder="搜索本站链接..." autocomplete="off">
                <button class="search-clear-btn" id="navSearchClearBtn" aria-label="清除搜索"><i class="fas fa-times"></i></button>
            </div>
            <span class="search-result-hint" id="navSearchHint" style="display:none;"></span>
        `;
        navHeader.appendChild(container);

        const input = document.getElementById('navSearchInput');
        const clearBtn = document.getElementById('navSearchClearBtn');

        input.addEventListener('input', () => {
            const query = input.value.trim();
            clearBtn.style.display = query ? 'flex' : 'none';
            const now = Date.now();
            if (now - this.lastInputTime < 100) return;
            this.lastInputTime = now;
            clearTimeout(this.searchTimer);
            this.searchTimer = setTimeout(() => {
                if (query) this.performSearch(query);
                else this.clearSearch();
            }, 300);
        });

        clearBtn.addEventListener('click', () => {
            input.value = '';
            clearBtn.style.display = 'none';
            if (this.searchAbortController) {
                this.searchAbortController.abort();
                this.searchAbortController = null;
        this._renderSeq = 0;
        this._cardAnim = null;
            }
            this.clearSearch();
            input.focus();
        });
    }

    async performSearch(query) {
        if (!query.trim()) return;
        if (this.searchAbortController) this.searchAbortController.abort();
        this.searchAbortController = new AbortController();

        const seq = ++this._renderSeq;
        this._cancelCardAnim();
        this.isSearching = true;
        this.searchQuery = query;
        this._showSkeleton();
        try {
            const response = await Utils.safeFetch(
                `${this.apiBase}/search?q=${encodeURIComponent(query)}`,
                { signal: this.searchAbortController.signal }
            );
            const results = await response.json();
            if (seq !== this._renderSeq) return;
            if (!results.length) {
                this.level3Content.innerHTML = `<div class="empty-state"><div class="empty-icon"><i class="fas fa-search"></i></div><h3 class="empty-title">未找到相关链接</h3></div>`;
            } else {
                this._renderSites(results);
            }
            const hintEl = document.getElementById('navSearchHint');
            if (hintEl) {
                hintEl.style.display = 'block';
                hintEl.textContent = `找到 ${results.length} 个结果`;
            }
            const trigger = this.level3Content.querySelector('.load-more-trigger');
            if (trigger) trigger.style.display = 'none';
        } catch (e) {
            if (e.name === 'AbortError') return;
            this.level3Content.innerHTML = '<div class="empty-state">搜索失败，请重试</div>';
        } finally {
            this.isSearching = false;
            this.searchAbortController = null;
        this._renderSeq = 0;
        this._cardAnim = null;
        }
    }

    clearSearch() {
        if (!this.isSearching && !this.searchQuery) return;
        this.isSearching = false;
        this.searchQuery = '';
        const hintEl = document.getElementById('navSearchHint');
        if (hintEl) hintEl.style.display = 'none';
        if (this.currentLevel2) {
            this.selectLevel2(this.currentLevel2, true);
        } else if (this.currentLevel1 && this.categoryCache[this.currentLevel1]) {
            const subs = this.categoryCache[this.currentLevel1];
            if (subs.length) this.selectLevel2(subs[0].id, true);
        }
    }

    async updateStats() { await this.fetchTotalSitesCount(); }

    async fetchTotalSitesCount() {
        try {
            const response = await Utils.safeFetch(this._freshUrl('/total-sites-count'), { timeout: 5000 });
            const data = await response.json();
            if (data.total !== undefined) {
                this.totalSites = data.total;
                if (this.siteCountEl) this.siteCountEl.textContent = this.totalSites + '+';
                if (this.invalidCountEl && data.invalid !== undefined) this.invalidCountEl.textContent = data.invalid;
            }
        } catch (error) {
            if (this.siteCountEl && !this.siteCountEl.textContent) this.siteCountEl.textContent = '?+';
        }
    }

    async init() {
        if (this.isInitialized) return;
        if (this._initPromise) return this._initPromise;
        this._initPromise = this._initOnce().finally(() => { this._initPromise = null; });
        return this._initPromise;
    }

    async _initOnce() {
        const MAX_RETRIES = 3;
        let lastError = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            try {
                const resp = await Utils.safeFetch(this._freshUrl('/navigation/structure'), { timeout: 15000 });
                if (resp.status === 503 && attempt < MAX_RETRIES - 1) {
                    await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
                    continue;
                }
                if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

                const structure = await resp.json();
                const categories = Object.keys(structure);
                if (!categories.length) throw new Error('No categories');

                this.level1Nav.innerHTML = categories.map((cat, idx) =>
                    `<button class="level1-btn ${idx === 0 ? 'active' : ''}" data-level1="${cat}">${this._escapeHtml(cat)}</button>`
                ).join('');

                if (!this._isEventsBound) {
                    this.level1Nav.addEventListener('click', (e) => {
                        const btn = e.target.closest('.level1-btn');
                        if (btn) this.selectLevel1(btn.dataset.level1, true);
                    });
                    window.addEventListener('resize', this._boundResizeHandler);
                    this._isEventsBound = true;
                }

                await this.selectLevel1(categories[0], false);
                // 初始化兜底：子分类/卡片未渲染时强制重选默认分类，避免刷新后需手动点分类
                if (!this.currentLevel2 || !this.level2Nav.querySelector('.level2-btn')) {
                    this.currentLevel1 = null;
                    await this.selectLevel1(categories[0], true);
                }
                this.createSearchBox();
                await this.updateStats();

                this.initSwipeGesture();

                if ('requestIdleCallback' in window) {
                    requestIdleCallback(() => this.preloadAllCategories());
                } else {
                    setTimeout(() => this.preloadAllCategories(), 2000);
                }

                this.isInitialized = true;
                setTimeout(() => this._prefetchIcons(), 2000);
                return;
            } catch (error) {
                lastError = error;
                if (attempt < MAX_RETRIES - 1) {
                    await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
                }
            }
        }
        this.level3Content.innerHTML = `<div class="empty-state"><div class="empty-icon"><i class="fas fa-exclamation-triangle"></i></div><h3 class="empty-title">加载失败，请刷新页面</h3><button class="retry-btn" id="navInitRetryBtn" style="margin-top:12px;">重试</button></div>`;
        const retryBtn = document.getElementById('navInitRetryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => { this.isInitialized = false; this.init(); });
        }
    }

    async _prefetchIcons() {
        try {
            const domains = new Set();
            for (const cached of this.siteCache.values()) {
                const sites = cached.sites || (cached.data && cached.data.sites);
                if (sites) {
                    for (const site of sites) {
                        const domain = this._getDomain(site.url);
                        if (domain && !this._getCachedIcon(domain)) domains.add(domain);
                    }
                }
            }
            if (domains.size === 0) return;

            const domainList = Array.from(domains).slice(0, 50);
            const resp = await Utils.safeFetch(
                `${this.apiBase}/batch-icons?domains=${domainList.map(d => encodeURIComponent(d)).join(',')}`,
                { timeout: 5000 }
            );
            const data = await resp.json();
            if (data.icons) {
                Object.values(data.icons).forEach(url => {
                    if (url) {
                        const img = new Image();
                        img.src = url.startsWith('http') ? url : `${this.apiBase}${url}`;
                    }
                });
            }
        } catch (e) {}
    }

    async preloadAllCategories() {
        try {
            const resp = await Utils.safeFetch(this._freshUrl('/navigation/structure'), { timeout: 5000 });
            const structure = await resp.json();
            const categories = Object.keys(structure);
            await Promise.all(categories.map(cat => this.loadCategoryData(cat, false).catch(() => null)));
        } catch (e) {}
    }

    destroy() {
        this._isDestroyed = true;
        if (this.intersectionObserver) {
            this.intersectionObserver.disconnect();
            this.intersectionObserver = null;
        }
        if (this.imageObserver) {
            this.imageObserver.disconnect();
            this.imageObserver = null;
        }
        if (this.loadMoreTrigger) this.loadMoreTrigger = null;
        if (this.searchTimer) { clearTimeout(this.searchTimer); this.searchTimer = null; }
        if (this.searchAbortController) {
            this.searchAbortController.abort();
            this.searchAbortController = null;
        this._renderSeq = 0;
        this._cardAnim = null;
        }
        
        if (this._isEventsBound) {
            window.removeEventListener('resize', this._boundResizeHandler);
            this._isEventsBound = false;
        }
        
        this.siteCache.clear();
        this.iconCache = {};
        this.clickThrottleMap.clear();
    }
}

window.OptimizedNavigation = OptimizedNavigation;