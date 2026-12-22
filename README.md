<div align="center">
  <img src="./assets/logo-512.png" alt="星聚导航 Logo" width="100">
  <h1>⭐️ 星聚导航</h1>
  <p>聚散落星光，抵达每一站</p>
  <p>星聚导航是免费的网址导航站，前端代码开源（MIT），汇聚 700+ 精选好站，集成多引擎搜索、音乐、天气与壁纸，一页抵达想去的地方。</p>
  <p>星聚导航是一个免费的个人网址导航站，前端代码在 GitHub 公开（MIT 协议），可免费使用与学习；后端为私有服务，未开放源码，如需自部署请自备后端接口。站内汇聚 700+ 精选网站，按分类整理并每日巡检链接状态，失效站点会明确标注；同时集成多引擎搜索、音乐播放、天气查询、壁纸轮播、实用工具与评论，支持访客投稿推荐、深浅色主题和 PWA 安装到主屏幕。不收费、不设会员，打开就能用。</p>

  ![GitHub Repo stars](https://img.shields.io/github/stars/GHL688/XJDH?style=social)
  ![GitHub forks](https://img.shields.io/github/forks/GHL688/XJDH?style=social)
  ![Website](https://img.shields.io/website?url=https%3A%2F%2Fxjdh688.ccwu.cc&label=网站状态)
  ![License](https://img.shields.io/badge/license-MIT-green)
  [![群](https://img.shields.io/badge/%E4%BC%81%E9%B9%85%E7%BE%A4-187780263-6BC5FF)](https://qun.qq.com/universal-share/share?ac=1&authKey=%2BP3qVBuKJpn3kIn5jBnlVFWx7S3Z%2Be0sD4KKmK4KTqqqQYjD8uQoNyhFMYRx3EXO&busi_data=eyJncm91cENvZGUiOiIxODc3ODAyNjMiLCJ0b2tlbiI6IlBkYzZ3TGlCK0ZLTWdyWEZLNExwOVZodHVycFRhT1A0L2swWUgxNDZrZ0c1WTFXL29jcVhJWk9uMWcwbnVPK3MiLCJ1aW4iOiIxNTk1MTI2NTM0In0%3D&data=b2ypnWVy3QPJUZq7msse4tlsICKy2GqgCLKOnfNwgdSHGsUxqHTfLoQmkwpQ2q61yXoOfKJsGRJ9DnG5cad8dA&svctype=4&tempid=h5_group_info)
</div>

---

## ✨ 特性

- 🧭 **三级导航**：分类 > 子分类 > 网站卡片，清晰直达
- 🔍 **多引擎搜索**：百度、谷歌、360、抖音，支持搜索建议
- 🖼️ **每日必应壁纸** + 风景轮播
- 🎵 **内置音乐播放器**：支持搜索、排行榜、歌词与播放插件
- ☁️ **天气卡片**：自动定位（GPS）、未来 7 天预报、手动选择城市
- 🧾 **常用标签**：60s 快讯、图片工具、热搜等 40+ 快捷入口
- 🎣 **趣味木鱼**：功德/幸运/财富/健康，敲击有特效和音效
- 🔔 **公告系统**：单公告模式，支持重要内容高亮、未读标记
- 📝 **星聚笔记**：云存储的便签（API 驱动）
- 💬 **Twikoo 评论系统**：支持 LaTeX
- 📮 **网站投稿与合作伙伴**：访客可投稿站点，后台审核后上架
- 🌓 **深色模式**：跟随系统或手动切换
- 📱 **响应式 + PWA**：适配桌面、平板、手机，可安装到主屏幕，带「查看天气 / 关于我们」快捷方式
- ⚡ **离线缓存**：Service Worker 预缓存核心资源，二次打开更快
- 🛡️ **安全头与 CSP**：`_headers` 统一配置安全响应头与缓存策略

## 🌐 在线体验

- ✅ 星聚导航：https://xjdh688.ccwu.cc
- ✅ 星聚图床：https://tc688.ccwu.cc
- ✅ 星聚影视：https://ys688.ccwu.cc
- ✅ 星聚音乐：https://yy688.ccwu.cc

## 🧱 技术构成

本仓库是**纯静态前端**，没有构建步骤，也没有 `package.json`：HTML + CSS + 原生 JavaScript，改完即可部署。

导航数据、公告、笔记、投稿、统计等动态功能由独立的后端 **Cloudflare Workers** 提供（使用 D1 + KV + 定时任务），**后端代码不在本仓库中**。前端会自动推断 API 地址：

| 访问方式 | API 地址 |
|----------|----------|
| 本地开发（localhost） | `http://localhost:8787` |
| `*.pages.dev` 预览域名 | `https://api-<项目名>.pages.dev` |
| 正式域名 | 同域名下的 `/api` |

推断逻辑在 `index.html` 的 `window.APP_CONFIG` 中，如需改接自己的后端，改这里即可。

## 🚀 快速部署

> 准备一个域名和 Cloudflare 账号。只部署前端的话，页面能打开，但导航数据等动态功能需要后端 API 配合；后端需自己编写，不会的话直接丢给 AI 即可。

1. **Fork 本仓库** 并克隆到本地
2. 部署前端（二选一）：
   - **Cloudflare Workers 静态资源**（本仓库自带 `wrangler.jsonc`）：在仓库根目录执行 `npx wrangler deploy`
   - **Cloudflare Pages**：在控制台连接本仓库，构建命令留空，输出目录填 `/`
3. 部署后端 **Cloudflare Workers**（独立项目）：
   - 创建 D1 数据库和 KV 命名空间
   - 在 Workers 设置中绑定 `DB`（D1）和 `STATS_KV`（KV）
   - 按下表设置环境变量
4. 前端绑定自定义域名 `xxx.xxx`，后端绑定子域名 `api.xxx.xxx`，或把后端路由挂到前端域名的 `/api/*` 下
5. 访问 `/admin.html`，用 `ADMIN_TOKEN` 登录后台，添加分类和链接

本地预览：

```bash
npx wrangler dev        # 或 python3 -m http.server 8000
```

本地打开时前端会请求 `http://localhost:8787` 的后端，记得同时把后端跑起来，否则导航列表为空。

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
├── index.html                 # 主站首页入口
├── admin.html                 # 后台管理（独立单文件）
├── manifest.json              # PWA 清单（含快捷方式）
├── sw.js                      # Service Worker 离线缓存
├── _headers                   # 安全响应头与缓存策略
├── robots.txt / sitemap.xml   # 爬虫规则与站点地图
├── wrangler.jsonc             # Workers 静态资源部署配置
├── .gitignore
├── LICENSE                    # MIT 许可证
├── README.md
│
├── assets/                    # 静态资源
│   ├── logo-512.png           # Logo（512×512，图标/分享图）
│   ├── logo-512.webp          # Logo（WebP，页面内显示）
│   └── images/                # 收款码、关于页背景图
│
├── css/
│   ├── style.css              # 全局基础样式
│   ├── responsive.css         # 响应式适配
│   ├── modules/               # 各功能模块样式（导航、侧边栏、天气等）
│   └── xfyy1/                 # 音乐播放器样式
│
├── js/
│   ├── main.js                # App 主控制器（统一管理组件与模块）
│   ├── constants.js           # 全局常量
│   ├── utils.js               # 工具函数与 API 地址推断
│   ├── storage.js             # localStorage 封装
│   ├── toast.js               # Toast 提示管理器
│   ├── error-handler.js       # 全局错误处理
│   ├── partner.js             # 合作伙伴模块
│   ├── components/            # 导航栏、侧边栏
│   ├── modules/               # 业务模块：导航、搜索、天气、壁纸、
│   │                          # 公告、关于、评论、投稿、主题等
│   └── xfyy/                  # 音乐播放器子系统（播放、歌词、插件、缓存）
│
├── data/
│   └── local-music-data.js    # 本地音乐列表
│
└── pages/                     # 独立子页面（均为单文件页面）
    ├── tools/                 # 工具集（热搜、油价、黄金、去水印等 28 个）
    ├── chl/                   # 趣味页（大转盘、烟花、记分牌等）
    └── others/                # 资源仓库 ck.html、隐私条款及数据文件
```

## 🔧 配置与管理

### 管理后台

- 访问 `/admin.html`，使用预设 Token 登录
- 支持分类、子分类、链接的增删改查
- 可查看点击排行、死链反馈并处理
- 备份导出为 JSON，操作日志留存

### 前端配置

`index.html` 中通过 `window.APP_CONFIG` 注入配置，主要是 API 地址与评论服务地址。接自己的后端时改这里：

```js
window.APP_CONFIG = {
    API_BASE: 'https://api.example.com',
    TWIKOO_ENV_ID: 'https://your-twikoo.example.com'
};
```

### 内容安全策略 (CSP)

`index.html` 和 `admin.html` 分别配置了 CSP，限制脚本、样式与连接来源。添加新的第三方资源时，记得同步更新对应页面的 meta 标签，否则会被浏览器拦截。

### 缓存说明

- `sw.js` 预缓存核心 CSS/JS 与 Logo，改动核心文件后请同步提升 `CACHE_VERSION`，让老用户拿到新版本
- `_headers` 中带版本号的 Logo 文件强缓存 1 年，其他图片缓存 7 天，CSS/JS 缓存 1 小时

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
