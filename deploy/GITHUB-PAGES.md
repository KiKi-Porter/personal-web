# 部署到 GitHub Pages（无需服务器）

本站是 React + Vite 的静态前端，可直接托管在 **GitHub Pages**（免费、无需服务器）。
原来的 Node 后端（留言板发邮件 + 访问计数）已改为**免服务器方案**：

| 原功能 | 现在怎么做 |
|---|---|
| 留言板 → 发邮件 | 用 **Web3Forms** 免费表单服务，前端直接提交，邮件送到你邮箱 |
| 访问计数 | 已移除（静态站点无持久化存储）。如需可后续接 CountAPI / Supabase |

---

## 一、一次性配置

### 1. 拿 Web3Forms Access Key

1. 打开 <https://web3forms.com>
2. 输入你的收件邮箱（如 `15971743400@163.com`），点获取 Access Key
3. 去邮箱点验证链接，复制得到的 Access Key（形如 `a1b2c3d4-....`）

### 2. 把 Key 配到仓库

**方式 A（推荐）：用 GitHub Secrets**，构建时自动注入，不写进代码：

- 进入仓库 → Settings → Secrets and variables → Actions → New repository secret
- 名称填 `VITE_WEB3FORMS_KEY`，值填你的 Access Key

**方式 B：本地开发**，在项目根目录建 `.env.local`（已被 git 忽略）：

```
VITE_WEB3FORMS_KEY=你的AccessKey
```

### 3. 开启 GitHub Pages

- 仓库 → Settings → Pages
- **Source** 选 **GitHub Actions**（不要选 Deploy from a branch）

---

## 二、部署

配置好上面后，**推送到 `main` 分支即自动部署**：

```bash
git add -A
git commit -m "chore: 迁移到 GitHub Pages 部署"
git push origin main
```

GitHub Actions 会自动：装依赖 → 构建（资源路径自动设成 `/<仓库名>/`）→ 发布到 Pages。

几分钟后访问：`https://<你的用户名>.github.io/<仓库名>/`
（本项目即 `https://kiki-porter.github.io/personal-web/`）

也可在仓库 **Actions** 页手动触发（`workflow_dispatch`）。

---

## 三、绑定自定义域名（本项目：kikikiki.icu）

本项目已配置好绑定 **kikikiki.icu**（主域名，根路径）。仓库里已有 `public/CNAME`（内容 `kikikiki.icu`），
每次构建会自动放进站点，无需在网页端重复填。

### 1. 域名商处加 DNS 解析（主域名用 A 记录）

| 记录类型 | 主机记录 | 记录值 |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |

（4 条 A 记录都要加。若要 `www.kikikiki.icu` 也能访问，再加一条 CNAME：主机 `www` → `kiki-porter.github.io.`）

### 2. 仓库 → Settings → Pages → Custom domain

填入 `kikikiki.icu`，保存。DNS 生效后勾选 **Enforce HTTPS**（GitHub 免费签发证书）。

### 3. base 路径（已处理）

绑定自定义域名后网站是**根路径 `/`**，所以 workflow 里 `VITE_BASE_PATH` 已设为 `/`。
若哪天改回默认的 `用户名.github.io/仓库名/` 地址，请把它改回 `/${{ github.event.repository.name }}/`，并删掉 `public/CNAME`。

---

## 四、原理与关键点

- **子路径**：项目站点地址是 `用户名.github.io/仓库名/`，所以构建时 `base` 必须是 `/<仓库名>/`。
  `vite.config.js` 用 `process.env.VITE_BASE_PATH` 控制，workflow 里已自动传入 `/${{ github.event.repository.name }}/`。
- **本地预览**：`base` 默认还是 `./`，`npm run dev` / `npm run build` 本地照常用。
- **工作流文件**：`.github/workflows/deploy.yml`

---

## 五、资源体积

`public/` 原素材约 99MB（含手机原图、320kbps 音乐），已做压缩：

- 照片长边压到 ≤1600px，JPEG q82：约 38MB → 4MB
- 音乐统一降到 128kbps：约 49MB → 21MB
- `public/` 总体积 99MB → 38MB，最大单文件 6.5MB（远低于 GitHub 100MB 限制）

如需再加新图/音乐，建议同样先压缩再放入 `public/`。

---

## 六、常见问题

- **页面 404 / 白屏**：检查 Pages 的 Source 是否选了「GitHub Actions」；确认 `base` 已是 `/<仓库名>/`。
- **留言发送失败**：检查 `VITE_WEB3FORMS_KEY` 是否配好、Web3Forms 邮箱是否已验证。
- **想用自定义域名**：仓库 Settings → Pages → Custom domain，并在域名商处加 CNAME 解析；同时把
  `VITE_BASE_PATH` 改回 `/`（自定义域名是根路径）。
