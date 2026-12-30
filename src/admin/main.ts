import { createApp } from 'vue'
import AdminApp from './AdminApp.vue'

// 后台独立入口（旧版布局）：不进主站包，单独构建产出 dist/admin.html
createApp(AdminApp).mount('#app')
