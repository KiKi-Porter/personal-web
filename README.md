# KiKi · 个人网站

一个简洁风格的个人网站。首页是**卡通角色眼神跟随鼠标**，下面依次是「关于我 / 兴趣爱好 / 最近状况 / 摸个🐟吧（小游戏）」。

技术栈：**React 18 + Vite 5** 前端。

> **部署方式**
> - **默认（推荐）：GitHub Pages**，纯静态托管，无需服务器。留言板改用 Web3Forms 免费表单服务发邮件，访问计数已移除。详见 [deploy/GITHUB-PAGES.md](deploy/GITHUB-PAGES.md)。
> - **备选：自建服务器**（需 Node 后端）：Nginx 静态托管前端 + pm2 守护 `server/`，实现自建留言板与访问计数。详见 [deploy/README.md](deploy/README.md)。

---

## 版本管理

本项目位于 GitHub：<https://github.com/KiKi-Porter/personal-web>

### 分支约定

- `main`：稳定版，对应线上部署的代码。每次确认无误后合入。

### 提交信息规范（Conventional Commits）

每次提交用如下前缀，方便日后追溯每次更新做了什么：

| 前缀 | 用途 | 示例 |
|---|---|---|
| `feat:` | 新功能 | `feat: 兴趣爱好加入照片查看器` |
| `fix:` | 修 bug | `fix: 照片查看大图点击误退出书架` |
| `style:` | 样式/排版调整（不改逻辑） | `style: 音乐专辑改为正圆唱片样式` |
| `content:` | 文案/内容修改 | `content: 更新实习时间与最近状况` |
| `refactor:` | 重构 | `refactor: 抽出 assetUrl 工具函数` |
| `perf:` | 性能优化 | `perf: 预加载游戏素材` |
| `chore:` | 杂项（依赖、配置、脚本） | `chore: 添加访问计数更新脚本` |
| `docs:` | 文档 | `docs: 更新 README 版本管理说明` |

提交信息示例：

```
feat: 新增留言板与访问计数

- 留言板接入 163 SMTP，可发邮件到站主邮箱
- 新增 /api/visit 与 /api/visits 访问统计
```

### 日常更新流程

```bash
# 1. 拉取最新（养成习惯，避免冲突）
git pull origin main

# 2. 改完代码后查看改动
git status
git diff

# 3. 提交（用上面的规范）
git add -A
git commit -m "feat: 描述这次改动"

# 4. 推送到 GitHub
git push origin main
```

### 发布上线（服务器）

代码 push 之后，在服务器拉取并重新构建：

```bash
cd /var/www/kiki
git pull origin main
npm run build                 # 重新构建前端
pm2 restart kiki-message-server   # 若改了后端才需要
```

### 找回历史版本 / 打标签

```bash
git log --oneline             # 查看历史提交
git show <commit-id>          # 查看某次改动
git tag v1.0.0 && git push origin v1.0.0   # 给重要节点打版本标签
```

---

## 快速开始

```bash
# 1. 安装依赖（首次运行）
npm install

# 2. 启动本地开发服务器（改代码会热更新）
npm run dev
# 打开终端里显示的地址，通常是 http://localhost:5173
```

打包发布：

```bash
npm run build      # 生成 dist/ 目录
npm run preview    # 本地预览打包结果
```

### 本地后端（留言板 / 访问计数，仅自建服务器方案需要）

> GitHub Pages 方案下**不需要**这个后端，留言走 Web3Forms。只有你决定自建服务器、想要自建留言板与访问计数时才需要。

```bash
cd server
cp .env.example .env      # 填入 163 邮箱授权码
npm install
node index.js             # 默认 http://localhost:8787
```

前端 `.env` 里设 `VITE_API_BASE` 指向后端（留空则走同源 `/api`）。详见 `deploy/README.md`。

---

## 目录结构

```
个人网站/
├─ index.html            # HTML 入口
├─ vite.config.js        # Vite 配置
├─ public/               # 静态资源（图片/模型/游戏素材/音乐/照片）
├─ server/               # 极简后端（留言板发邮件 + 访问计数）
│  ├─ index.js
│  └─ .env.example
├─ deploy/               # 部署脚本与说明
└─ src/
   ├─ main.jsx           # 应用入口
   ├─ App.jsx            # 页面组装
   ├─ content.js         # ★ 全站文字内容都在这
   ├─ styles/global.css  # 全站样式
   └─ components/
      ├─ Nav.jsx / Hero.jsx / About.jsx
      ├─ Hobbies.jsx / Now.jsx / Works.jsx
      ├─ MessageBoard.jsx   # 留言板
      └─ ...                # 3D 角色、工具组件等
```

---

## 怎么改成「你的」网站

绝大多数文案在 `src/content.js`，打开就能改：

- `profile` —— 名字、问候语、一句话介绍、标签、邮箱、社交链接
- `about` —— 关于我、教育背景、经历与项目、技能
- `hobbies` —— 兴趣爱好（阅读/音乐/影视/运动/电竞/相册）卡片与图片
- `now` —— 最近状况列表
- `works` —— 作品展示
- `site.nav` / `footer` —— 导航与页脚

---

## 小功能一览

- 顶部导航：滚动高亮、移动端适配、留言板与联系我
- 首页 3D 卡通角色：随鼠标转头/俯仰
- 兴趣爱好：照片散落画板 + 点击查看大图；音乐为正圆唱片，点击播放并旋转、带进度条
- 摸个🐟吧：点击摸鱼小游戏（鱼/炸弹/垃圾，40 秒）
- 留言板：留言发到站主邮箱，可留邮箱等回复
- 访问计数：后端记录访问次数（前端不显示）
- 响应式：手机 / 平板 / 桌面自适应

