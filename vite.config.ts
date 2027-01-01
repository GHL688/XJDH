import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
// 本地预览代理生产只读 API（生产同域 /api 不受影响）
const proxy = { '/api': { target: 'https://xjdh688.ccwu.cc', changeOrigin: true } }
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      filename: 'sw.js',
      injectRegister: 'auto',
      manifest: false,
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          { urlPattern: /\/api\//, handler: 'NetworkOnly' },
          // 离线兜底：导航请求网络优先，断网时回退预缓存的 offline.html（不劫持在线导航）
          { urlPattern: ({ request }: any) => request.mode === 'navigate', handler: 'NetworkFirst', options: { cacheName: 'pages', networkTimeoutSeconds: 4, precacheFallback: { fallbackURL: '/offline.html' } } },
        ],
        navigateFallback: null as any,
        // HTML 不预缓存、不做导航回退：频繁部署时旧 SW 预缓存的 index 会指向已删 chunk 导致白屏
        globPatterns: ['**/*.{js,css,png,svg,woff2}', 'offline.html', 'nav-snapshot.json'],
        globIgnores: ['**/pages/chl/fireworks/sounds.js'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      devOptions: { enabled: false },
    }),
  ],
  server: { proxy },
  preview: { proxy },
})
