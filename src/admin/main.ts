import { createApp } from 'vue'
import AdminApp from './AdminApp.vue'
import '@fontsource/maple-mono/400.css'
import '../styles/tokens.css'

// 后台独立入口：不进主站包，单独构建产出 dist/admin.html
createApp(AdminApp).mount('#app')
