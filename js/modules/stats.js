/* stats.js - 修复定时器叠加与前台心跳死锁问题 */

const WORKER_URL = (typeof Utils !== 'undefined' && Utils.getApiBase) ? Utils.getApiBase() : (window.APP_CONFIG?.API_BASE || 'https://api.xjdh688.ccwu.cc');

const SESSION_KEY = 'visitor_session_id';
let pageEnterTime = Date.now();

let uptimeInterval = null;
let statsInterval = null;
let heartbeatInterval = null;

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
    // 同时兼容桌面端 #uptime 和移动端 #m-uptime
    const uptimeEls = document.querySelectorAll('#uptime, #m-uptime');
    uptimeEls.forEach(el => {
        if (el) el.textContent = formatted;
    });
}

async function fetchUptimeStart() {
    try {
        const res = await fetch(`${WORKER_URL}/uptime`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        
        if (uptimeInterval) clearInterval(uptimeInterval);
        updateUptimeDisplay(data.startTime);
        uptimeInterval = setInterval(() => updateUptimeDisplay(data.startTime), 1000);
        
    } catch (e) {
        const uptimeEls = document.querySelectorAll('#uptime, #m-uptime');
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

function sendOfflineSignal() {
    const visitorId = getVisitorSession();
    const duration = Math.floor((Date.now() - pageEnterTime) / 1000);
    const data = { visitorId, duration };
    if (navigator.sendBeacon) {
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
        
        // 同时兼容桌面端与移动端 ID
        document.querySelectorAll('#onlineCount, #m-onlineCount').forEach(el => { if (el) el.textContent = data.online; });
        document.querySelectorAll('#todayCount, #m-todayCount').forEach(el => { if (el) el.textContent = data.today_uv; });
        document.querySelectorAll('#totalCount, #m-totalCount').forEach(el => { if (el) el.textContent = data.total_pv; });
        
        if (data.total_sites !== undefined) {
            document.querySelectorAll('#siteCount').forEach(el => { if (el) el.textContent = data.total_sites + '+'; });
        }
    } catch (e) {}
}

function startHeartbeat() {
    if (heartbeatInterval) return;
    postToWorker('/heartbeat');
    heartbeatInterval = setInterval(() => postToWorker('/heartbeat'), 30000);
}

function stopHeartbeat() {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null; // 修复：必须置为 null
    }
}

function startStatsPolling() {
    if (statsInterval) return;
    refreshStats();
    statsInterval = setInterval(refreshStats, 60000);
}

function stopStatsPolling() {
    if (statsInterval) {
        clearInterval(statsInterval);
        statsInterval = null; // 修复：必须置为 null
    }
}

function handleVisibilityChange() {
    if (document.hidden) {
        sendOfflineSignal();
        stopHeartbeat();
        stopStatsPolling();
    } else {
        pageEnterTime = Date.now();
        startHeartbeat();
        startStatsPolling();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    pageEnterTime = Date.now();
    postToWorker('/visit');
    startHeartbeat();
    startStatsPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    window.addEventListener('pagehide', function() {
        sendOfflineSignal();
        stopHeartbeat();
        if (uptimeInterval) clearInterval(uptimeInterval);
        stopStatsPolling();
    });

    window.addEventListener('beforeunload', function() {
        sendOfflineSignal();
        stopHeartbeat();
        if (uptimeInterval) clearInterval(uptimeInterval);
        stopStatsPolling();
    });

    fetchUptimeStart();
});