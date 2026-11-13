#!/usr/bin/env bash
# ============================================================
#  一次性更新脚本：访问计数 + 手机端适配
#  用法：sudo bash deploy/update.sh
#  前置：项目在 /var/www/kiki（脚本自动识别项目根目录）
# ============================================================
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo ">>> 项目目录：$APP_DIR"

# ---------- 1. 后端：加访问计数 ----------
echo ">>> 1/4 修改后端 server/index.js（加访问计数）..."
python3 - <<'PYEOF'
import re, io

p = "server/index.js"
s = io.open(p, encoding="utf-8").read()

# 如果已经加过（含 /api/visit），跳过，避免重复
if "app.post('/api/visit'" in s:
    print("   （后端已含访问计数，跳过）")
else:
    # 1) 顶部 import：加 fs / path / fileURLToPath
    old_import = "import express from 'express'\nimport cors from 'cors'\nimport nodemailer from 'nodemailer'\nimport 'dotenv/config'\n"
    new_import = (
        "import express from 'express'\n"
        "import cors from 'cors'\n"
        "import nodemailer from 'nodemailer'\n"
        "import fs from 'node:fs'\n"
        "import path from 'node:path'\n"
        "import { fileURLToPath } from 'node:url'\n"
        "import 'dotenv/config'\n"
    )
    if old_import in s:
        s = s.replace(old_import, new_import, 1)

    # 2) 在 const PORT 之后插入 VISITS_FILE 与 app 定义之后插入计数逻辑
    #    先定位 PORT 行，再在其后追加计数块（放在 app 定义之后更安全，这里插在 PORT 行之后）
    port_line = "const PORT = process.env.PORT || 8787\n"
    visits_block = (
        "const __dirname = path.dirname(fileURLToPath(import.meta.url))\n"
        "const VISITS_FILE = path.join(__dirname, 'visits.json')\n"
        "\n"
        "// ===== 访问计数 =====\n"
        "function loadVisits() {\n"
        "  try {\n"
        "    const raw = fs.readFileSync(VISITS_FILE, 'utf8')\n"
        "    const data = JSON.parse(raw)\n"
        "    if (data && typeof data.total === 'number') return data\n"
        "  } catch { /* 文件不存在或损坏 */ }\n"
        "  return { total: 0, days: {} }\n"
        "}\n"
        "function saveVisits(data) {\n"
        "  try { fs.writeFileSync(VISITS_FILE, JSON.stringify(data, null, 2), 'utf8') }\n"
        "  catch (err) { console.error('写入 visits.json 失败:', err) }\n"
        "}\n"
        "const visits = loadVisits()\n"
        "const visitSeen = new Map()\n"
        "\n"
        "app.post('/api/visit', (req, res) => {\n"
        "  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown'\n"
        "  const now = Date.now()\n"
        "  const last = visitSeen.get(ip)\n"
        "  if (last && now - last < 5 * 60 * 1000) {\n"
        "    return res.json({ ok: true, total: visits.total })\n"
        "  }\n"
        "  visitSeen.set(ip, now)\n"
        "  const today = new Date().toLocaleDateString('sv-SE')\n"
        "  visits.total += 1\n"
        "  visits.days[today] = (visits.days[today] || 0) + 1\n"
        "  saveVisits(visits)\n"
        "  res.json({ ok: true, total: visits.total, today: visits.days[today] })\n"
        "})\n"
        "\n"
        "app.get('/api/visits', (req, res) => {\n"
        "  res.json({ total: visits.total, days: visits.days })\n"
        "})\n"
        "\n"
    )
    if port_line in s:
        s = s.replace(port_line, port_line + visits_block, 1)
    else:
        print("   !! 未找到 PORT 行，请手动检查 server/index.js")

    io.open(p, "w", encoding="utf-8").write(s)
    print("   后端访问计数已加入")
PYEOF

# ---------- 2. 前端：App.jsx 加访问上报 ----------
echo ">>> 2/4 修改前端 src/App.jsx（加访问上报）..."
python3 - <<'PYEOF'
import io
p = "src/App.jsx"
s = io.open(p, encoding="utf-8").read()
if "api/visit" in s:
    print("   （前端已含访问上报，跳过）")
else:
    anchor = "  return (\n"
    block = (
        "  // 访问计数：页面加载时上报一次（前端不显示）\n"
        "  useEffect(() => {\n"
        "    const api = import.meta.env.VITE_API_BASE || ''\n"
        "    fetch(`${api}/api/visit`, { method: 'POST' }).catch(() => {})\n"
        "  }, [])\n"
        "\n"
        "  return (\n"
    )
    if anchor in s:
        s = s.replace(anchor, block, 1)
        io.open(p, "w", encoding="utf-8").write(s)
        print("   前端访问上报已加入")
    else:
        print("   !! 未找到 return( 锚点，请手动检查 src/App.jsx")
PYEOF

# ---------- 3. 手机端 CSS 适配 ----------
echo ">>> 3/4 修改前端 src/styles/global.css（手机端适配）..."
python3 - <<'PYEOF'
import io
p = "src/styles/global.css"
s = io.open(p, encoding="utf-8").read()
changed = []

# (a) 导航按钮手机端保留
old_a = "  .nav__toggle {\n    display: flex;\n  }\n\n  .nav__actions .btn {\n    display: none;\n  }\n}"
new_a = "  .nav__toggle {\n    display: flex;\n  }\n\n  /* 手机上保留「留言板」「联系我」按钮，只缩小不隐藏 */\n  .nav__actions .btn {\n    display: inline-flex;\n    padding: 0.4em 0.8em;\n    font-size: 0.78rem;\n  }\n}"
if old_a in s:
    s = s.replace(old_a, new_a, 1)
    changed.append("导航按钮保留")
else:
    print("   (导航按钮规则未匹配，可能已改)")

# (b) 诗歌 nowrap 换行（定位 .hero__poem-lines p 在 ≤1000px 块内）
old_b = "  .hero-full__copy .hero__poem {\n    font-size: 0.95rem;\n  }"
new_b = (
    "  .hero-full__copy .hero__poem {\n"
    "    width: 100%;\n"
    "    max-width: 100%;\n"
    "    margin: 0;\n"
    "    font-size: 0.95rem;\n"
    "    overflow: hidden;\n"
    "  }\n"
    "  .hero-full__copy .hero__poem-lines p {\n"
    "    white-space: normal;\n"
    "    font-size: 1.05rem;\n"
    "    line-height: 2.1;\n"
    "    letter-spacing: 0.03em;\n"
    "  }"
)
if old_b in s:
    s = s.replace(old_b, new_b, 1)
    changed.append("诗歌换行")
else:
    print("   (诗歌换行规则未匹配，可能已改)")

# (c) hero 手机端 copy 定位：加 max-height + overflow，避免内容被裁
old_c = "    padding: 22px 20px 20px;\n    border-radius: 22px;\n    background: rgba(250, 248, 248, 0.9);"
new_c = "    padding: 22px 20px 22px;\n    border-radius: 22px;\n    max-height: calc(100vh - 96px);\n    overflow-y: auto;\n    background: rgba(250, 248, 248, 0.94);"
if old_c in s:
    s = s.replace(old_c, new_c, 1)
    changed.append("hero 内容可滚动")
else:
    print("   (hero copy 规则未匹配，可能已改)")

io.open(p, "w", encoding="utf-8").write(s)
if changed:
    print("   已应用：", ", ".join(changed))
else:
    print("   未检测到需要修改的规则（可能已手动改过）")
PYEOF

# ---------- 4. 重新构建 + 重启后端 ----------
echo ">>> 4/4 重新构建前端..."
npm run build

echo ">>> 重启后端..."
pm2 restart kiki-message-server 2>/dev/null || pm2 start server/index.js --name kiki-message-server
pm2 save

echo ""
echo "✅ 更新完成。"
echo "   查看访问统计：https://你的域名/api/visits"
echo "   后端状态：pm2 status"
