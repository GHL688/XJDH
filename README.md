<div align="center">
  <img src="./public/assets/logo-512.png" alt="星聚导航 Logo" width="100">
  <h1>⭐️ 星聚导航</h1>
  <p>聚散落星光，抵达每一站</p>
  <p>一个小白制作的导航（Vue 3 + Cloudflare）</p>

  ![GitHub Repo stars](https://img.shields.io/github/stars/GHL688/XJDH?style=social)
  ![GitHub forks](https://img.shields.io/github/forks/GHL688/XJDH?style=social)
  ![Website](https://img.shields.io/website?url=https%3A%2F%2Fxjdh688.ccwu.cc&label=网站状态)
  ![License](https://img.shields.io/badge/license-MIT-green)
  [![群](https://img.shields.io/badge/%E4%BC%81%E9%B9%85%E7%BE%A4-187780263-6BC5FF)](https://qm.qq.com/q/HxcjhEclyM)
</div>

---

## ✨ 特性

- 🧭 **三级导航**：分类 > 子分类 > 网站卡片，胶囊切换、站内链接搜索、无限分页，卡片详情（打开 / 复制 / 失效反馈）、访问量徽标、失效链接标记
- 🔍 **多引擎搜索**：必应、百度、搜狗、360、抖音、B 站，支持搜索历史与联想词
- 🖼️ **每日必应壁纸** + 风景轮播，时段问候、节日倒计时
- 🎵 **内置音乐播放器**：本地音乐播放与歌词
- ☁️ **天气卡片**：自动定位（GPS）、预警、逐日预报与生活指数、手动选择城市
- 🧾 **常用标签**：35 个在线工具页快捷入口（油价、黄金、去水印、热搜等）
- 🎣 **趣味木鱼**：功德/幸运/财富/健康，敲击有特效和音效
- 🔔 **公告系统**：重要内容高亮、未读标记
- 📝 **星聚笔记**：云存储的便签（API 驱动）
- 💬 **Twikoo 评论系统**：支持 LaTeX
- 📮 **网站投稿与合作伙伴**：访客可投稿站点（Turnstile 人机验证），后台审核后上架
- 🏆 **访问排行榜**：热门站点点击排行
- 🌓 **深色模式**：跟随系统或手动切换
- 📱 **响应式 + PWA**：适配桌面、平板、手机，可安装到主屏幕，Service Worker 自动更新
- ⚡ **预渲染**：vite-ssg 生成真实 HTML，打开快、搜索引擎友好
- 🛡️ **后台管理**：链接数据管理、失效反馈 / 待确认 / 自检三区、待审投稿、公告与合作伙伴编辑

## 🎮 小娱乐

| 游戏 | 说明 |
| --- | --- |
| 羊了个羊 | 100 关递进，过关自动下一关，进度本机保存 |
| 烟花模拟器 | 旧版原样托管，含设置面板与原版音效 |
| 2048 | 旧版原样托管，3×3 / 4×4 / 5×5、撤销、音效、存档续玩 |
| 扫雷 | 长按插旗、插旗模式、最佳成绩 |
| 五子棋 | 人机对弈、悔棋、战绩 |
| 跳棋 | 多人 / 人机、落点提示、战绩 |
| 飞行棋·联机 | 独立联机服务，外链进入 |
| 象棋 | 人机 / 双人 / 挑战棋局，三档难度 |

另有原样托管的常用页面：幸运大转盘、手持弹幕、记分牌、时间屏幕、影视推荐、手机软件。

## 🌐 在线体验

- ✅ 星聚导航：https://xjdh688.ccwu.cc
- ✅ 星聚图床：https://tc688.ccwu.cc
- ✅ 星聚影视：https://ys688.ccwu.cc
- ✅ 星聚音乐：https://yy688.ccwu.cc

## 🧱 技术构成

本仓库是 **Vue 3 前端源码**（2026 年 12 月 30 日由原生 HTML/CSS/JavaScript 全站迁移至 Vue 3 并正式上线，布局与旧版保持一致）：

- Vue 3 + Vite + vite-ssg（预渲染）+ Pinia + Vue Router + TypeScript
- PWA：vite-plugin-pwa 生成同名 `sw.js`，自动更新；首页 HTML 不预缓存，避免混合版本白屏，并带白屏自愈
- 部署：Cloudflare Workers 静态资源（assets），构建产物为 `dist/`
- 数字与代码区使用 Maple Mono 字体，中文正文不变
- 工具页、游戏页路径保持中文 URL（`/pages/tools/<中文名>`、`/pages/chl/<中文名>`），与旧版一致，旧链接不失效

导航数据、公告、笔记、投稿、统计等动态功能由独立的后端 **Cloudflare Workers** 提供（使用 D1 + KV + 定时任务），**后端代码不在本仓库中，也不提供，需要自行设计实现**。前端通过同域 `/api` 调用后端，接口形状可从 `src/api/` 推断。

## 🚀 快速部署

> 准备一个域名和 Cloudflare 账号。只部署前端的话，页面能打开，但导航数据等动态功能需要后端 API 配合；后端需自己编写，不会的话直接丢给 AI 即可。

1. **Fork 本仓库** 并克隆到本地
2. 安装依赖并构建：

   ```bash
   npm ci
   npm run build   # vite-ssg 预渲染 + 后台 admin 独立构建，产物在 dist/
   ```

3. 部署前端（二选一）：
   - **Cloudflare Workers 静态资源**（本仓库自带 `wrangler.jsonc`）：在仓库根目录执行 `npx wrangler deploy`
   - **Cloudflare 控制台关联仓库**：开启自动构建部署（本仓库已接入：推送 `main` 自动构建上线），构建命令 `npm run build`，部署命令 `npx wrangler deploy`
4. 部署后端 **Cloudflare Workers**（独立项目）：
   - 创建 D1 数据库和 KV 命名空间
   - 在 Workers 设置中绑定 `DB`（D1）和 `STATS_KV`（KV）
   - 按下表设置环境变量
5. 前端绑定自定义域名，后端路由挂到前端域名的 `/api/*` 下
6. 访问 `/admin.html` 登录后台，添加分类和链接

本地开发：

```bash
npm ci
npm run dev
```

本地开发时 `/api` 代理到生产只读 API。

## 🧩 后端环境变量

以下变量配置在**后端 Workers** 上，不在本仓库中：

| 变量名 | 说明 |
|--------|------|
| `ADMIN_TOKEN` | 后台管理 Token |
| `ADMIN_IP_WHITELIST` | IP 白名单（可选，逗号分隔） |
| `ALLOWED_ORIGINS` | 允许的前端域名（逗号分隔） |
| `APIHZ_ID` | APIHz 用户 ID（笔记/搜索代理） |
| `APIHZ_KEY` | APIHz 密钥 |
| `VT_API_KEY` | VirusTotal API 密钥 |
| `SAFE_BROWSING_KEY` | Google Safe Browsing API 密钥 |

## 📁 目录结构

```
XJDH/
├── index.html                 # 首页入口
├── admin.html                 # 后台管理入口（独立构建，不进主包）
├── package.json               # 依赖与脚本
├── vite.config.ts             # Vite + vite-ssg 配置
├── vite.admin.config.ts       # 后台独立构建配置
├── tsconfig.json
├── wrangler.jsonc             # Workers 静态资源部署配置（assets: ./dist）
├── .gitignore
├── LICENSE                    # MIT 许可证
├── README.md
│
├── src/
│   ├── components/            # 顶栏、侧边栏、卡片、弹窗等组件
│   ├── views/                 # 首页
│   ├── tools/                 # 35 个工具页（每页一个 .vue 文件）
│   ├── games/                 # Vue 版游戏
│   ├── admin/                 # 后台管理
│   └── api/ stores/ styles/   # 接口、状态、样式
│
└── public/
    ├── assets/                # Logo 与图片（收款码、关于页背景图）
    ├── pages/chl/             # 原样托管的旧页面（转盘、手持弹幕、2048、烟花模拟器等）
    └── pages/others/          # 隐私条款等页面
```

## 🔧 配置与管理

### 管理后台

- 访问 `/admin.html` 登录后台
- 支持分类、子分类、链接的增删改查
- 失效反馈 / 待确认 / 自检三区：404/410 先进待确认，确认后加白名单定期复查，不误标失效
- 可查看点击排行、处理待审投稿、编辑公告与合作伙伴

### 缓存说明

- `sw.js` 由 vite-plugin-pwa 构建生成，同名同作用域自动更新，用户刷新或下次打开即是新版
- 首页 HTML 不预缓存，避免新旧文件混合白屏；异常时 8 秒自愈重载

## 🖼️ 效果展示

> 聚合内外部音乐、访问排行榜、评论系统、天气预报、网站投稿、站长空间、站长笔记...

<details open>
<summary><b>📸 点击可收起/展开所有效果图</b>（共 10 张）</summary>

<div align="center" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 10px 0;">
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093531.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093531.webp" alt="主页" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093452.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093452.webp" alt="页脚" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093427.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093427.webp" alt="排行榜" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093403.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093403.webp" alt="评论区" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093343.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093343.webp" alt="天气预报" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093513.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093513.webp" alt="悬浮音乐" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093249.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093249.webp" alt="侧滑栏" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_094330.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_094330.webp" alt="笔记本" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093321.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093321.webp" alt="关于网站" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
  <a href="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093559.webp" target="_blank">
    <img src="https://tc688.ccwu.cc/file/星聚导航/截图展示/IMG_20261215_093559.webp" alt="后台管理" width="18%" style="border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
  </a>
</div>

</details>

<div align="center">
  <p>📸 实际效果请访问 <a href="https://xjdh688.ccwu.cc" target="_blank">在线体验</a></p>
</div>

## 💰 赞赏项目

如果这个项目对你有帮助，欢迎请我喝咖啡 ☕️

> 采取**自愿**原则, 收到的赞赏将用于提高开发者积极性和开发环境。

<div align="center">
  <table>
    <tr>
      <td align="center">
        <strong>QQ 支付</strong><br>
        <img src="./public/assets/images/qq.png" width="150" alt="QQ收款码">
      </td>
      <td align="center">
        <strong>微信支付</strong><br>
        <img src="./public/assets/images/wx.png" width="150" alt="微信收款码">
      </td>
      <td align="center">
        <strong>支付宝</strong><br>
        <img src="./public/assets/images/zfb.png" width="150" alt="支付宝收款码">
      </td>
    </tr>
  </table>
  <p>⭐️ 感谢您的支持！ ⭐️</p>
</div>

## 📈 Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=GHL688/XJDH&type=Date)](https://star-history.com/#GHL688/XJDH&Date)

📄 许可证

本项目前端基于 [MIT](LICENSE) License 开源，© 2025-PRESENT GHL688。后端不提供，需自行设计实现。隐私政策与服务条款日期为 2026 年 12 月 1 日。
