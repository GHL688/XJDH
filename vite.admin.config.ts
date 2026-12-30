import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

// 后台独立构建：只产出 admin.html 与其专属 chunk，写入 dist 且不清空主站产物
const proxy = { '/api': { target: 'https://xjdh688.ccwu.cc', changeOrigin: true } }
export default defineConfig({
  plugins: [vue()],
  server: { proxy },
  preview: { proxy },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: { input: { admin: resolve(__dirname, 'admin.html') } },
  },
})
