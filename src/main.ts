import { ViteSSG } from 'vite-ssg'
import { createPinia } from 'pinia'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import '@fontsource/maple-mono/400.css'
import './styles/tokens.css'
import './styles/fa-subset.css'
import { initFocusTrap } from './focus-trap'
// 工具页路由保持旧站中文 URL 原样（/pages/tools/中文名，无扩展名）
const toolRoutes = [
  { path: '/pages/tools/一言合集', alias: '/pages/tools/%E4%B8%80%E8%A8%80%E5%90%88%E9%9B%86', component: () => import('./tools/一言合集.vue') },
  { path: '/pages/tools/二维码工具', alias: '/pages/tools/%E4%BA%8C%E7%BB%B4%E7%A0%81%E5%B7%A5%E5%85%B7', component: () => import('./tools/二维码工具.vue') },
  { path: '/pages/tools/今日油价', alias: '/pages/tools/%E4%BB%8A%E6%97%A5%E6%B2%B9%E4%BB%B7', component: () => import('./tools/今日油价.vue') },
  { path: '/pages/tools/今日黄金', alias: '/pages/tools/%E4%BB%8A%E6%97%A5%E9%BB%84%E9%87%91', component: () => import('./tools/今日黄金.vue') },
  { path: '/pages/tools/助眠声控', alias: '/pages/tools/%E5%8A%A9%E7%9C%A0%E5%A3%B0%E6%8E%A7', component: () => import('./tools/助眠声控.vue') },
  { path: '/pages/tools/化学成分', alias: '/pages/tools/%E5%8C%96%E5%AD%A6%E6%88%90%E5%88%86', component: () => import('./tools/化学成分.vue') },
  { path: '/pages/tools/单词详解', alias: '/pages/tools/%E5%8D%95%E8%AF%8D%E8%AF%A6%E8%A7%A3', component: () => import('./tools/单词详解.vue') },
  { path: '/pages/tools/历史人物', alias: '/pages/tools/%E5%8E%86%E5%8F%B2%E4%BA%BA%E7%89%A9', component: () => import('./tools/历史人物.vue') },
  { path: '/pages/tools/吉日良辰', alias: '/pages/tools/%E5%90%89%E6%97%A5%E8%89%AF%E8%BE%B0', component: () => import('./tools/吉日良辰.vue') },
  { path: '/pages/tools/命理运势', alias: '/pages/tools/%E5%91%BD%E7%90%86%E8%BF%90%E5%8A%BF', component: () => import('./tools/命理运势.vue') },
  { path: '/pages/tools/图床大全', alias: '/pages/tools/%E5%9B%BE%E5%BA%8A%E5%A4%A7%E5%85%A8', component: () => import('./tools/图床大全.vue') },
  { path: '/pages/tools/图片处理', alias: '/pages/tools/%E5%9B%BE%E7%89%87%E5%A4%84%E7%90%86', component: () => import('./tools/图片处理.vue') },
  { path: '/pages/tools/图片工具', alias: '/pages/tools/%E5%9B%BE%E7%89%87%E5%B7%A5%E5%85%B7', component: () => import('./tools/图片工具.vue') },
  { path: '/pages/tools/壁纸引擎', alias: '/pages/tools/%E5%A3%81%E7%BA%B8%E5%BC%95%E6%93%8E', component: () => import('./tools/壁纸引擎.vue') },
  { path: '/pages/tools/开发工具', alias: '/pages/tools/%E5%BC%80%E5%8F%91%E5%B7%A5%E5%85%B7', component: () => import('./tools/开发工具.vue') },
  { path: '/pages/tools/彩票开奖', alias: '/pages/tools/%E5%BD%A9%E7%A5%A8%E5%BC%80%E5%A5%96', component: () => import('./tools/彩票开奖.vue') },
  { path: '/pages/tools/性能排行', alias: '/pages/tools/%E6%80%A7%E8%83%BD%E6%8E%92%E8%A1%8C', component: () => import('./tools/性能排行.vue') },
  { path: '/pages/tools/找表情包', alias: '/pages/tools/%E6%89%BE%E8%A1%A8%E6%83%85%E5%8C%85', component: () => import('./tools/找表情包.vue') },
  { path: '/pages/tools/文字工具', alias: '/pages/tools/%E6%96%87%E5%AD%97%E5%B7%A5%E5%85%B7', component: () => import('./tools/文字工具.vue') },
  { path: '/pages/tools/文本工具', alias: '/pages/tools/%E6%96%87%E6%9C%AC%E5%B7%A5%E5%85%B7', component: () => import('./tools/文本工具.vue') },
  { path: '/pages/tools/本草药材', alias: '/pages/tools/%E6%9C%AC%E8%8D%89%E8%8D%AF%E6%9D%90', component: () => import('./tools/本草药材.vue') },
  { path: '/pages/tools/查询工具', alias: '/pages/tools/%E6%9F%A5%E8%AF%A2%E5%B7%A5%E5%85%B7', component: () => import('./tools/查询工具.vue') },
  { path: '/pages/tools/民间传统', alias: '/pages/tools/%E6%B0%91%E9%97%B4%E4%BC%A0%E7%BB%9F', component: () => import('./tools/民间传统.vue') },
  { path: '/pages/tools/游戏攻略', alias: '/pages/tools/%E6%B8%B8%E6%88%8F%E6%94%BB%E7%95%A5', component: () => import('./tools/游戏攻略.vue') },
  { path: '/pages/tools/生活技巧', alias: '/pages/tools/%E7%94%9F%E6%B4%BB%E6%8A%80%E5%B7%A7', component: () => import('./tools/生活技巧.vue') },
  { path: '/pages/tools/生活记录', alias: '/pages/tools/%E7%94%9F%E6%B4%BB%E8%AE%B0%E5%BD%95', component: () => import('./tools/生活记录.vue') },
  { path: '/pages/tools/短视频去水印', alias: '/pages/tools/%E7%9F%AD%E8%A7%86%E9%A2%91%E5%8E%BB%E6%B0%B4%E5%8D%B0', component: () => import('./tools/短视频去水印.vue') },
  { path: '/pages/tools/网站解析', alias: '/pages/tools/%E7%BD%91%E7%AB%99%E8%A7%A3%E6%9E%90', component: () => import('./tools/网站解析.vue') },
  { path: '/pages/tools/聚合热搜', alias: '/pages/tools/%E8%81%9A%E5%90%88%E7%83%AD%E6%90%9C', component: () => import('./tools/聚合热搜.vue') },
  { path: '/pages/tools/表情包制作', alias: '/pages/tools/%E8%A1%A8%E6%83%85%E5%8C%85%E5%88%B6%E4%BD%9C', component: () => import('./tools/表情包制作.vue') },
  { path: '/pages/tools/计算工具', alias: '/pages/tools/%E8%AE%A1%E7%AE%97%E5%B7%A5%E5%85%B7', component: () => import('./tools/计算工具.vue') },
  { path: '/pages/tools/证件照排版', alias: '/pages/tools/%E8%AF%81%E4%BB%B6%E7%85%A7%E6%8E%92%E7%89%88', component: () => import('./tools/证件照排版.vue') },
  { path: '/pages/tools/趣味挑战', alias: '/pages/tools/%E8%B6%A3%E5%91%B3%E6%8C%91%E6%88%98', component: () => import('./tools/趣味挑战.vue') },
  { path: '/pages/tools/转换格式', alias: '/pages/tools/%E8%BD%AC%E6%8D%A2%E6%A0%BC%E5%BC%8F', component: () => import('./tools/转换格式.vue') },
  { path: '/pages/tools/铃声搜索', alias: '/pages/tools/%E9%93%83%E5%A3%B0%E6%90%9C%E7%B4%A2', component: () => import('./tools/铃声搜索.vue') }
]
// 小娱乐路由保持旧站中文 URL 原样（/pages/chl/中文名）；飞行棋页内含联机版外链
const gameRoutes = [
  { path: '/pages/chl/羊了个羊', alias: '/pages/chl/%E7%BE%8A%E4%BA%86%E4%B8%AA%E7%BE%8A', component: () => import('./games/YangLeGeYang.vue') },
  // 烟花模拟器为旧站原版静态托管（public/pages/chl/烟花模拟器.html + fireworks/），不走 Vue 路由
  // 2048 为旧站原版单文件静态托管（public/pages/chl/2048.html），不走 Vue 路由
  { path: '/pages/chl/扫雷', alias: '/pages/chl/%E6%89%AB%E9%9B%B7', component: () => import('./games/Minesweeper.vue') },
  { path: '/pages/chl/五子棋', alias: '/pages/chl/%E4%BA%94%E5%AD%90%E6%A3%8B', component: () => import('./games/Gomoku.vue') },
  { path: '/pages/chl/跳棋', alias: '/pages/chl/%E8%B7%B3%E6%A3%8B', component: () => import('./games/ChineseCheckers.vue') },
  { path: '/pages/chl/飞行棋', alias: '/pages/chl/%E9%A3%9E%E8%A1%8C%E6%A3%8B', component: () => import('./games/FlightChess.vue') },
  { path: '/pages/chl/象棋', alias: '/pages/chl/%E8%B1%A1%E6%A3%8B', component: () => import('./games/Xiangqi.vue') },
]
export const createApp = ViteSSG(App, { routes: [{ path: '/', component: HomeView }, ...toolRoutes, ...gameRoutes] }, ({ app, isClient }) => { app.use(createPinia()); if (isClient) initFocusTrap() })
