<div align="center">
  <img src="./assets/logo-512.png" alt="星聚导航 Logo" width="100">
  <h1>⭐️ 星聚导航</h1>
  <p>聚散落星光，抵达每一站</p>
  <p>免费的网址导航站，汇聚 700+ 精选好站，集成搜索、音乐、天气与壁纸，一页抵达。个人持续维护，优化改良、迭代更新中。</p>
  <p><b>前端开源（MIT），后端不提供。</b>自部署需自己设计后端接口；纯小白不会写也没关系，把本仓库和接口需求交给 AI，让 AI 帮你写后端、配部署，一步步照做即可。</p>

  ![GitHub Repo stars](https://img.shields.io/github/stars/GHL688/XJDH?style=social)
  ![GitHub forks](https://img.shields.io/github/forks/GHL688/XJDH?style=social)
  ![Website](https://img.shields.io/website?url=https%3A%2F%2Fxjdh688.ccwu.cc&label=网站状态)
  ![License](https://img.shields.io/badge/license-MIT-green)
  [![群](https://img.shields.io/badge/%E4%BC%81%E9%B9%85%E7%BE%A4-187780263-6BC5FF)](https://qun.qq.com/universal-share/share?ac=1&authKey=%2BP3qVBuKJpn3kIn5jBnlVFWx7S3Z%2Be0sD4KKmK4KTqqqQYjD8uQoNyhFMYRx3EXO&busi_data=eyJncm91cENvZGUiOiIxODc3ODAyNjMiLCJ0b2tlbiI6IlBkYzZ3TGlCK0ZLTWdyWEZLNExwOVZodHVycFRhT1A0L2swWUgxNDZrZ0c1WTFXL29jcVhJWk9uMWcwbnVPK3MiLCJ1aW4iOiIxNTk1MTI2NTM0In0%3D&data=b2ypnWVy3QPJUZq7msse4tlsICKy2GqgCLKOnfNwgdSHGsUxqHTfLoQmkwpQ2q61yXoOfKJsGRJ9DnG5cad8dA&svctype=4&tempid=h5_group_info)
</div>

---

## ✨ 特性

- 🧭 **三级导航**：分类 > 子分类 > 网站卡片，每日巡检链接，失效站点明确标注
- 🔍 **多引擎搜索**：必应（默认）、百度、搜狗、360、抖音、B站，带搜索建议与历史
- 🎵 **音乐播放**：搜索、排行榜、歌词，另有明月浩空播放插件
- ☁️ **天气卡片**：自动定位、未来预报、手动选城市
- 🖼️ **壁纸轮播**：点击全屏预览，左右滑动切换
- 📮 **网站投稿**：访客投稿、重复链接检测、后台审核上架
- 💬 **Twikoo 评论**、📝 星聚笔记、🔔 公告、🏆 访问排行
- 🧾 **工具集**：热搜、油价、黄金等 28 个工具页与趣味页
- 🌓 **深浅色主题**、📱 响应式 + PWA、⚡ Service Worker 离线缓存
- 🛡️ **安全**：CSP、安全响应头、投稿人机验证

## 🌐 在线体验

- 星聚导航：https://xjdh688.ccwu.cc
- 星聚图床：https://tc688.ccwu.cc
- 星聚影视：https://ys688.ccwu.cc（邀请制）
- 星聚音乐：https://yy688.ccwu.cc

## 🧱 技术构成

本仓库是**纯静态前端**，无构建步骤：HTML + CSS + 原生 JavaScript，改完即可部署，部署在 Cloudflare Workers 静态资源上。

导航数据、投稿、公告、笔记、统计等动态功能由独立后端提供，**后端代码不在本仓库中，也不对外提供**。本站后端用到的工具栈如下，自部署可照此选型，也可换成自己的方案：

| 工具 | 用途 |
|------|------|
| Cloudflare Workers | 后端 API（导航、投稿、后台、代理等接口） |
| Cloudflare D1 | 数据库（分类、链接、投稿、公告、笔记等） |
| Cloudflare KV | 统计与缓存 |
| Cron Triggers | 定时任务（缓存刷新、数据清理等） |
| Cloudflare Turnstile | 投稿与死链反馈的人机验证 |
| Cloudflare Access | 保护管理后台 `/admin.html` 与后台接口 |
| Cloudflare WAF / 缓存规则 | 拦截扫描探测、静态资源边缘缓存 |
| Twikoo | 评论系统（独立部署） |
| Umami | 访问统计 |

前端会自动推断 API 地址（逻辑在 `index.html` 的 `window.APP_CONFIG`）：

| 访问方式 | API 地址 |
|----------|----------|
| 本地开发（localhost） | `http://localhost:8787` |
| `*.pages.dev` 预览域名 | `https://api-<项目名>.pages.dev` |
| 正式域名 | 同域名下的 `/api` |

接自己的后端时，改 `window.APP_CONFIG` 里的 `API_BASE` 与评论服务地址即可。

## 🚀 快速部署

> 准备一个域名和 Cloudflare 账号。只部署前端页面能打开，但导航数据等动态功能需要后端 API 配合。

1. **Fork 本仓库**并克隆到本地
2. 部署前端（二选一）：
   - **Cloudflare Workers 静态资源**（自带 `wrangler.jsonc`）：仓库根目录执行 `npx wrangler deploy`
   - **Cloudflare Pages**：控制台连接本仓库，构建命令留空，输出目录填 `/`
3. 自己设计并部署后端（参考上表工具栈），把路由挂到前端域名的 `/api/*`，或绑定 `api.` 子域名后改 `API_BASE`
4. 访问 `/admin.html` 登录后台，添加分类和链接

本地预览：

```bash
npx wrangler dev        # 或 python3 -m http.server 8000
```

本地打开时前端请求 `http://localhost:8787` 的后端，记得同时把后端跑起来，否则导航列表为空。

### 🤖 纯小白怎么办

不会设计后端不用怕：把本仓库链接发给 AI（ChatGPT、Muse、DeepSeek 等都可以），告诉它「照这个前端的接口需求，帮我写一个 Cloudflare Workers + D1 + KV 的后端，并一步步教我部署」。接口长什么样，AI 读前端代码就能看出来；你照着它给的步骤在 Cloudflare 控制台点选、复制粘贴即可。密钥类配置只填在 Cloudflare 后台，不要发到聊天里，也不要提交进公开仓库。

## 📁 目录结构

```
XJDH/
├── index.html          # 主站首页
├── admin.html          # 管理后台（Cloudflare Access 保护）
├── manifest.json       # PWA 清单
├── sw.js               # Service Worker 离线缓存
├── _headers            # 安全响应头与缓存策略
├── wrangler.jsonc      # Workers 静态资源部署配置
├── assets/             # Logo、收款码等静态资源
├── css/                # 全局样式与 modules/ 功能样式
├── js/
│   ├── boot/           # 启动与懒加载
│   ├── components/     # 导航栏、侧边栏
│   ├── modules/        # 导航、搜索、天气、投稿、评论等
│   └── xfyy/           # 音乐播放器
└── pages/
    ├── tools/          # 工具集（28 个）
    ├── chl/            # 趣味页
    └── others/         # 资源仓库、隐私条款等
```

## 🔧 维护提示

- 改核心 CSS/JS 后，同步提升 `sw.js` 的 `CACHE_VERSION` 并给引用加版本号，避免老用户拿到旧缓存
- 新增第三方资源时，同步更新 `index.html` / `admin.html` 的 CSP，否则会被浏览器拦截
- 后台支持分类、链接增删改查，查看点击排行与死链反馈，导出 JSON 备份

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
        <img src="./assets/images/qq.png" width="150" alt="QQ收款码">
      </td>
      <td align="center">
        <strong>微信支付</strong><br>
        <img src="./assets/images/wx.png" width="150" alt="微信收款码">
      </td>
      <td align="center">
        <strong>支付宝</strong><br>
        <img src="./assets/images/zfb.png" width="150" alt="支付宝收款码">
      </td>
    </tr>
  </table>
  <p>⭐️ 感谢您的支持！ ⭐️</p>
</div>

## 📈 Star 历史

[![Star History Chart](https://api.star-history.com/svg?repos=GHL688/XJDH&type=Date)](https://star-history.com/#GHL688/XJDH&Date)

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)"
          srcset="https://raw.githubusercontent.com/GHL688/XJDH/output/github-snake-dark.svg">
  <source media="(prefers-color-scheme: light)"
          srcset="https://raw.githubusercontent.com/GHL688/XJDH/output/github-snake.svg">
  <img
      src="https://raw.githubusercontent.com/GHL688/XJDH/output/github-snake.svg"
      width="100%">
</picture>
</div>

📄 许可证

本项目前端代码基于 [MIT](LICENSE) License 开源，后端未开放，© 2025-PRESENT GHL688。
