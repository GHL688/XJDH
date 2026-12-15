:root { --sidebar-width: 240px; }

.sidebar-overlay {
    position: fixed; inset: 0;
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(2px);
    -webkit-backdrop-filter: blur(2px);
    z-index: 1000;
    opacity: 0; visibility: hidden;
    transition: opacity 0.3s ease, visibility 0.3s ease;
}
.sidebar-overlay.active { opacity: 1; visibility: visible; }

.sidebar {
    position: fixed;
    left: var(--container-padding-xs);
    top: 60px;
    width: var(--sidebar-width);
    /* 回退方案：用 visualViewport 算出的底部遮挡高度（支持不支持 dvh 的旧浏览器） */
    max-height: calc(100vh - 76px - var(--browser-bottom-inset, 0px) - env(safe-area-inset-bottom, 0px));
    /* 现代移动端浏览器：动态视口高度，自动扣除底部工具栏 */
    max-height: calc(100dvh - 76px - env(safe-area-inset-bottom, 0px));
    background: var(--bg-card);
    border-radius: 10px;
    border: 1px solid var(--border-color);
    box-shadow: 0 10px 30px rgba(0,0,0,0.25);
    z-index: 1001;
    transform: translateX(calc(-100% - var(--container-padding-xs)));
    transition: transform 0.35s cubic-bezier(0.2, 0.9, 0.4, 1.1);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    will-change: transform;
}
.sidebar.active { transform: translateX(0); }

.sidebar-wallpaper { position: relative; width: 100%; aspect-ratio: 16/9; border-radius: 10px 10px 0 0; overflow: hidden; background-size: cover; background-position: center; flex-shrink: 0; }
.sidebar-wallpaper-overlay { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 100%); }
.sidebar-wallpaper-user-info { position: absolute; left: 12px; bottom: 12px; display: flex; align-items: center; gap: 10px; color: #fff; z-index: 2; }
.sidebar-wallpaper-avatar { width: 44px; height: 44px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.4); overflow: hidden; cursor: pointer; }
.sidebar-wallpaper-avatar img { width: 100%; height: 100%; object-fit: cover; }
.sidebar-wallpaper-nickname { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
.sidebar-wallpaper-signature { font-size: 11px; opacity: 0.9; }

.daily-quote-card { margin: 10px 12px; padding: 8px; border-radius: 6px; background: var(--bg-secondary); flex-shrink: 0; }
.daily-quote-card p { font-size: 11px; line-height: 1.4; text-align: center; margin: 0; color: var(--text-secondary); font-style: italic; }

.sidebar-categories {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    padding: 0 10px 6px;
}
.category-group { margin-bottom: 8px; border-radius: 6px; border: 1px solid var(--border-color); overflow: hidden; background: var(--bg-card); }
.category-group-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; cursor: pointer; transition: background 0.2s; }
.category-group-header:hover { background: rgba(67,97,238,0.06); }
.category-name { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: var(--text-primary); }
.category-name i { color: var(--primary-color); font-size: 12px; width: 16px; text-align: center; }
.category-toggle { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; border: none; background: transparent; transition: transform 0.3s; color: var(--text-secondary); }
.category-group.expanded .category-toggle { transform: rotate(180deg); }
.category-items { max-height: 0; overflow: hidden; transition: max-height 0.3s; }
.category-group.expanded .category-items { max-height: 400px; }
.category-item { display: flex; align-items: center; gap: 10px; padding: 8px 12px 8px 36px; font-size: 11px; width: 100%; border: none; background: transparent; text-align: left; cursor: pointer; color: var(--text-primary); transition: all 0.2s; }
.category-item i { width: 16px; font-size: 12px; color: var(--text-secondary); }
.category-item:hover { background: rgba(67,97,238,0.08); color: var(--primary-color); padding-left: 40px; }
.category-item:hover i { color: var(--primary-color); }

.sidebar-footer { padding: 10px 12px; gap: 8px; border-top: 1px solid var(--border-color); display: flex; justify-content: space-around; background: var(--bg-card); flex-shrink: 0; }
.footer-btn { flex: 1; display: flex; justify-content: center; padding: 6px 0; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-secondary); cursor: pointer; transition: all 0.2s; }
.footer-btn i { font-size: 15px; }
.footer-btn[data-action="notebook"] { color: #8b5cf6; }
.footer-btn[data-action="notebook"]:hover { background: rgba(139,92,246,0.15); color: #7c3aed; }
.footer-btn[data-action="submit"] { color: #06b6d4; }
.footer-btn[data-action="submit"]:hover { background: rgba(6,182,212,0.15); color: #0891b2; }
.footer-btn[data-action="about"] { color: #ec4899; }
.footer-btn[data-action="about"]:hover { background: rgba(236,72,153,0.15); color: #db2777; }
.footer-btn[data-action="qq"] { color: #3b82f6; }
.footer-btn[data-action="qq"]:hover { background: rgba(59,130,246,0.15); color: #2563eb; }