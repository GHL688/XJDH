<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { apiBase } from '../api/client'
import { useUiStore } from '../stores/ui'

// 本地歌单：沿用旧站 data/local-music-data.js（5 首），数据源不变
interface Song { id: string; title: string; artist: string; src: string; cover: string; lrc: string }
const songs: Song[] = [
  { id: '1', title: 'All Rise', artist: 'Blue', src: 'https://tc688.ccwu.cc/file/XJDH/音乐/All_Rise.mp3', cover: 'https://tc688.ccwu.cc/file/XJDH/音乐/All_Rise.webp', lrc: 'https://tc688.ccwu.cc/file/XJDH/音乐/All_Rise.lrc' },
  { id: '2', title: '夜色', artist: '艺涛/梁剑东', src: 'https://tc688.ccwu.cc/file/XJDH/音乐/夜色.mp3', cover: 'https://tc688.ccwu.cc/file/XJDH/音乐/夜色.webp', lrc: 'https://tc688.ccwu.cc/file/XJDH/音乐/夜色.lrc' },
  { id: 'local_003', title: '少年', artist: '梦然', src: 'https://music.163.com/song/media/outer/url?id=1413863166.mp3', cover: 'https://p1.music.126.net/te0n9_1Vt9E6R3kQzGJQrg==/109951164757132387.jpg', lrc: '' },
  { id: 'local_004', title: '光年之外', artist: 'G.E.M.邓紫棋', src: 'https://music.163.com/song/media/outer/url?id=449818741.mp3', cover: 'https://p1.music.126.net/fkqFqMaEt0CzxYS-0NpCog==/18587244069235039.jpg', lrc: '' },
  { id: 'local_005', title: '稻香', artist: '周杰伦', src: 'https://music.163.com/song/media/outer/url?id=185809.mp3', cover: 'https://p1.music.126.net/ipY_jJJZVeDWVf5N5nSCQA==/109951166115108542.jpg', lrc: '' },
]

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const ui = useUiStore()

const audio = ref<HTMLAudioElement | null>(null)
const index = ref(0)
const playing = ref(false)
const loaded = ref(false)
const cur = ref(0)
const dur = ref(0)
const mode = ref(0) // 0 顺序 1 随机 2 单曲循环（旧站同款，存 musicPlayer.playMode）
const volume = ref(0.5)
const speed = ref(1)
const showVolume = ref(false)
const showSpeed = ref(false)
const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2]
const coverOk = ref(true)
const lyric = ref('暂无歌词')
let lyrics: { time: number; text: string }[] = []
let lyricIdx = -1
let consecutiveErrors = 0
let wantPlay = false

const song = computed(() => songs[index.value])
const modeNames = ['顺序播放', '随机播放', '单曲循环']
const modePaths = [
  'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z',
  'M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z',
  'M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zM13 15h-2v-4h-1V9h3v6z',
]
function fmt(s: number) { if (!isFinite(s) || s < 0) return '00:00'; const m = Math.floor(s / 60), ss = Math.floor(s % 60); return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` }
const pct = computed(() => dur.value > 0 ? Math.min(100, cur.value / dur.value * 100) : 0)

function syncPlaybackState() { try { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing.value ? 'playing' : 'paused' } catch {} }
function updateMediaSession() {
  try {
    if (!('mediaSession' in navigator)) return
    navigator.mediaSession.metadata = new MediaMetadata({ title: song.value.title, artist: song.value.artist, album: '星聚导航', artwork: song.value.cover ? [{ src: song.value.cover, sizes: '512x512' }] : [] })
    navigator.mediaSession.setActionHandler('play', () => { if (!playing.value) togglePlay() })
    navigator.mediaSession.setActionHandler('pause', () => { if (playing.value) togglePlay() })
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1))
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1))
    navigator.mediaSession.setActionHandler('seekto', (d: any) => { const a = audio.value; if (a && d.seekTime != null) { a.currentTime = d.seekTime; cur.value = d.seekTime } })
  } catch {}
}
function load(i: number, autoplay: boolean) {
  index.value = (i + songs.length) % songs.length
  loaded.value = true
  cur.value = 0; dur.value = 0; coverOk.value = true
  wantPlay = autoplay
  updateMediaSession()
  const a = audio.value; if (!a) return
  a.src = song.value.src
  a.playbackRate = speed.value
  a.volume = volume.value
  loadLyrics()
  if (autoplay) a.play().catch(() => { playing.value = false })
}
async function loadLyrics() {
  lyrics = []; lyricIdx = -1
  const s = song.value
  if (!s.lrc) { lyric.value = '暂无歌词'; return }
  lyric.value = '加载歌词中...'
  try {
    const r = await fetch(`${apiBase()}/music-proxy?url=${encodeURIComponent(s.lrc)}`)
    if (!r.ok) throw new Error(String(r.status))
    const text = await r.text()
    if (song.value !== s) return
    const out: { time: number; text: string }[] = []
    for (const line of text.split(/\r?\n/)) {
      const tags = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)]
      const txt = line.replace(/\[[^\]]*\]/g, '').trim()
      for (const t of tags) out.push({ time: +t[1] * 60 + +t[2], text: txt })
    }
    lyrics = out.sort((a, b) => a.time - b.time)
    lyric.value = lyrics.length ? lyrics[0].text : '暂无歌词'
  } catch { if (song.value === s) lyric.value = '歌词加载失败' }
}
function togglePlay() {
  updateMediaSession()
  const a = audio.value; if (!a) return
  if (!loaded.value) { load(index.value, true); return }
  if (a.paused) { wantPlay = true; a.play().catch(() => ui.showToast('播放失败')) }
  else { wantPlay = false; a.pause() }
}
function step(d: number) {
  if (mode.value === 1 && songs.length > 1) {
    let n = index.value
    while (n === index.value) n = Math.floor(Math.random() * songs.length)
    load(n, true)
  } else load(index.value + d, true)
}
function pick(i: number) { if (i === index.value && loaded.value) togglePlay(); else load(i, true) }
function cycleMode() {
  mode.value = (mode.value + 1) % 3
  try { localStorage.setItem('musicPlayer.playMode', JSON.stringify(mode.value)) } catch {}
  ui.showToast(`播放模式: ${modeNames[mode.value]}`)
}
function onVolume(e: Event) {
  volume.value = +(e.target as HTMLInputElement).value / 100
  if (audio.value) audio.value.volume = volume.value
  try { localStorage.setItem('musicPlayer.volume', JSON.stringify(volume.value)) } catch {}
}
function onSpeed(v: number) {
  speed.value = v
  if (audio.value) audio.value.playbackRate = v
  showSpeed.value = false
}
function seek(e: PointerEvent) {
  const a = audio.value; if (!a || !dur.value) return
  const bar = e.currentTarget as HTMLElement
  const move = (ev: PointerEvent) => {
    const r = bar.getBoundingClientRect()
    const p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width))
    a.currentTime = p * dur.value; cur.value = a.currentTime
  }
  move(e)
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
  addEventListener('pointermove', move); addEventListener('pointerup', up)
}
function onTime() {
  updateMediaSession()
  const a = audio.value; if (!a) return
  cur.value = a.currentTime
  if (!lyrics.length) return
  let idx = -1
  for (let i = 0; i < lyrics.length; i++) { if (cur.value >= lyrics[i].time) idx = i; else break }
  if (idx !== lyricIdx && idx >= 0) { lyricIdx = idx; lyric.value = lyrics[idx].text }
}
function onEnded() {
  if (mode.value === 2) { const a = audio.value; if (a) { a.currentTime = 0; a.play().catch(() => {}) } }
  else step(1)
}
function onError() {
  playing.value = false
  if (!wantPlay) return
  consecutiveErrors++
  if (consecutiveErrors >= songs.length) {
    wantPlay = false; consecutiveErrors = 0
    ui.showToast('连续多首资源失效，已停止自动播放')
    return
  }
  ui.showToast(`《${song.value.title}》资源失效，自动下一首`)
  setTimeout(() => { if (wantPlay) step(1) }, 800)
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !props.open) return
  if (showSpeed.value) showSpeed.value = false
  else if (showVolume.value) showVolume.value = false
  else emit('close')
}
function onDocClick(e: PointerEvent) {
  const t = e.target as HTMLElement
  if (showSpeed.value && !t.closest('.speed-control')) showSpeed.value = false
  if (showVolume.value && !t.closest('.volume-control')) showVolume.value = false
}
watch(() => props.open, (o) => { if (o && !loaded.value) load(index.value, false); if (!o) { showSpeed.value = false; showVolume.value = false } }, { immediate: true })
onMounted(() => {
  // 懒加载首开时 watch(immediate) 在挂载前执行、audio ref 尚为空，挂载后补上音源
  if (props.open && loaded.value && audio.value && !audio.value.src) { audio.value.src = song.value.src; audio.value.playbackRate = speed.value; audio.value.volume = volume.value; loadLyrics(); updateMediaSession() }
  try {
    const m = JSON.parse(localStorage.getItem('musicPlayer.playMode') || '0'); if ([0, 1, 2].includes(m)) mode.value = m
    const v = JSON.parse(localStorage.getItem('musicPlayer.volume') || '0.5'); if (typeof v === 'number') volume.value = Math.min(1, Math.max(0, v))
  } catch {}
  addEventListener('keydown', onKey)
  addEventListener('pointerdown', onDocClick)
})
onUnmounted(() => { removeEventListener('keydown', onKey); removeEventListener('pointerdown', onDocClick) })
</script>
<template>
  <div class="music-player" :class="{ show: open }" role="dialog" aria-label="音乐播放器" :aria-hidden="!open">
    <div class="player-top">
      <div class="cover-section">
        <div class="album-cover" :class="{ playing }">
          <img v-if="coverOk" :src="song.cover" alt="专辑封面" width="44" height="44" @error="coverOk = false">
          <div v-else class="cover-placeholder"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#f0f0f0"/><circle cx="32" cy="32" r="16" fill="#ddd"/><circle cx="32" cy="32" r="8" fill="#4a90e2"/></svg></div>
        </div>
        <div class="song-basic-info">
          <div class="song-title">{{ song.title }}</div>
          <div class="song-artist">{{ song.artist }}</div>
        </div>
      </div>
      <div class="control-panel">
        <div class="playback-controls">
          <button class="control-btn" title="上一首" aria-label="上一首" @click="step(-1)"><svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg></button>
          <button class="control-btn play-btn" :title="playing ? '暂停' : '播放'" :aria-label="playing ? '暂停' : '播放'" @click="togglePlay">
            <svg v-if="!playing" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            <svg v-else viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
          </button>
          <button class="control-btn" title="下一首" aria-label="下一首" @click="step(1)"><svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg></button>
        </div>
        <div class="play-mode-controls">
          <button class="control-btn" :title="modeNames[mode]" :aria-label="modeNames[mode]" @click="cycleMode"><svg viewBox="0 0 24 24"><path :d="modePaths[mode]"/></svg></button>
          <div class="volume-control">
            <button class="control-btn" title="音量" aria-label="音量" @click="showVolume = !showVolume; showSpeed = false"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg></button>
            <div v-if="showVolume" class="volume-slider"><input type="range" min="0" max="100" :value="Math.round(volume * 100)" aria-label="音量" @input="onVolume"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="progress-section">
      <div class="progress-container">
        <div class="progress-bar" role="slider" aria-label="播放进度" @pointerdown="seek">
          <div class="progress" :style="{ width: pct + '%' }"></div>
          <div class="progress-handle" :style="{ left: pct + '%' }"></div>
        </div>
        <div class="time-display"><span class="time-text num">{{ fmt(cur) }}</span><span class="time-text num">{{ dur ? fmt(dur) : '--:--' }}</span></div>
      </div>
      <div class="speed-control">
        <button class="speed-btn num" :class="{ active: showSpeed }" aria-label="播放倍速" aria-haspopup="menu" :aria-expanded="showSpeed" @click="showSpeed = !showSpeed; showVolume = false">{{ speed }}x<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14l5-5 5 5z"/></svg></button>
        <div v-if="showSpeed" class="speed-menu" role="menu" aria-label="倍速选择">
          <button v-for="v in speedOptions" :key="v" class="speed-item num" :class="{ active: v === speed }" role="menuitemradio" :aria-checked="v === speed" @click="onSpeed(v)"><span>{{ v }}x</span><svg v-if="v === speed" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg></button>
        </div>
      </div>
    </div>
    <div class="lyrics-section"><div class="lyrics-line">{{ lyric }}</div></div>
    <div class="playlist">
      <button v-for="(s, i) in songs" :key="s.id" class="song-item" :class="{ active: i === index }" @click="pick(i)">
        <span class="song-item-info">
          <span class="song-item-title">{{ s.title }}</span>
          <span class="song-item-artist">{{ s.artist }}</span>
        </span>
        <span v-if="i === index && playing" class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="song-item-num num">{{ i + 1 }}</span>
      </button>
    </div>
    <audio ref="audio" preload="metadata" style="display:none"
      @play="playing = true; syncPlaybackState()" @pause="playing = false; syncPlaybackState()"
      @canplay="consecutiveErrors = 0"
      @loadedmetadata="dur = audio?.duration || 0"
      @durationchange="dur = audio?.duration || 0"
      @timeupdate="onTime" @ended="onEnded" @error="onError"></audio>
  </div>
</template>
<style scoped>
.music-player{position:fixed;bottom:20px;right:20px;width:340px;max-height:calc(100dvh - 90px);overflow-y:auto;background:var(--glass-bg);backdrop-filter:var(--glass-blur);-webkit-backdrop-filter:var(--glass-blur);border:1px solid var(--glass-border);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.15);z-index:10000;transform:scale(.85);will-change:transform;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .28s ease,visibility .28s ease,transform .32s cubic-bezier(.2,.9,.4,1.1)}
.music-player.show{transform:scale(1);opacity:1;visibility:visible;pointer-events:auto}
.player-top{display:flex;padding:12px;border-bottom:1px solid var(--border)}
.cover-section{display:flex;align-items:center;flex:1;min-width:0}
.album-cover{position:relative;width:44px;height:44px;border-radius:50%;overflow:hidden;margin-right:10px;box-shadow:0 4px 10px rgba(0,0,0,.1);flex:none}
.album-cover img{width:100%;height:100%;object-fit:cover;display:block}
.cover-placeholder{width:100%;height:100%}
.cover-placeholder svg{width:100%;height:100%;display:block}
.album-cover.playing img{animation:rotate 20s linear infinite}
@keyframes rotate{from{transform:rotate(0)}to{transform:rotate(360deg)}}
.song-basic-info{flex:1;min-width:0}
.song-title{font-size:12px;font-weight:600;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:18px}
.song-artist{font-size:11px;color:var(--text-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:14px}
.control-panel{display:flex;flex-direction:column;gap:6px;justify-content:center;flex:none}
.playback-controls,.play-mode-controls{display:flex;align-items:center;justify-content:center;gap:4px}
.control-btn{background:none;border:none;padding:6px;border-radius:50%;cursor:pointer;transition:all .3s ease;color:var(--text-2);display:flex;align-items:center;justify-content:center;width:30px;height:30px;box-sizing:border-box}
.control-btn:hover{background:rgba(67,97,238,.1);color:var(--primary)}
.control-btn svg{width:14px;height:14px;fill:currentColor}
.play-btn{background:var(--primary);color:#fff;padding:8px;width:34px;height:34px}
.play-btn:hover{background:#5578f2;color:#fff}
.play-btn svg{width:16px;height:16px}
.volume-control{position:relative;display:flex;align-items:center;justify-content:center}
.volume-slider{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);background:var(--glass-bg);backdrop-filter:var(--glass-blur);-webkit-backdrop-filter:var(--glass-blur);border:1px solid var(--glass-border);border-radius:8px;padding:8px 12px;box-shadow:0 4px 12px rgba(0,0,0,.15);z-index:1000;width:100px;display:flex;align-items:center;justify-content:center}
.volume-slider input{width:100%;accent-color:var(--primary);cursor:pointer}
.progress-section{padding:10px 12px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px}
.progress-container{display:flex;flex-direction:column;gap:6px;flex:1;min-width:0}
.progress-bar{position:relative;height:4px;background:var(--border);border-radius:2px;cursor:pointer;width:100%;touch-action:none}
.progress{position:absolute;height:100%;background:var(--primary);border-radius:2px;width:0;z-index:2}
.progress-handle{position:absolute;top:50%;transform:translate(-50%,-50%);width:10px;height:10px;background:#fff;border:2px solid var(--primary);border-radius:50%;opacity:0;z-index:3}
.progress-bar:hover .progress-handle{opacity:1}
.time-display{display:flex;justify-content:space-between;font-size:10px;color:var(--text-2);font-weight:500}
.time-text{background:var(--bg-2);padding:2px 6px;border-radius:4px}
.speed-control{position:relative;flex:none}
.speed-btn{display:flex;align-items:center;justify-content:center;gap:1px;width:58px;height:24px;padding:2px 4px;background:var(--bg-2);border:1px solid var(--border);border-radius:4px;font-size:11px;color:var(--text-1);cursor:pointer;outline:none;box-sizing:border-box;transition:all .2s}
.speed-btn:hover,.speed-btn.active{border-color:var(--primary);color:var(--primary)}
.speed-btn svg{width:13px;height:13px;fill:currentColor;flex:none}
.speed-menu{position:absolute;bottom:calc(100% + 6px);right:0;width:84px;padding:4px;background:var(--glass-bg);backdrop-filter:var(--glass-blur);-webkit-backdrop-filter:var(--glass-blur);border:1px solid var(--glass-border);transform-origin:bottom right;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.16);z-index:1000;box-sizing:border-box;animation:speed-pop .16s ease}
@keyframes speed-pop{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.speed-item{display:flex;align-items:center;justify-content:space-between;width:100%;height:28px;padding:0 8px;background:none;border:none;border-radius:6px;font-size:12px;color:var(--text-1);cursor:pointer;box-sizing:border-box}
.speed-item:hover{background:var(--bg-2)}
.speed-item.active{background:rgba(67,97,238,.1);color:var(--primary);font-weight:600}
.speed-item svg{width:14px;height:14px;fill:currentColor;flex:none}
.lyrics-section{padding:10px 12px;border-bottom:1px solid var(--border);height:48px;display:flex;align-items:center;overflow:hidden;box-sizing:border-box}
.lyrics-line{width:100%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:13px;line-height:1.4;color:var(--text-1);font-weight:500}
.playlist{display:flex;flex-direction:column}
.song-item{display:flex;align-items:center;gap:8px;width:100%;padding:8px 12px;background:none;border:none;border-bottom:1px solid var(--border);cursor:pointer;text-align:left;min-height:34px;box-sizing:border-box;transition:background .2s}
.song-item:last-child{border-bottom:none}
.song-item:hover{background:var(--bg-2)}
.song-item.active{background:rgba(67,97,238,.08)}
.song-item.active .song-item-title{color:var(--primary)}
.song-item-info{flex:1;min-width:0;display:flex;flex-direction:column}
.song-item-title{font-weight:500;font-size:12px;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.song-item-artist{color:var(--text-2);font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.song-item-num{flex:none;font-size:10px;color:var(--text-2)}
.eq{flex:none;display:flex;align-items:flex-end;gap:2px;height:12px}
.eq i{width:3px;background:var(--primary);border-radius:1px;animation:eq .8s ease-in-out infinite alternate}
.eq i:nth-child(1){height:60%}.eq i:nth-child(2){height:100%;animation-delay:.2s}.eq i:nth-child(3){height:45%;animation-delay:.4s}
@keyframes eq{from{transform:scaleY(.4)}to{transform:scaleY(1)}}
@media(max-width:768px){.music-player{left:12px;right:12px;width:auto;bottom:10px;max-height:80dvh}.player-top{padding:10px}}
@media(max-width:480px){.music-player{bottom:6px}.song-item{padding:6px 10px}.lyrics-section{height:40px}.lyrics-line{font-size:12px}}
</style>
