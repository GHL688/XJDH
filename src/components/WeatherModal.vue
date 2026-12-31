<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { apiBase } from '../api/client'
import { useUiStore } from '../stores/ui'
// 天气小贴士：旧站 weather.js + weather.css 复刻。键名 weather_use_auto_location /
// weather_manual_city / weather_manual_province / weather_city 与旧站一致；
// 请求序号守卫、GPS 失败提示+手动选城市、10 分钟自动刷新
const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const ui = useUiStore()
const data = ref<any>(null)
const loading = ref(true)
const useAuto = ref(true)
const manualCity = ref<string | null>(null)
const currentCity = ref('北京')
const cityPrompt = ref(false)
const cityInput = ref('')
const switching = ref(false)
const locating = ref(false)
let seq = 0
let refreshTimer: any

function saveCity(city: string, isManual: boolean) {
  try {
    if (isManual) {
      localStorage.setItem('weather_manual_city', city)
      localStorage.removeItem('weather_manual_province')
      localStorage.removeItem('weather_city')
      localStorage.setItem('weather_use_auto_location', 'false')
    } else {
      localStorage.setItem('weather_city', city)
      localStorage.setItem('weather_use_auto_location', 'true')
      localStorage.removeItem('weather_manual_city')
      localStorage.removeItem('weather_manual_province')
    }
  } catch {}
}
function loadSaved() {
  try {
    useAuto.value = localStorage.getItem('weather_use_auto_location') === 'true'
    manualCity.value = localStorage.getItem('weather_manual_city')
    const saved = localStorage.getItem('weather_city')
    if (manualCity.value) { currentCity.value = manualCity.value; useAuto.value = false }
    else if (saved) currentCity.value = saved
    if (!manualCity.value && !saved) useAuto.value = true
  } catch {}
}
const isDay = () => { const h = new Date().getHours(); return h >= 6 && h < 18 }
function iconUrl(cond: string, day = true) {
  const map: [string, string][] = [['冰雹','hail'],['阴天细雨','overcast-day-drizzle'],['阴雨','overcast-rain'],['雷阵雨','thunderstorms-extreme-rain'],['暴雨','extreme-rain'],['大雨','overcast-rain'],['中雨','overcast-drizzle'],['小雨','rain'],['阵雨','partly-cloudy-day-rain'],['雨','drizzle'],['大雪','extreme-snow'],['中雪','overcast-snow'],['小雪','partly-cloudy-day-snow'],['雪','snow'],['雾','fog'],['沙尘暴','wind'],['扬沙','wind'],['多云', day ? 'partly-cloudy-day' : 'partly-cloudy-night'],['阴','cloudy'],['晴', day ? 'clear-day' : 'clear-night']]
  for (const [m, icon] of map) if (cond.includes(m)) return `https://unpkg.com/@meteocons/svg/fill/${icon}.svg`
  return `https://unpkg.com/@meteocons/svg/fill/${day ? 'clear-day' : 'clear-night'}.svg`
}
function tips(weather: string, temp: any) {
  const t: string[] = []
  if (weather.includes('雨')) t.push('今日有雨，请携带雨具')
  if (weather.includes('雪')) t.push('路面可能结冰，请注意交通安全')
  if (weather.includes('雾')) t.push('能见度较低，请注意行车安全')
  if (weather.includes('晴')) t.push('天气晴朗，适宜户外活动')
  if (weather.includes('阴') || weather.includes('多云')) t.push('天气适宜，注意适当增减衣物')
  const n = parseInt(temp)
  if (!isNaN(n)) { if (n > 30) t.push('天气炎热，注意防暑降温'); else if (n < 5) t.push('天气寒冷，注意保暖') }
  return t.length ? t.join('；') : '天气信息更新，请注意查看详情'
}
function parse(d: any) {
  if (!d || d.code !== 200) throw new Error(d?.msg || '天气数据格式错误')
  const clean = (v: any) => (v === undefined || v === null || String(v).includes('9999') || (typeof v === 'number' && Math.abs(v) >= 9999)) ? undefined : v
  let city = (d.name || d.shi || d.sheng || '未知').replace(/市$/, '').replace(/县$/, '').replace(/区$/, '')
  const now = d.nowinfo || {}
  const weekdays = ['周日','周一','周二','周三','周四','周五','周六']
  const forecasts: any[] = []
  for (let i = 0; i < 6; i++) {
    const dd = d[`weatherday${i + 2}`]; if (!dd) continue
    const date = new Date(); date.setDate(date.getDate() + i + 1)
    forecasts.push({ day: i === 0 ? '明天' : weekdays[date.getDay()], weather: dd.weather1 || '未知', iconUrl: iconUrl(dd.weather1 || '', true), dayTemp: clean(dd.wd1) !== undefined ? clean(dd.wd1) + '°C' : '--', nightTemp: clean(dd.wd2) !== undefined ? clean(dd.wd2) + '°C' : '--' })
  }
  const precip = clean(now.precipitation)
  return {
    city, province: d.sheng || '', weather: d.weather1 || '未知', iconUrl: iconUrl(d.weather1 || '', isDay()),
    currentTemp: clean(now.temperature) !== undefined ? clean(now.temperature) + '°C' : clean(d.wd1) !== undefined ? clean(d.wd1) + '°C' : '--',
    dayTemp: clean(d.wd1) !== undefined ? clean(d.wd1) + '°C' : '--', nightTemp: clean(d.wd2) !== undefined ? clean(d.wd2) + '°C' : '--',
    updateTime: d.uptime || now.uptime || '刚刚',
    feelsLike: clean(now.feelst) !== undefined ? clean(now.feelst) + '°C' : '--',
    pressure: clean(now.pressure) !== undefined ? clean(now.pressure) + ' hPa' : '--',
    precipitation: precip === undefined ? '--' : (precip === 0 || precip === '0' ? '无降水' : precip + ' mm'),
    windSpeed: clean(now.windSpeed) !== undefined ? clean(now.windSpeed) + ' km/h' : '--',
    windDir: clean(now.windDirection) ?? (clean(d.winddirection1) ? String(clean(d.winddirection1)) : '无持续风向'),
    windScale: clean(now.windScale) ?? '--',
    humidity: clean(now.humidity) !== undefined ? clean(now.humidity) + '%' : '--',
    alarms: Array.isArray(d.alarm) ? d.alarm : [], forecasts, tips: tips(d.weather1 || '', d.wd1),
  }
}
async function fetchWeather(url: string, my: number) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 10000)
  const r = await fetch(url, { signal: ctrl.signal }); clearTimeout(t)
  const d = await r.json()
  if (my !== seq) return false
  if (d.code !== 200) throw new Error(d.msg || '获取天气数据失败')
  data.value = parse(d)
  return true
}
async function loadByCity(city: string) {
  const my = ++seq
  const ok = await fetchWeather(`${apiBase()}/weather/proxy?city=${encodeURIComponent(city)}`, my)
  if (!ok) return false
  data.value.city = city; currentCity.value = city; manualCity.value = city; useAuto.value = false
  saveCity(city, true)
  return true
}
async function tryGps(): Promise<boolean> {
  const my = ++seq
  try {
    const pos = await new Promise<any>((res, rej) => {
      if (!navigator.geolocation) return rej(new Error('浏览器不支持地理定位'))
      navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 })
    })
    if (my !== seq) return false
    const ok = await fetchWeather(`${apiBase()}/weather/proxy?lon=${pos.coords.longitude}&lat=${pos.coords.latitude}`, my)
    if (!ok) return false
    useAuto.value = true; manualCity.value = null
    if (data.value.city) { currentCity.value = data.value.city; saveCity(data.value.city, false) }
    return true
  } catch {
    if (my !== seq) return false
    useAuto.value = false
    if (props.open) ui.showToast('无法自动定位，请手动选择城市')
    if (!manualCity.value && props.open) setTimeout(() => { cityInput.value = currentCity.value; cityPrompt.value = true }, 500)
    return false
  }
}
async function load() {
  loading.value = true
  try {
    if (!useAuto.value && manualCity.value) await loadByCity(manualCity.value)
    else await tryGps()
  } catch { data.value = null; if (props.open) ui.showToast('天气数据加载失败，请稍后重试') }
  finally { loading.value = false }
}
async function gpsRefresh() {
  if (locating.value) return
  locating.value = true; ui.showToast('正在获取您的位置...')
  const ok = await tryGps()
  locating.value = false
  if (ok) { cityPrompt.value = false; ui.showToast('位置已更新') }
}
async function confirmCity() {
  let city = cityInput.value.trim()
  if (!city) { ui.showToast('请输入城市名称'); return }
  city = city.replace(/[市县区]$/, '')
  switching.value = true
  try {
    const ok = await loadByCity(city)
    if (!ok) return
    cityPrompt.value = false; ui.showToast(`已切换到: ${city}`)
  } catch (e: any) { ui.showToast(`切换城市失败: ${e?.message || e}`) }
  finally { switching.value = false }
}
const alarmCls = (a: any) => { const s = `${a.signallevel || ''}${a.title || ''}`; return s.includes('红') ? 'red' : s.includes('橙') ? 'orange' : s.includes('黄') ? 'yellow' : s.includes('蓝') ? 'blue' : 'yellow' }
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (cityPrompt.value) cityPrompt.value = false
  else if (props.open) emit('close')
}
watch(() => props.open, v => { if (v) { loadSaved(); if (!data.value) load() } }, { immediate: true })
onMounted(() => {
  loadSaved()
  document.addEventListener('keydown', onKey)
  refreshTimer = setInterval(() => { if (props.open) load().catch(() => {}) }, 10 * 60 * 1000)
})
onUnmounted(() => { document.removeEventListener('keydown', onKey); clearInterval(refreshTimer) })
</script>
<template>
<Teleport to="body">
  <Transition name="weather">
    <div v-if="open" class="weather-modal-card" @click.self="emit('close')">
      <div class="weather-modal-content" role="dialog" aria-modal="true" aria-label="天气小贴士">
        <div class="weather-header">
          <div class="weather-title"><svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/><path d="M7 20h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.2 14 3.5 3.5 0 0 0 7 20z"/></svg><span>天气小贴士</span></div>
          <div class="weather-header-actions">
            <button class="weather-icon-btn" title="手动选择城市" aria-label="手动选择城市" @click="cityInput = currentCity; cityPrompt = true"><svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></button>
            <button class="weather-icon-btn" title="重新定位(GPS)" aria-label="重新定位" :disabled="locating" @click="gpsRefresh"><i v-if="locating" class="fas fa-spinner fa-spin"></i><svg v-else class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>
            <button class="weather-icon-btn" aria-label="关闭" @click="emit('close')"><i class="fas fa-times"></i></button>
          </div>
        </div>
        <div class="weather-body">
          <div v-if="loading && !data" class="loading-state"><div class="loading-spinner"></div><p>正在加载天气数据...</p></div>
          <div v-else-if="!data" class="error-state">
            <div class="error-icon"><i class="fas fa-exclamation-triangle"></i></div>
            <p>天气数据加载失败</p><p class="error-sub-text">请检查网络连接或稍后重试</p>
            <div class="error-actions">
              <button class="weather-action-btn" @click="load"><i class="fas fa-redo"></i> 重新加载</button>
              <button class="weather-action-btn" @click="gpsRefresh">重新定位</button>
            </div>
          </div>
          <template v-else>
            <div v-if="!useAuto" class="manual-mode-hint"><span><svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg> 手动城市</span><button class="gps-btn" @click="gpsRefresh">📍 GPS</button></div>
            <div v-if="data.alarms.length" class="weather-alarms">
              <div class="alarms-title"><i class="fas fa-exclamation-triangle"></i> 天气预警</div>
              <div v-for="(a, i) in data.alarms" :key="i" class="alarm-item" :class="`alarm-${alarmCls(a)}`"><span class="alarm-level">{{ a.signallevel || '预警' }}</span><span class="alarm-title">{{ a.title || '' }}</span></div>
            </div>
            <div class="weather-current">
              <div class="weather-location">
                <svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>
                {{ data.city }}<template v-if="data.province">, {{ data.province }}</template>
                <span class="weather-update-time num">{{ data.updateTime }}更新</span>
              </div>
              <div class="weather-card-container">
                <div class="weather-card-left"><img :src="data.iconUrl" :alt="data.weather" loading="lazy"></div>
                <div class="weather-card-right">
                  <div class="weather-condition">{{ data.weather }}</div>
                  <div class="weather-temps num">
                    <div class="temp-item"><span class="temp-label">当前</span><span class="temp-value current">{{ data.currentTemp }}</span></div>
                    <span class="temp-divider">/</span>
                    <div class="temp-item"><span class="temp-label icon-label">☀️</span><span class="temp-value day">{{ data.dayTemp }}</span></div>
                    <span class="temp-divider">/</span>
                    <div class="temp-item"><span class="temp-label icon-label">🌙</span><span class="temp-value night">{{ data.nightTemp }}</span></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="weather-extra-row num">
              <div class="extra-item"><span class="extra-label">体感温度</span><span class="extra-value">{{ data.feelsLike }}</span></div>
              <div class="extra-item"><span class="extra-label">气压</span><span class="extra-value">{{ data.pressure }}</span></div>
              <div class="extra-item"><span class="extra-label">降水量</span><span class="extra-value">{{ data.precipitation }}</span></div>
              <div class="extra-item"><span class="extra-label">风速</span><span class="extra-value">{{ data.windSpeed }}</span></div>
              <div class="extra-item"><span class="extra-label">风向</span><span class="extra-value">{{ data.windDir }}</span></div>
              <div class="extra-item"><span class="extra-label">风力</span><span class="extra-value">{{ data.windScale }}</span></div>
              <div class="extra-item"><span class="extra-label">湿度</span><span class="extra-value">{{ data.humidity }}</span></div>
            </div>
            <div class="weather-forecast">
              <div class="forecast-title"><i class="fas fa-calendar-alt"></i> 未来几天预报</div>
              <div class="forecast-days">
                <div v-for="d in data.forecasts" :key="d.day" class="forecast-day">
                  <div class="forecast-day-name">{{ d.day }}</div>
                  <div class="forecast-day-icon"><img :src="d.iconUrl" :alt="d.weather" loading="lazy"></div>
                  <div class="forecast-day-weather">{{ d.weather }}</div>
                  <div class="forecast-day-temp num"><span class="day">{{ d.dayTemp }}</span><span class="sep">/</span><span class="night">{{ d.nightTemp }}</span></div>
                </div>
              </div>
            </div>
            <div class="weather-tips-middle"><i class="fas fa-lightbulb"></i> {{ data.tips }}</div>
          </template>
        </div>
      </div>
    </div>
  </Transition>
  <Transition name="weather">
    <div v-if="cityPrompt" class="city-prompt-modal" @click.self="cityPrompt = false">
      <div class="city-prompt-content" role="dialog" aria-modal="true" aria-label="选择城市">
        <div class="prompt-header"><svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg><h3>选择城市</h3></div>
        <div class="prompt-input-group"><label>请输入城市名称</label><input aria-label="城市名称" v-model="cityInput" type="text" placeholder="例如：北京、上海..." @keyup.enter="confirmCity"><p class="prompt-hint">请输入完整的城市名</p></div>
        <div class="hot-cities"><p>热门城市：</p><div class="hot-city-buttons">
          <button v-for="c in ['北京市','上海市','广州市','深圳市','杭州市','南京市','成都市','武汉市']" :key="c" type="button" class="hot-city-btn" @click="cityInput = c">{{ c }}</button>
        </div></div>
        <div class="prompt-actions">
          <button type="button" class="weather-action-btn gps-locate" @click="gpsRefresh">GPS定位</button>
          <div style="display:flex;gap:8px">
            <button type="button" class="weather-action-btn" @click="cityPrompt = false">取消</button>
            <button type="button" class="weather-action-btn confirm-btn" :disabled="switching" @click="confirmCity">{{ switching ? '切换中...' : '确认' }}</button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
</template>
<style scoped>
.ui-svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;vertical-align:-4px}
.weather-modal-card{position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:10002;padding:50px 12px 12px;box-sizing:border-box}
.weather-modal-content{max-width:340px;width:100%;background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.15);display:flex;flex-direction:column;overflow:hidden;max-height:calc(100vh - 60px)}
.weather-header{padding:10px 12px;background:var(--bg-2);border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center}
.weather-title{display:flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:var(--text-1)}
.weather-header-actions{display:flex;gap:4px}
.weather-icon-btn{background:none;border:none;color:var(--text-2);cursor:pointer;padding:4px;border-radius:50%;width:26px;height:26px;display:flex;align-items:center;justify-content:center;font-size:12px}
.weather-icon-btn:hover{background:var(--bg-card);color:var(--primary)}
.weather-body{overflow-y:auto;flex:1;scrollbar-width:none;min-height:0}
.weather-body::-webkit-scrollbar{display:none}
.manual-mode-hint{background:rgba(245,158,11,.1);border-radius:6px;padding:4px 8px;margin:6px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#d97706}
.manual-mode-hint .ui-svg{width:14px;height:14px}
.gps-btn{background:#4361ee;color:#fff;border:none;border-radius:4px;padding:2px 8px;font-size:10px;cursor:pointer}
.weather-alarms{margin:6px;border-radius:6px;overflow:hidden}
.alarms-title{font-size:11px;font-weight:700;color:#ef4444;padding:4px 8px}
.alarm-item{display:flex;gap:6px;align-items:center;padding:4px 8px;font-size:11px;border-radius:4px;margin-bottom:4px}
.alarm-level{font-weight:700;flex:none}
.alarm-red{background:rgba(239,68,68,.12);color:#dc2626}.alarm-orange{background:rgba(249,115,22,.12);color:#ea580c}
.alarm-yellow{background:rgba(234,179,8,.14);color:#a16207}.alarm-blue{background:rgba(59,130,246,.12);color:#2563eb}
.weather-location{font-size:11px;color:var(--text-2);text-align:center;margin:10px 0 4px;display:flex;align-items:center;justify-content:center;gap:4px}
.weather-location .ui-svg{width:14px;height:14px}
.weather-update-time{font-size:9px}
.weather-card-container{display:flex;gap:8px;padding:0 12px;margin-bottom:6px}
.weather-card-left{flex:1;display:flex;align-items:center;justify-content:center}
.weather-card-left img{width:100%;max-height:60px;object-fit:contain}
.weather-card-right{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center}
.weather-condition{font-size:16px;font-weight:600;color:var(--text-1);margin-bottom:4px}
.weather-temps{display:flex;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:500}
.temp-item{display:flex;flex-direction:column;align-items:center}
.temp-label{font-size:9px;color:var(--text-2)}
.temp-label.icon-label{font-size:12px}
.temp-value{font-size:12px;font-weight:600}
.temp-value.current{color:var(--primary)}.temp-value.day{color:#ff6b6b}.temp-value.night{color:#4dabf7}
.temp-divider{color:var(--border)}
.weather-extra-row{display:flex;flex-wrap:nowrap;justify-content:space-between;gap:2px;padding:8px 4px;border-top:1px solid var(--border);border-bottom:1px solid var(--border);background:var(--bg-2);overflow:hidden}
.extra-item{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}
.extra-label{font-size:9px;color:var(--text-2);white-space:nowrap;margin-bottom:2px}
.extra-value{font-size:10px;font-weight:600;color:var(--text-1);white-space:nowrap}
.weather-forecast{padding:10px 12px}
.forecast-title{font-size:12px;font-weight:600;color:var(--text-1);margin-bottom:8px;display:flex;align-items:center;gap:4px}
.forecast-days{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.forecast-day{text-align:center;padding:8px 2px;background:var(--bg-2);border-radius:6px;border:1px solid var(--border)}
.forecast-day-name{font-size:11px;color:var(--text-2);margin-bottom:4px}
.forecast-day-icon{display:flex;justify-content:center;margin-bottom:4px}
.forecast-day-icon img{width:28px;height:28px}
.forecast-day-weather{font-size:10px;color:var(--text-1);margin-bottom:4px}
.forecast-day-temp{display:flex;justify-content:center;gap:2px;font-size:11px;font-weight:600}
.forecast-day-temp .day{color:#ff6b6b}.forecast-day-temp .night{color:#4dabf7}.forecast-day-temp .sep{color:var(--border)}
.weather-tips-middle{text-align:center;padding:12px;font-size:12px;color:var(--primary);font-weight:500;background:rgba(67,97,238,.05);border-top:1px dashed var(--border)}
.loading-state,.error-state{padding:30px 16px;text-align:center}
.loading-spinner{width:28px;height:28px;margin:0 auto;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.loading-state p{font-size:12px;color:var(--text-2);margin-top:10px}
.error-icon{font-size:28px;color:#ef4444;margin-bottom:10px}
.error-state p{font-size:13px;color:var(--text-1);margin-bottom:6px}
.error-sub-text{font-size:11px;color:var(--text-2);margin-bottom:12px}
.error-actions{display:flex;gap:8px;justify-content:center}
.weather-action-btn{padding:6px 12px;font-size:12px;border:none;border-radius:16px;cursor:pointer;background:var(--bg-2);color:var(--text-1)}
.weather-action-btn:hover{opacity:.8}
.weather-action-btn:disabled{opacity:.6}
.confirm-btn{background:var(--primary);color:#fff}
.gps-locate{background:#10b981;color:#fff}
.city-prompt-modal{position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:10005}
.city-prompt-content{background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:10px;padding:16px;width:90%;max-width:280px;box-shadow:0 10px 30px rgba(0,0,0,.2);box-sizing:border-box}
.prompt-header{display:flex;align-items:center;gap:6px;margin-bottom:12px;color:var(--primary)}
.prompt-header h3{margin:0;font-size:14px;color:var(--text-1)}
.prompt-input-group{margin-bottom:12px}
.prompt-input-group label{display:block;margin-bottom:4px;font-size:11px;color:var(--text-2)}
.prompt-input-group input{width:100%;padding:8px;border:1px solid var(--border);border-radius:6px;font-size:12px;background:var(--bg-2);color:var(--text-1);box-sizing:border-box;outline:none}
.prompt-hint{margin:4px 0 0;font-size:10px;color:var(--text-2)}
.hot-cities{margin-bottom:12px}
.hot-cities p{margin:0 0 6px;font-size:11px;color:var(--text-2)}
.hot-city-buttons{display:flex;gap:4px;flex-wrap:wrap}
.hot-city-btn{padding:4px 8px;background:var(--bg-2);border:1px solid var(--border);border-radius:4px;font-size:11px;color:var(--text-1);cursor:pointer}
.prompt-actions{display:flex;gap:8px;justify-content:space-between}
.weather-enter-active{transition:opacity var(--modal-in) var(--modal-ease-out)}
.weather-leave-active{transition:opacity var(--modal-out) var(--modal-ease-in)}
.weather-enter-active .weather-modal-content,.weather-leave-active .weather-modal-content,.weather-enter-active .city-prompt-content{transition:transform var(--modal-in) var(--modal-ease-out),opacity var(--modal-in) var(--modal-ease-out);will-change:transform}
.weather-leave-active .city-prompt-content{transition:transform var(--modal-out) var(--modal-ease-in),opacity var(--modal-out) var(--modal-ease-in);will-change:transform}
.weather-enter-from,.weather-leave-to{opacity:0}
.weather-enter-from .weather-modal-content,.weather-leave-to .weather-modal-content,.weather-enter-from .city-prompt-content,.weather-leave-to .city-prompt-content{transform:scale(.9);opacity:0}
.gps-locate{background:#0b8a5f}
</style>
