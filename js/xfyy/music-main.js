/* music-main.js - 优化版 */
let musicPlayer = null;
let _lastVolume = null;

function tryInitMusicPlayer(retry = 0) {
    if (typeof MusicPlayer !== 'undefined') {
        try {
            musicPlayer = new MusicPlayer();
            if (!window.Starlink) window.Starlink = {};
            if (!window.Starlink.musicPlayer) {
                window.Starlink.musicPlayer = musicPlayer;
            }
            window.musicPlayer = window.Starlink.musicPlayer;

            if (typeof Utils?.isMobile === 'function' && Utils.isMobile()) {
                document.body.classList.add('mobile-device');
            }

            setTimeout(() => {
                musicPlayer?.loadApiPlaylist?.(musicPlayer.currentApi);
            }, 500);
        } catch (error) {
            console.error('音乐播放器核心初始化失败:', error);
            window.toast?.show('音乐播放器初始化失败', 'error');
        }
        return;
    }

    if (retry < 10) {
        setTimeout(() => tryInitMusicPlayer(retry + 1), 300);
    } else {
        console.error('MusicPlayer 类长时间未加载');
        window.toast?.show('音乐播放器加载失败', 'error');
    }
}

function initWhenReady() {
    const playerEl = document.getElementById('musicPlayer');
    if (playerEl && !playerEl.classList.contains('show')) {
        playerEl.style.display = 'none';
    }
    tryInitMusicPlayer();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWhenReady);
} else {
    initWhenReady();
}

// ---------- 全局错误处理 ----------
(function setupMusicGlobalErrorHandlers() {
    if (window._errorHandlerSetup || window.errorHandler) {
        return;
    }

    const shouldIgnore = (message) => {
        const m = String(message || '');
        return m === 'Script error.' || m === 'null' || m === 'undefined' || m.trim() === '';
    };

    window.addEventListener('error', (event) => {
        const msg = event.message || event.error?.message || '';
        if (shouldIgnore(msg)) return;
        console.error('全局错误:', event.error);
    });

    window.addEventListener('unhandledrejection', (event) => {
        const reason = event.reason;
        const msg = reason?.message || String(reason);
        if (shouldIgnore(msg)) return;
        console.error('未处理的Promise拒绝:', reason);
    });
})();

// ---------- 全局 API ----------
window.toggleMusicPlayer = () => window.Starlink?.navbar?.toggleMusicPlayer?.() || window.app?.components?.navbar?.toggleMusicPlayer?.();
window.showMusicPlayer = () => window.Starlink?.navbar?.showMusicPlayer?.() || window.app?.components?.navbar?.showMusicPlayer?.();
window.hideMusicPlayer = () => window.Starlink?.navbar?.hideMusicPlayer?.() || window.app?.components?.navbar?.hideMusicPlayer?.();
window.cleanupMusicPlayer = () => {
    if (window.Starlink?.musicPlayer) window.Starlink.musicPlayer.cleanup?.();
    else if (window.musicPlayer) window.musicPlayer.cleanup?.();
};

window.addEventListener('beforeunload', () => window.cleanupMusicPlayer());

// ---------- 键盘快捷键 ----------
document.addEventListener('keydown', (e) => {
    const player = window.Starlink?.musicPlayer || window.musicPlayer;
    if (!player) return;

    if (e.code === 'Space' && !e.target.matches('input, textarea, select')) {
        e.preventDefault();
        player.togglePlay?.();
    }
    if (e.code === 'ArrowLeft' && e.ctrlKey) {
        e.preventDefault();
        player.previous?.();
    }
    if (e.code === 'ArrowRight' && e.ctrlKey) {
        e.preventDefault();
        player.next?.();
    }
    if (e.code === 'KeyM' && e.ctrlKey) {
        e.preventDefault();
        const currentVol = typeof player.volume === 'number' ? player.volume : 0;
        if (currentVol > 0) {
            // 静音前记住当前音量
            _lastVolume = currentVol;
            player.setVolume?.(0);
        } else {
            // 恢复上次音量（首次无记录时用 0.5）
            player.setVolume?.(_lastVolume || 0.5);
        }
    }
});

// ---------- 可见性变化优化 ----------
document.addEventListener('visibilitychange', () => {
    const player = window.Starlink?.musicPlayer || window.musicPlayer;
    if (player && document.hidden && player.updateAnimationFrame) {
        cancelAnimationFrame(player.updateAnimationFrame);
        player.updateAnimationFrame = null;
    }
});