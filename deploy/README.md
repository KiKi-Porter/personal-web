# 个人网站 + 留言板 部署说明（Ubuntu，从零开始）

## 目录结构

```
个人网站/
├── src/                     # 前端源码
├── server/                  # 留言板后端（Node + Express + nodemailer）
│   ├── index.js
│   ├── package.json
│   └── .env.example
├── deploy/                  # 部署脚本与配置模板
│   ├── setup-env.sh         # 一次性环境安装（Node/pm2/Nginx）
│   ├── deploy.sh            # 构建 + 启动 + Nginx 配置
│   ├── env.backend          # 后端 .env 模板
│   └── env.frontend         # 前端 .env 模板
└── .env.example             # 前端环境变量模板
```

## 一、准备环境变量（只需填授权码）

1. **后端授权码**：把 `deploy/env.backend` 复制为 `server/.env`，填 `SMTP_PASS`。
2. **前端 `.env` 不用建、不用填**：`VITE_API_BASE` 留空即可，走「同源」相对路径 `/api/message`，由 Nginx 反向代理到后端。这样**用 IP 访问、以后绑域名都能用**，无需重新构建前端。

> 授权码获取：登录 mail.163.com → 设置 → POP3/SMTP/IMAP → 开启 SMTP 服务 → 生成授权码。

### 用 IP 访问（无需域名）

- 部署后直接访问 `http://<服务器IP>` 即可；
- 前端留空 `VITE_API_BASE`，自动同源，IP 和域名通用。

## 二、上传代码到云服务器

把整个项目放到 `/var/www/kiki`（或任意路径，脚本里的 `APP_DIR` 保持一致）：

```bash
# 本地执行（示例）
scp -r . ubuntu@<服务器IP>:/var/www/kiki
```

## 三、一次性安装环境（第一次）

```bash
ssh ubuntu@<服务器IP>
cd /var/www/kiki
sudo bash deploy/setup-env.sh
```

这会安装 Node 20、pm2、Nginx。

## 四、部署（每次更新都跑）

```bash
cd /var/www/kiki
sudo bash deploy/deploy.sh
```

脚本会自动：装依赖 → 构建前端 → pm2 启动后端 → 生成并重载 Nginx。

## 五、配置 HTTPS（可选，推荐）

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 六、验证

1. 访问你的域名，打开留言板；
2. 发一条留言，检查 `15971743400@163.com` 是否收到邮件；
3. 后端日志：`pm2 logs kiki-message-server`；
4. 后端状态：`pm2 status`。

## 常见问题

- **发信超时**：检查云服务器安全组是否放行 465 出站；若被屏蔽，改用 25 端口（在 `server/index.js` 中把 `port:465, secure:true` 改为 `port:25, secure:false`）。
- **授权码无效**：确认用的是「授权码」而非邮箱登录密码。
- **Nginx 报 502**：确认后端已启动 `pm2 status`，端口 8787 监听正常。
