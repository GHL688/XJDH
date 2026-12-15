/* stats.js - 修复定时器叠加与前台心跳死锁问题 */
const WORKER_URL = (typeof Utils !== 'undefined' && Utils.getApiBase) ? Utils.getApiBase() : '';

const SESSION_KEY = 'visitor_session_id';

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
    if (ms < 0) return '刚刚上线';
    const days = Math.floor(ms / (24 * 3600 * 1000));
    if (days > 0) return `${days}天`;
    const hours = Math.floor(ms / (3600 * 1000));
    if (hours > 0) return `${hours}小时`;
    const minutes = Math.floor(ms / (60 * 1000));
    if (minutes > 0) return `${minutes}分钟`;
    return '刚刚上线';
}

function updateUptimeDisplay(startTimeMs) {
    if (!startTimeMs) return;
    const uptimeMs = Date.now() - startTimeMs;
    const formatted = formatUptime(uptimeMs);
    const uptimeEls = document.querySelectorAll('#uptime, #m-uptime');
    uptimeEls.forEach(el => {
        if (el) el.textContent = formatted;
    });
}

async function fetchUptimeStart() {
    if (!WORKER_URL) return;
    try {
        const res = await Utils.safeFetch(`${WORKER_URL}/uptime`, { timeout: 5000 });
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
    if (!WORKER_URL) return;
    const visitorId = getVisitorSession();
    try {
        await Utils.safeFetch(`${WORKER_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Device-Id': visitorId
            },
            body: JSON.stringify({ visitorId, ...extraData }),
            timeout: 5000
        });
    } catch (e) {}
}

async function refreshStats() {
    if (!WORKER_URL) return;
    try {
        const res = await Utils.safeFetch(`${WORKER_URL}/stats`, { timeout: 5000 });
        const data = await res.json();
        
        document.querySelectorAll('#onlineCount, #m-onlineCount').forEach(el => { if (el) el.textContent = data.online; });
        document.querySelectorAll('#todayCount, #m-todayCount').forEach(el => { if (el) el.textContent = data.today_uv; });
        document.querySelectorAll('#totalCount, #m-totalCount').forEach(el => { if (el) el.textContent = data.total_pv; });
        
        if (data.total_sites !== undefined) {
            document.querySelectorAll('#siteCount').forEach(el => { if (el) el.textContent = data.total_sites + '+'; });
        }
    } catch (e) {}
}

function startHeartbeat() {
    if (heartbeatInterval || !WORKER_URL) return;
    postToWorker('/heartbeat');
    heartbeatInterval = setInterval(() => postToWorker('/heartbeat'), 30000);
}

function stopHeartbeat() {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null; 
    }
}

function startStatsPolling() {
    if (statsInterval || !WORKER_URL) return;
    refreshStats();
    statsInterval = setInterval(refreshStats, 60000);
}

function stopStatsPolling() {
    if (statsInterval) {
        clearInterval(statsInterval);
        statsInterval = null; 
    }
}

function handleVisibilityChange() {
    if (document.hidden) {
        // 切后台停止心跳与轮询；在线数依赖心跳 TTL 自然过期
        stopHeartbeat();
        stopStatsPolling();
    } else {
        startHeartbeat();
        startStatsPolling();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    if (!WORKER_URL) return;
    
    postToWorker('/visit');
    startHeartbeat();
    startStatsPolling();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    window.addEventListener('pagehide', function() {
        stopHeartbeat();
        if (uptimeInterval) clearInterval(uptimeInterval);
        stopStatsPolling();
    });

    fetchUptimeStart();
});