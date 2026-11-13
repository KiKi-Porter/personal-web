#!/usr/bin/env bash
# ============================================================
#  更新脚本：照片查看退出逻辑 + 小游戏时间 40 秒
#  用法：sudo bash deploy/update2.sh
#  前置：项目在 /var/www/kiki（脚本自动识别项目根目录）
# ============================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"
echo ">>> 项目目录：$APP_DIR"

python3 - <<'PYEOF'
import io

# ---------- 1. 照片查看退出逻辑 ----------
p = "src/components/Hobbies.jsx"
s = io.open(p, encoding="utf-8").read()
old = 'onClick={() => setViewer(null)}'
new = 'onClick={(e) => { e.stopPropagation(); setViewer(null) }}'
if new in s:
    print("   (照片查看逻辑已改过，跳过)")
elif old in s:
    s = s.replace(old, new, 1)
    io.open(p, "w", encoding="utf-8").write(s)
    print("   已修复：点大图只关大图、不退回书架")
else:
    print("   !! 未找到照片查看器旧代码，请检查 Hobbies.jsx")

# ---------- 2. 小游戏时间 60 -> 40 ----------
p = "src/components/Works.jsx"
s = io.open(p, encoding="utf-8").read()
changed = []
if "const TOTAL = 60" in s:
    s = s.replace("const TOTAL = 60", "const TOTAL = 40", 1)
    changed.append("时间常量 60→40")
if "60 秒看你能摸几条" in s:
    s = s.replace("60 秒看你能摸几条", "40 秒看你能摸几条", 1)
    changed.append("说明文案")
if "不加不减 · 60 秒" in s:
    s = s.replace("不加不减 · 60 秒", "不加不减 · 40 秒", 1)
    changed.append("提示文案")
io.open(p, "w", encoding="utf-8").write(s)
if changed:
    print("   小游戏时间已改 40 秒：", ", ".join(changed))
else:
    print("   小游戏时间已是 40 秒（无需改动）")
PYEOF

echo ">>> 重新构建前端..."
npm run build

echo ""
echo "✅ 更新完成。刷新网页即可生效（无需重启后端）。"
