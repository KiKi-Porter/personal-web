#!/usr/bin/env bash
# ============================================================
#  更新部署脚本：构建前端 + 启动后端（pm2 守护）+ 配置 Nginx
#  用法：sudo bash deploy/deploy.sh
#  前置：代码已解压（本脚本会自动识别项目根目录），且 server/.env 已填好
# ============================================================
set -euo pipefail

# 自动识别项目根目录：本脚本位于 <项目根>/deploy/deploy.sh，根目录即上一级
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DOMAIN="${DOMAIN:-}"   # 你的域名，留空则用服务器 IP

cd "$APP_DIR"

echo ">>> 1/5 安装前端依赖..."
npm install

echo ">>> 2/5 构建前端..."
npm run build

echo ">>> 3/5 安装后端依赖..."
cd "$APP_DIR/server"
npm install

echo ">>> 4/5 用 pm2 启动/重启后端..."
pm2 delete kiki-message-server 2>/dev/null || true
pm2 start index.js --name kiki-message-server
pm2 save
pm2 startup systemd -u "$(whoami)" --hp "$HOME" >/dev/null 2>&1 || true

echo ">>> 5/5 配置 Nginx..."
NGINX_CONF="/etc/nginx/sites-available/kiki"
cat > "$NGINX_CONF" <<EOF
server {
    listen 80;
    server_name ${DOMAIN:-_};

    # 前端静态文件
    root ${APP_DIR}/dist;
    index index.html;

    # 单页应用路由回退
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # 留言板后端反向代理
    location /api/ {
        proxy_pass http://127.0.0.1:8787;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
    }
}
EOF

ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/kiki
# 移除默认站点，避免冲突
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl reload nginx

echo ""
echo "✅ 部署完成。"
if [ -n "$DOMAIN" ]; then
  echo "访问：http://${DOMAIN}"
else
  echo "访问：http://<服务器IP>"
fi
echo "后端状态：pm2 status"
echo "如需 HTTPS，运行：sudo apt-get install -y certbot python3-certbot-nginx && sudo certbot --nginx -d ${DOMAIN:-你的域名}"
