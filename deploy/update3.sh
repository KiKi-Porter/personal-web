#!/usr/bin/env bash
# ============================================================
#  更新脚本：修改实习项目时间 2026.11–2027.04 → 2026.08–2026.12
#  用法：sudo bash deploy/update3.sh
#  前置：项目在 /var/www/kiki（脚本自动识别项目根目录）
# ============================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
echo ">>> 项目目录：$APP_DIR"

python3 - <<'PYEOF'
import io

p = "src/content.js"
s = io.open(p, encoding="utf-8").read()

old = "period: '2026.11 – 2027.04（预计）'"
new = "period: '2026.08 – 2026.12（预计）'"

if new in s:
    print("   （实习时间已经是 2026.08 – 2026.12，跳过）")
elif old in s:
    s = s.replace(old, new, 1)
    io.open(p, "w", encoding="utf-8").write(s)
    print("   已修改实习时间：2026.11 – 2027.04 → 2026.08 – 2026.12（预计）")
else:
    print("   !! 未找到旧实习时间，请检查 src/content.js 里 period 那一行")
    print("   当前 experience 相关行如下，请核对：")
    for line in s.split("\n"):
        if "period" in line or "实习" in line:
            print("     " + line.strip())
PYEOF

echo ">>> 重新构建前端..."
npm run build

echo ""
echo "✅ 更新完成。刷新网页即可生效（无需重启后端）。"
