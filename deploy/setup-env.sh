#!/usr/bin/env bash
# ============================================================
#  Ubuntu 一次性环境安装脚本（全新服务器第一次跑这个）
#  作用：安装 Node.js、npm、pm2、Nginx
#  用法：sudo bash deploy/setup-env.sh
# ============================================================
set -euo pipefail

echo ">>> 更新软件源..."
apt-get update -y

echo ">>> 安装基础工具..."
apt-get install -y curl git ca-certificates gnupg

echo ">>> 安装 Node.js 20.x (LTS)..."
if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
else
  echo "Node 已存在：$(node -v)"
fi

echo ">>> 安装 pm2（进程守护）..."
npm install -g pm2

echo ">>> 安装 Nginx..."
apt-get install -y nginx

echo ">>> 版本信息："
node -v
npm -v
pm2 -v
nginx -v

echo ""
echo "✅ 环境安装完成。"
echo "下一步："
echo "  1. 把项目代码放到 /var/www/kiki"
echo "  2. 复制 deploy/env.backend 为 server/.env 并填入授权码"
echo "  3. 复制 deploy/env.frontend 为 .env 并填入域名"
echo "  4. 运行 sudo bash deploy/deploy.sh"
