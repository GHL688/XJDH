/* stats.js - 修复定时器叠加导致的内存泄漏 */

const WORKER_URL = (typeof Utils !== 'undefined' && Utils.getApiBase) ? Utils.getApiBase() : (window.APP_CONFIG?.API_BASE || 'https://api.xjdh688.ccwu.cc');

const SESSION_KEY = 'visitor_session_id';
let pageEnterTime = Date.now();

// ===== 新增：全局定时器变量，防止重复创建 =====
let uptimeInterval = null;
let statsInterval = null;
// ==========================================

function getVisitorSession() {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
        sid = 'vs_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
}

function formatUptime(ms) {
    if (ms < 0) return "刚刚上线";
    const days = Math.floor(ms / (24 * 3600 * 1000));
    if (days > 0) return `${days}天`;
    return "不足1天";
}

function updateUptimeDisplay(startTimeMs) {
    if (!startTimeMs) return;
    const uptimeMs = Date.now() - startTimeMs;
    const formatted = formatUptime(uptimeMs);
    const uptimeEls = document.querySelectorAll('#uptime');
    uptimeEls.forEach(el => {
        if (el) el.textContent = formatted;
    });
}

async function fetchUptimeStart() {
    try {
        const res = await fetch(`${WORKER_URL}/uptime`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        
        // 核心修复：清理旧定时器，再设置新定时器
        if (uptimeInterval) clearInterval(uptimeInterval);
        updateUptimeDisplay(data.startTime);
        uptimeInterval = setInterval(() => updateUptimeDisplay(data.startTime), 1000);
        
    } catch (e) {
        const uptimeEls = document.querySelectorAll('#uptime');
        uptimeEls.forEach(el => {
            if (el) el.textContent = '获取失败';
        });
    }
}

async function postToWorker(endpoint, extraData = {}) {
    const visitorId = getVisitorSession();
    try {
        await fetch(`${WORKER_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Device-Id': visitorId
            },
            body: JSON.stringify({ visitorId, ...extraData })
        });
    } catch (e) {}
}

// ===== 增强：发送离线信号（含停留时长） =====
function sendOfflineSignal() {
    const visitorId = getVisitorSession();
    const duration = Math.floor((Date.now() - pageEnterTime) / 1000);
    const data = { visitorId, duration };
    if (navigator.sendBeacon) {
        // 使用 Blob 发送，防止后端解析失败
        const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
        navigator.sendBeacon(`${WORKER_URL}/offline`, blob);
    } else {
        fetch(`${WORKER_URL}/offline`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
            keepalive: true
        }).catch(() => {});
    }
}

async function refreshStats() {
    try {
        const res = await fetch(`${WORKER_URL}/stats`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        
        const onlineEls = document.querySelectorAll('#onlineCount');
        onlineEls.forEach(el => { if (el) el.textContent = data.online; });
        
        const todayEls = document.querySelectorAll('#todayCount');
        todayEls.forEach(el => { if (el) el.textContent = data.today_uv; });
        
        const totalEls = document.querySelectorAll('#totalCount');
        totalEls.forEach(el => { if (el) el.textContent = data.total_pv; });
        
        const siteCountEls = document.querySelectorAll('#siteCount');
        if (siteCountEls.length && data.total_sites !== undefined) {
            siteCountEls.forEach(el => { if (el) el.textContent = data.total_sites + '+'; });
        }
    } catch (e) {}
}

let heartbeatInterval = null;

function handleVisibilityChange() {
    if (document.hidden) {
        sendOfflineSignal();
        if (heartbeatInterval) {
            clearInterval(heartbeatInterval);
            heartbeatInterval = null;
        }
        // 页面隐藏时暂停状态轮询，节省性能
        if (statsInterval) {
            clearInterval(statsInterval);
            statsInterval = null;
        }
    } else {
        pageEnterTime = Date.now();
        if (!heartbeatInterval) {
            postToWorker('/heartbeat');
            heartbeatInterval = setInterval(() => postToWorker('/heartbeat'), 30000);
        }
        // 页面恢复可见时，重新开启状态轮询
        if (!statsInterval) {
            refreshStats();
            statsInterval = setInterval(refreshStats, 60000);
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    pageEnterTime = Date.now();
    postToWorker('/visit');
    postToWorker('/heartbeat');
    heartbeatInterval = setInterval(() => postToWorker('/heartbeat'), 30000);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    window.addEventListener('pagehide', function() {
        sendOfflineSignal();
        if (heartbeatInterval) clearInterval(heartbeatInterval);
        if (uptimeInterval) clearInterval(uptimeInterval);
        if (statsInterval) clearInterval(statsInterval);
    });

    window.addEventListener('beforeunload', function() {
        sendOfflineSignal();
        if (heartbeatInterval) clearInterval(heartbeatInterval);
        if (uptimeInterval) clearInterval(uptimeInterval);
        if (statsInterval) clearInterval(statsInterval);
    });

    refreshStats();
    statsInterval = setInterval(refreshStats, 60000);
    fetchUptimeStart();
});