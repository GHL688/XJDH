/* weather.js - 完整版（修复弹窗关闭后异步渲染报错及销毁后按钮失效问题） */
class WeatherModule {
    static CONFIG = {
        get API_BASE() {
            return Utils.getApiBase();
        }
    };

    constructor() {
        if (window.Starlink && window.Starlink.weather) return window.Starlink.weather;

        this.currentCity = '北京';
        this.weatherData = null;
        this.modalElement = null;
        this.isShowing = false;
        this.refreshInterval = null;
        this.autoRefreshTime = 10 * 60 * 1000;
        this.initialized = false;
        this.isLoading = false;
        this._desiredShowing = false;
        this._toggleSeq = 0;
        this._loadPromise = null;
        this.useAutoLocation = true;
        this.manualCity = null;
        this.manualProvince = null;
        this.escHandler = null;
        
        this.showModalBound = this.showModal.bind(this);
        this.gpsAttempted = false;

        if (window.Starlink) window.Starlink.weather = this;
        window.weatherModule = this;
    }

    _escapeHtml(text) {
        if (typeof Utils !== 'undefined' && Utils.escapeHtml) {
            return Utils.escapeHtml(text);
        }
        if (!text) return '';
        return String(text).replace(/[&<>"']/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            if (m === '"') return '&quot;';
            return '&#39;';
        });
    }

    _isDay() {
        const hour = new Date().getHours();
        return hour >= 6 && hour < 18;
    }

    _getMeteoconIconName(condition, isDay = true) {
        const weatherMap = [
            { match: '冰雹', icon: 'hail' },
            { match: '阴天细雨', icon: 'overcast-day-drizzle' },
            { match: '阴雨', icon: 'overcast-rain' },
            { match: '雷阵雨', icon: 'thunderstorms-extreme-rain' },
            { match: '暴雨', icon: 'extreme-rain' },
            { match: '大雨', icon: 'overcast-rain' },
            { match: '中雨', icon: 'overcast-drizzle' },
            { match: '小雨', icon: 'rain' },
            { match: '阵雨', icon: 'partly-cloudy-day-rain' },
            { match: '雨', icon: 'drizzle' },
            { match: '大雪', icon: 'extreme-snow' },
            { match: '中雪', icon: 'overcast-snow' },
            { match: '小雪', icon: 'partly-cloudy-day-snow' },
            { match: '雪', icon: 'snow' },
            { match: '雾', icon: 'fog' },
            { match: '沙尘暴', icon: 'wind' },
            { match: '扬沙', icon: 'wind' },
            { match: '多云', icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night' },
            { match: '阴', icon: 'cloudy' },
            { match: '晴', icon: isDay ? 'clear-day' : 'clear-night' }
        ];
        for (const entry of weatherMap) {
            if (condition.includes(entry.match)) {
                return entry.icon;
            }
        }
        return isDay ? 'clear-day' : 'clear-night';
    }

    _getMeteoconIconUrl(condition, isDay = true) {
        const name = this._getMeteoconIconName(condition, isDay);
        return `https://unpkg.com/@meteocons/svg/fill/${name}.svg`;
    }

    async init() {
        if (this.initialized) return;
        this.bindGlobalEvents();
        this.startAutoRefresh();
        await this.loadSavedCity();
        if (this.useAutoLocation) {
            await this.tryGpsLocation();
        } else if (this.manualCity) {
            await this.loadWeatherDataByCity(this.manualCity);
        } else {
            await this.tryGpsLocation();
        }
        this.initialized = true;
    }

    bindGlobalEvents() {
        const weatherBtn = document.getElementById('weatherBtn');
        if (weatherBtn && !weatherBtn._weatherBound) {
            weatherBtn._weatherBound = true;
            weatherBtn.addEventListener('click', this.showModalBound);
        }
    }

    loadSavedCity() {
        try {
            const useAuto = localStorage.getItem('weather_use_auto_location') === 'true';
            const manual = localStorage.getItem('weather_manual_city');
            const manualProv = localStorage.getItem('weather_manual_province');
            if (!useAuto && manual) {
                this.currentCity = manual;
                this.manualCity = manual;
                this.manualProvince = manualProv || null;
                this.useAutoLocation = false;
                return;
            }
            this.useAutoLocation = true;
            const savedAutoCity = localStorage.getItem('weather_city');
            if (savedAutoCity) {
                this.currentCity = savedAutoCity;
            } else {
                this.currentCity = '北京';
            }
        } catch (e) {
            if (window.errorHandler) window.errorHandler.report(e, 'weather.loadSavedCity');
        }
    }

    saveCity(city, isManual = false, province = null) {
        try {
            if (isManual) {
                localStorage.setItem('weather_manual_city', city);
                if (province) localStorage.setItem('weather_manual_province', province);
                else localStorage.removeItem('weather_manual_province');
                this.manualCity = city;
                this.manualProvince = province;
                this.useAutoLocation = false;
                localStorage.removeItem('weather_city');
                localStorage.setItem('weather_use_auto_location', 'false');
            } else {
                localStorage.setItem('weather_city', city);
                localStorage.setItem('weather_use_auto_location', 'true');
                this.useAutoLocation = true;
                localStorage.removeItem('weather_manual_city');
                localStorage.removeItem('weather_manual_province');
            }
            this.currentCity = city;
        } catch (error) {
            if (window.errorHandler) window.errorHandler.report(error, 'weather.saveCity');
        }
    }

    async tryGpsLocation() {
        if (this.gpsAttempted) return;
        this.gpsAttempted = true;
        try {
            const position = await this.getCurrentPosition();
            const { latitude, longitude } = position.coords;
            await this.loadWeatherDataByLonLat(longitude, latitude);
        } catch (error) {
            if (window.errorHandler) window.errorHandler.report(error, 'weather.tryGpsLocation');
            this.gpsAttempted = false;
            this.useAutoLocation = false;
            const toast = window.Starlink?.toast || window.toast;
            if (toast && toast.show) toast.show('无法自动定位，请手动选择城市', 'warning');
            if (!this.manualCity) setTimeout(() => this.showCityPrompt(), 500);
        }
    }

    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('浏览器不支持地理定位'));
                return;
            }
            navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
        });
    }

    async loadWeatherDataByLonLat(lon, lat) {
        try {
            const apiBase = Utils.getApiBase();
            const url = `${apiBase}/weather/proxy?lon=${lon}&lat=${lat}`;
            const response = await Utils.safeFetch(url, { timeout: 10000 });
            const data = await response.json();
            if (data.code !== 200) throw new Error(data.msg || '获取天气数据失败');
            this.weatherData = this.parseWeatherData(data);
            let cityName = this.weatherData.city;
            if (cityName) {
                this.currentCity = cityName;
                this.saveCity(cityName, false);
            }
            return true;
        } catch (error) {
            if (window.errorHandler) window.errorHandler.report(error, 'weather.loadWeatherDataByLonLat');
            this.weatherData = null;
            throw error;
        }
    }

    async loadWeatherDataByCity(city) {
        try {
            const apiBase = Utils.getApiBase();
            const url = `${apiBase}/weather/proxy?city=${encodeURIComponent(city)}`;
            const response = await Utils.safeFetch(url, { timeout: 10000 });
            const data = await response.json();
            if (data.code !== 200) throw new Error(data.msg || '获取天气数据失败');
            this.weatherData = this.parseWeatherData(data);
            this.weatherData.city = city;
            this.currentCity = city;
            this.saveCity(city, true, null);
            return true;
        } catch (error) {
            if (window.errorHandler) window.errorHandler.report(error, 'weather.loadWeatherDataByCity');
            this.weatherData = null;
            throw error;
        }
    }

    async loadWeatherData() {
        if (this.useAutoLocation) await this.tryGpsLocation();
        else if (this.manualCity) await this.loadWeatherDataByCity(this.manualCity);
        else await this.tryGpsLocation();
        return true;
    }

    parseWeatherData(data) {
        if (!data || data.code !== 200) throw new Error(data?.msg || '天气数据格式错误');
        const isDay = this._isDay();
        let cityName = '未知';
        if (data.name) cityName = data.name;
        else if (data.shi) cityName = data.shi;
        else if (data.sheng) cityName = data.sheng;
        cityName = cityName.replace(/市$/, '').replace(/县$/, '').replace(/区$/, '');

        const cleanVal = (v) => (v === undefined || v === null || String(v).includes('9999') || (typeof v === 'number' && Math.abs(v) >= 9999)) ? undefined : v;
        const todayWeather = data.weather1 || '未知';
        const todayTempDay = cleanVal(data.wd1) || '';
        const todayTempNight = cleanVal(data.wd2) || '';
        const todayWindDirRaw = cleanVal(data.winddirection1);
        const todayWindDir = todayWindDirRaw ? String(todayWindDirRaw) : '';
        const todayWindScale = cleanVal(data.windleve1) || '';
        const nowInfo = data.nowinfo || {};
        const currentTemp = cleanVal(nowInfo.temperature);
        const currentHumidity = cleanVal(nowInfo.humidity);
        const feelsLike = cleanVal(nowInfo.feelst);
        const pressure = cleanVal(nowInfo.pressure);
        const precipitation = cleanVal(nowInfo.precipitation);
        const windSpeed = cleanVal(nowInfo.windSpeed);
        const windDirRaw = cleanVal(nowInfo.windDirection);
        const windDir = windDirRaw === undefined ? (todayWindDir || '无持续风向') : windDirRaw;
        const windScale = cleanVal(nowInfo.windScale);
        const alarms = data.alarm && Array.isArray(data.alarm) ? data.alarm : [];

        const dayKeys = ['weatherday2', 'weatherday3', 'weatherday4', 'weatherday5', 'weatherday6', 'weatherday7'];
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const forecasts = [];
        const today = new Date();
        for (let i = 0; i < Math.min(dayKeys.length, 6); i++) {
            const dayData = data[dayKeys[i]];
            if (!dayData) continue;
            const forecastDate = new Date(today);
            forecastDate.setDate(today.getDate() + (i + 1));
            const dayName = i === 0 ? '明天' : weekdays[forecastDate.getDay()];
            const weather = dayData.weather1 || '未知';
            forecasts.push({
                day: dayName,
                weather: weather,
                iconUrl: this._getMeteoconIconUrl(weather, true),
                dayTemp: cleanVal(dayData.wd1) ? cleanVal(dayData.wd1) + '°C' : '--',
                nightTemp: cleanVal(dayData.wd2) ? cleanVal(dayData.wd2) + '°C' : '--'
            });
        }

        const tips = this.generateWeatherTips(todayWeather, todayTempDay);
        return {
            city: cityName,
            province: data.sheng || '',
            country: data.guo || '',
            dayTemperature: todayTempDay ? todayTempDay + '°C' : '--',
            nightTemperature: todayTempNight ? todayTempNight + '°C' : '--',
            weather: todayWeather,
            weatherIconUrl: this._getMeteoconIconUrl(todayWeather, isDay),
            currentTemp: currentTemp !== undefined ? currentTemp + '°C' : todayTempDay ? todayTempDay + '°C' : '--',
            humidity: currentHumidity !== undefined ? currentHumidity + '%' : '--',
            wind: (todayWindDir ? todayWindDir + ' ' : '') + todayWindScale,
            updateTime: data.uptime ? data.uptime : (nowInfo.uptime || '刚刚'),
            tips: tips,
            forecasts: forecasts,
            feelsLike: feelsLike !== undefined ? feelsLike + '°C' : '--',
            pressure: pressure !== undefined ? pressure + ' hPa' : '--',
            precipitation: precipitation !== undefined ? precipitation + ' mm' : '--',
            windSpeed: windSpeed !== undefined ? windSpeed + ' km/h' : '--',
            windDir: windDir || '--',
            windScale: windScale || '--',
            alarms: alarms
        };
    }

    generateWeatherTips(weather, temp) {
        const tips = [];
        if (weather.includes('雨')) tips.push('今日有雨，请携带雨具');
        if (weather.includes('雪')) tips.push('路面可能结冰，请注意交通安全');
        if (weather.includes('雾')) tips.push('能见度较低，请注意行车安全');
        if (weather.includes('晴')) tips.push('天气晴朗，适宜户外活动');
        if (weather.includes('阴') || weather.includes('多云')) tips.push('天气适宜，注意适当增减衣物');
        const tempNum = parseInt(temp);
        if (!isNaN(tempNum)) {
            if (tempNum > 30) tips.push('天气炎热，注意防暑降温');
            else if (tempNum < 5) tips.push('天气寒冷，注意保暖');
        }
        return tips.length > 0 ? tips.join('；') : '天气信息更新，请注意查看详情';
    }

    showModal() {
        this._desiredShowing = true;
        /* 幂等：weatherBtn 被多处绑定（自身 + navbar），同一次点击会调用两次。
           第二次若递增 seq 再早退，会作废第一次的双 rAF 激活，弹窗 display:flex
           却没有 active（opacity 0），表现为打不开。已在显示时只补激活、不动 seq。 */
        if (this.isShowing && this.modalElement) {
            const el = this.modalElement;
            el.style.display = 'flex';
            requestAnimationFrame(() => {
                if (this.modalElement === el && this.isShowing && this._desiredShowing) el.classList.add('active');
            });
            return;
        }
        const seq = ++this._toggleSeq;
        this.closeOtherModals();
        this.createModal();
        this.modalElement.style.display = 'flex';
        this.isShowing = true;
        /* 先渲染初始帧（scale/opacity 由 motion.css 定义）再加 active，
           否则同帧切换没有过渡、直接弹出；不写内联 transform 以免覆盖原位展开 */
        const el = this.modalElement;
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (this.modalElement === el && this.isShowing && this._desiredShowing && seq === this._toggleSeq) el.classList.add('active');
        }));
        if (window.Starlink?.app) window.Starlink.app.registerModal(this);
        else if (window.app) window.app.registerModal(this);

        if (this._loadPromise) {
            this._loadPromise.then(() => { if (this._desiredShowing && this.isShowing && this.modalElement) this.updateModalContent(); });
            return;
        }
        this.isLoading = true;
        this._loadPromise = this.loadWeatherData();
        this._loadPromise.then(() => {
            if (this.isShowing && this.modalElement) {
                this.updateModalContent();
            }
        }).catch(error => {
            if (this.isShowing && this.modalElement) {
                this.updateModalContent();
            }
            const toast = window.Starlink?.toast || window.toast;
            if (toast && toast.show) toast.show('天气数据加载失败，请稍后重试', 'error');
        }).finally(() => {
            this.isLoading = false;
            this._loadPromise = null;
        });
    }

    createModal() {
        if (this.modalElement && this.modalElement.parentNode) this.modalElement.parentNode.removeChild(this.modalElement);
        this.modalElement = document.createElement('div');
        this.modalElement.className = 'weather-modal-card';
        this.modalElement.innerHTML = `
            <div class="weather-modal-content">
                <div class="weather-header">
                    <div class="weather-title-container">
                        <div class="weather-title"><svg class="ui-svg ui-cloudsun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/><path d="M7 20h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.2 14 3.5 3.5 0 0 0 7 20z"/></svg><span>天气小贴士</span></div>
                    </div>
                    <div class="weather-header-actions">
                        <button class="weather-icon-btn change-city-btn" id="changeCityBtn" title="手动选择城市"><svg class="ui-svg ui-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></button>
                        <button class="weather-icon-btn location-btn" id="weatherLocationBtn" title="重新定位(GPS)"><svg class="ui-svg ui-cross" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>
                        <button class="weather-icon-btn weather-close-btn" id="weatherCloseBtn"><i class="fas fa-times"></i></button>
                    </div>
                </div>
                <div class="weather-body" id="weatherBody">
                    <div class="loading-state"><div class="loading-spinner"></div><p>正在加载天气数据...</p></div>
                </div>
            </div>
        `;
        document.body.appendChild(this.modalElement);
        this.bindEvents();
    }

    renderModalContent() {
        if (!this.weatherData) {
            return `
                <div class="error-state">
                    <div class="error-icon"><i class="fas fa-exclamation-triangle"></i></div>
                    <p>天气数据加载失败</p>
                    <p class="error-sub-text">请检查网络连接或稍后重试</p>
                    <div class="error-actions">
                        <button class="weather-action-btn retry-btn" id="weatherRetryBtn"><i class="fas fa-redo"></i> 重新加载</button>
                        <button class="weather-action-btn location-btn" id="weatherManualLocationBtn"><svg class="ui-svg ui-cross" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg> 重新定位</button>
                    </div>
                </div>
            `;
        }

        const { weatherData } = this;
        const esc = this._escapeHtml.bind(this);
        const manualModeHint = !this.useAutoLocation ? `<div class="manual-mode-hint" style="background:rgba(245,158,11,0.1); border-radius:6px; padding:4px 8px; margin-bottom:6px; display:flex; justify-content:space-between; align-items:center;"><span style="font-size:11px; color:#d97706;"><svg class="ui-svg ui-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg> 手动城市</span><button id="switchToAutoBtn" class="weather-action-btn" style="background:#4361ee; color:white; border:none; border-radius:4px; padding:2px 8px; font-size:10px;">📍 GPS</button></div>` : '';

        let alarmsHtml = '';
        if (weatherData.alarms && weatherData.alarms.length > 0) {
            const alarmCls = (alarm) => { const s = `${alarm.signallevel || ''}${alarm.title || ''}`; return s.includes('红') ? 'red' : s.includes('橙') ? 'orange' : s.includes('黄') ? 'yellow' : s.includes('蓝') ? 'blue' : 'yellow'; };
            alarmsHtml = `<div class="weather-alarms"><div class="alarms-title-wrapper"><div class="alarms-title"><i class="fas fa-exclamation-triangle"></i> 天气预警</div></div>${weatherData.alarms.map(alarm => `<div class="alarm-item alarm-${alarmCls(alarm)}"><span class="alarm-level">${esc(alarm.signallevel || '预警')}</span><span class="alarm-title">${esc(alarm.title || '')}</span></div>`).join('')}</div>`;
        }

        let precipitationDisplay = '--';
        const precip = weatherData.precipitation || '0';
        if (precip === '0' || precip === '0 mm' || precip === '0mm') precipitationDisplay = '无降水'; else precipitationDisplay = precip;

        return `
            ${manualModeHint}
            ${alarmsHtml}
            <div class="weather-current">
                <div class="weather-location">
                    <svg class="ui-svg ui-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg> ${esc(weatherData.city)}${weatherData.province ? `, ${esc(weatherData.province)}` : ''}
                    <span class="weather-update-time">${esc(weatherData.updateTime)}更新</span>
                </div>
                <div class="weather-card-container">
                    <div class="weather-card-left"><img src="${weatherData.weatherIconUrl}" alt="${esc(weatherData.weather)}" class="weather-icon-big" loading="lazy"></div>
                    <div class="weather-card-right">
                        <div class="weather-condition">${esc(weatherData.weather)}</div>
                        <div class="weather-temps">
                            <div class="temp-item"><span class="temp-label">当前</span><span class="temp-value current">${weatherData.currentTemp}</span></div>
                            <span class="temp-divider">/</span>
                            <div class="temp-item"><span class="temp-label icon-label">☀️</span><span class="temp-value day">${weatherData.dayTemperature}</span></div>
                            <span class="temp-divider">/</span>
                            <div class="temp-item"><span class="temp-label icon-label">🌙</span><span class="temp-value night">${weatherData.nightTemperature}</span></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="weather-extra-row">
                <div class="extra-item"><span class="extra-label">体感温度</span><span class="extra-value">${weatherData.feelsLike}</span></div>
                <div class="extra-item"><span class="extra-label">气压</span><span class="extra-value">${weatherData.pressure}</span></div>
                <div class="extra-item"><span class="extra-label">降水量</span><span class="extra-value">${precipitationDisplay}</span></div>
                <div class="extra-item"><span class="extra-label">风速</span><span class="extra-value">${weatherData.windSpeed}</span></div>
                <div class="extra-item"><span class="extra-label">风向</span><span class="extra-value">${weatherData.windDir}</span></div>
                <div class="extra-item"><span class="extra-label">风力</span><span class="extra-value">${weatherData.windScale}</span></div>
                <div class="extra-item"><span class="extra-label">湿度</span><span class="extra-value">${weatherData.humidity}</span></div>
            </div>

            <div class="weather-forecast">
                <div class="forecast-title"><i class="fas fa-calendar-alt"></i> 未来几天预报</div>
                <div class="forecast-days">
                    ${weatherData.forecasts.map(day => `
                        <div class="forecast-day">
                            <div class="forecast-day-name">${day.day}</div>
                            <div class="forecast-day-icon"><img src="${day.iconUrl}" alt="${esc(day.weather)}" class="forecast-icon-svg" loading="lazy"></div>
                            <div class="forecast-day-weather">${day.weather}</div>
                            <div class="forecast-day-temp"><span class="day">${day.dayTemp}</span><span class="sep">/</span><span class="night">${day.nightTemp}</span></div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="weather-tips-middle"><i class="fas fa-lightbulb"></i> ${esc(weatherData.tips)}</div>
        `;
    }

    bindEvents() {
        if (!this.modalElement) return;
        const closeBtn = this.modalElement.querySelector('#weatherCloseBtn');
        if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); this.hide(); });
        const changeCityBtn = this.modalElement.querySelector('#changeCityBtn');
        if (changeCityBtn) changeCityBtn.addEventListener('click', (e) => { e.stopPropagation(); this.showCityPrompt(); });
        const locationBtn = this.modalElement.querySelector('#weatherLocationBtn');
        if (locationBtn) locationBtn.addEventListener('click', async (e) => { e.stopPropagation(); await this.handleGpsRefresh(); });
        this.modalElement.addEventListener('click', (e) => { if (e.target === this.modalElement) this.hide(); });
        if (this.escHandler) document.removeEventListener('keydown', this.escHandler);
        this.escHandler = (e) => { if (e.key === 'Escape' && this.isShowing) this.hide(); };
        document.addEventListener('keydown', this.escHandler);
    }

    showCityPrompt() {
        try {
            // 立即清理正在关闭中的旧弹窗，避免 300ms 窗口期内重复打开被拦截
            const existing = document.querySelector('.city-prompt-modal');
            if (existing) {
                if (existing.dataset.closing === 'true') {
                    existing.remove();
                } else {
                    return;
                }
            }

            const esc = this._escapeHtml.bind(this);
            const modal = document.createElement('div');
            modal.className = 'city-prompt-modal';
            modal.style.display = 'flex';
            modal.style.opacity = '0';

            modal.innerHTML = `
                <div class="city-prompt-content">
                    <div class="prompt-header"><svg class="ui-svg ui-pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg><h3>选择城市</h3></div>
                    <div class="prompt-input-group"><label>请输入城市名称</label><input type="text" id="cityInput" value="${esc(this.currentCity)}" placeholder="例如：北京、上海..."><p class="prompt-hint">请输入完整的城市名</p></div>
                    <div class="hot-cities"><p>热门城市：</p><div class="hot-city-buttons">${['北京市', '上海市', '广州市', '深圳市', '杭州市', '南京市', '成都市', '武汉市'].map(city => `<button type="button" class="hot-city-btn" data-city="${esc(city)}">${esc(city)}</button>`).join('')}</div></div>
                    <div class="prompt-actions" style="justify-content: space-between;">
                        <button type="button" id="autoLocateBtn" class="weather-action-btn" style="background:#10b981; color:white;"><svg class="ui-svg ui-cross" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg> GPS定位</button>
                        <div style="display:flex; gap:8px;"><button type="button" id="cancelCityBtn" class="weather-action-btn cancel-btn">取消</button><button type="button" id="confirmCityBtn" class="weather-action-btn confirm-btn">确认</button></div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            requestAnimationFrame(() => requestAnimationFrame(() => {
                modal.classList.add('active');
                modal.style.opacity = '1';
            }));

            const cancelBtn = modal.querySelector('#cancelCityBtn');
            const confirmBtn = modal.querySelector('#confirmCityBtn');
            const autoLocateBtn = modal.querySelector('#autoLocateBtn');
            const cityInput = modal.querySelector('#cityInput');
            modal.querySelectorAll('.hot-city-btn').forEach(btn => btn.addEventListener('click', () => { cityInput.value = btn.dataset.city; }));

            // 统一关闭逻辑：标记 closing + 清理 escHandler + 延迟移除
            const hidePrompt = () => {
                modal.dataset.closing = 'true';
                modal.classList.remove('active');
                modal.style.opacity = '0';
                if (modal._escHandler) {
                    document.removeEventListener('keydown', modal._escHandler);
                    modal._escHandler = null;
                }
                setTimeout(() => modal.remove(), 300);
            };

            modal._escHandler = (e) => {
                if (e.key === 'Escape') hidePrompt();
            };
            document.addEventListener('keydown', modal._escHandler);

            autoLocateBtn.addEventListener('click', async () => {
                await this.handleGpsRefresh();
                this.hideCityPrompt(modal);
                this.updateModalContent();
            });

            confirmBtn.addEventListener('click', async () => {
                let newCity = cityInput.value.trim();
                if (!newCity) { alert('请输入城市名称'); return; }
                newCity = newCity.replace(/[市县区]$/, '');
                confirmBtn.innerHTML = '切换中...'; confirmBtn.disabled = true;
                try {
                    this.useAutoLocation = false; this.manualCity = newCity; this.currentCity = newCity;
                    await this.loadWeatherDataByCity(newCity);
                    this.updateModalContent();
                    this.hideCityPrompt(modal);
                    const toast = window.Starlink?.toast || window.toast;
                    if (toast && toast.show) toast.show(`已切换到: ${newCity}`, 'success');
                } catch (error) {
                    confirmBtn.innerHTML = '确认'; confirmBtn.disabled = false;
                    const toast = window.Starlink?.toast || window.toast;
                    if (toast && toast.show) toast.show(`切换城市失败: ${error.message}`, 'error');
                }
            });

            cancelBtn.addEventListener('click', hidePrompt);
            modal.addEventListener('click', (e) => { if (e.target === modal) hidePrompt(); });
            cityInput.focus(); cityInput.select();
        } catch (err) {}
    }

    hideCityPrompt(modal) {
        if (!modal) return;
        modal.dataset.closing = 'true';
        modal.classList.remove('active');
        modal.style.opacity = '0';
        const content = modal.querySelector('.city-prompt-content');
        if (content) content.style.opacity = '0';
        if (modal._escHandler) {
            document.removeEventListener('keydown', modal._escHandler);
            modal._escHandler = null;
        }
        setTimeout(() => modal.remove(), 300);
    }

    async handleGpsRefresh() {
        this.gpsAttempted = false;
        try {
            const toast = window.Starlink?.toast || window.toast;
            if (toast && toast.show) toast.show('正在获取您的位置...', 'info');
            const locationBtn = this.modalElement?.querySelector('#weatherLocationBtn');
            if (locationBtn) { locationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>'; locationBtn.disabled = true; }
            await this.tryGpsLocation();
            this.updateModalContent();
            if (toast && toast.show) toast.show('位置已更新', 'success');
        } catch (error) {
            const toast = window.Starlink?.toast || window.toast;
            if (toast && toast.show) toast.show('定位失败，请手动选择城市', 'error');
        } finally {
            this.gpsAttempted = false;
            const locationBtn = this.modalElement?.querySelector('#weatherLocationBtn');
            if (locationBtn) { locationBtn.innerHTML = '<svg class="ui-svg ui-cross" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>'; locationBtn.disabled = false; }
        }
    }

    startAutoRefresh() {
        if (this.refreshInterval) clearInterval(this.refreshInterval);
        this.refreshInterval = setInterval(async () => {
            try {
                await this.loadWeatherData();
                if (this.isShowing && this.modalElement) this.updateModalContent();
            } catch (error) {}
        }, this.autoRefreshTime);
    }

    updateModalContent() {
        if (!this.modalElement) return;
        const body = this.modalElement.querySelector('#weatherBody');
        if (body) {
            body.innerHTML = this.renderModalContent();
            const retryBtn = body.querySelector('#weatherRetryBtn');
            if (retryBtn) {
                retryBtn.addEventListener('click', async (e) => {
                    e.stopPropagation(); retryBtn.innerHTML = '加载中...'; retryBtn.disabled = true;
                    try { await this.loadWeatherData(); this.updateModalContent(); } catch (error) { retryBtn.innerHTML = '重试'; retryBtn.disabled = false; }
                });
            }
            const manualLocationBtn = body.querySelector('#weatherManualLocationBtn');
            if (manualLocationBtn) {
                manualLocationBtn.addEventListener('click', async (e) => {
                    e.stopPropagation(); manualLocationBtn.innerHTML = '定位中...'; manualLocationBtn.disabled = true;
                    try { await this.handleGpsRefresh(); } catch (error) { manualLocationBtn.innerHTML = '定位'; manualLocationBtn.disabled = false; }
                });
            }
            const switchToAutoBtn = body.querySelector('#switchToAutoBtn');
            if (switchToAutoBtn) switchToAutoBtn.addEventListener('click', async (e) => { e.stopPropagation(); await this.handleGpsRefresh(); });
        }
    }

    closeOtherModals() {
        if (window.Starlink?.sidebar?.isVisible) window.Starlink.sidebar.hide();
        if (window.Starlink?.search?.isOpen) window.Starlink.search.hide();
        if (window.Starlink?.navbar?.hideMusicPlayer) window.Starlink.navbar.hideMusicPlayer();
    }

    hide() {
        this._desiredShowing = false;
        if (!this.isShowing || !this.modalElement) return;
        ++this._toggleSeq;
        const el = this.modalElement;
        el.classList.remove('active');
        this.isShowing = false;
        setTimeout(() => {
            if (this.modalElement === el && !this.isShowing && !this._desiredShowing) el.style.display = 'none';
            if (this.escHandler) { document.removeEventListener('keydown', this.escHandler); this.escHandler = null; }
            if (window.Starlink?.app) window.Starlink.app.unregisterModal(this);
        }, 350);
    }

    destroy() {
        this.hide();
        if (this.refreshInterval) clearInterval(this.refreshInterval);
        if (this.modalElement && this.modalElement.parentNode) this.modalElement.remove();
        this.modalElement = null;
        const weatherBtn = document.getElementById('weatherBtn');
        if (weatherBtn) {
            weatherBtn.removeEventListener('click', this.showModalBound);
            weatherBtn._weatherBound = false;
        }
        this.initialized = false;
    }
}

if (typeof window !== 'undefined') {
    window.WeatherModule = WeatherModule;
}