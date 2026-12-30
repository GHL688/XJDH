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
        runtimeCaching: [{ urlPattern: /\/api\//, handler: 'NetworkOnly' }],
        navigateFallback: null as any,
        // HTML 不预缓存、不做导航回退：频繁部署时旧 SW 预缓存的 index 会指向已删 chunk 导致白屏
        globPatterns: ['**/*.{js,css,png,svg,woff2}'],
        globIgnores: ['**/pages/chl/fireworks/sounds.js'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      devOptions: { enabled: false },
    }),
  ],
  server: { proxy },
  preview: { proxy },
})
