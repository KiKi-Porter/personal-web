import express from 'express'
import cors from 'cors'
import nodemailer from 'nodemailer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const VISITS_FILE = path.join(__dirname, 'visits.json')

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 8787

// ===== 访问计数 =====
function loadVisits() {
  try {
    const raw = fs.readFileSync(VISITS_FILE, 'utf8')
    const data = JSON.parse(raw)
    if (data && typeof data.total === 'number') return data
  } catch { /* 文件不存在或损坏，从零开始 */ }
  return { total: 0, days: {} } // days: { '2026-11-06': 12, ... }
}

function saveVisits(data) {
  try {
    fs.writeFileSync(VISITS_FILE, JSON.stringify(data, null, 2), 'utf8')
  } catch (err) {
    console.error('写入 visits.json 失败:', err)
  }
}

const visits = loadVisits()

// 同一 IP 5 分钟内只计一次（防刷/防刷新重复计数）
const visitSeen = new Map()

app.post('/api/visit', (req, res) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown'
  const now = Date.now()
  const last = visitSeen.get(ip)
  if (last && now - last < 5 * 60 * 1000) {
    // 短时间重复访问不计，但返回当前总数
    return res.json({ ok: true, total: visits.total })
  }
  visitSeen.set(ip, now)

  const today = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD（本地时区）
  visits.total += 1
  visits.days[today] = (visits.days[today] || 0) + 1
  saveVisits(visits)

  res.json({ ok: true, total: visits.total, today: visits.days[today] })
})

app.get('/api/visits', (req, res) => {
  res.json({ total: visits.total, days: visits.days })
})

// 邮件配置：网易 163 SMTP，自己发给自己
const transporter = nodemailer.createTransport({
  host: 'smtp.163.com',
  port: 465,
  secure: true, // 465 端口使用 SSL
  auth: {
    user: process.env.SMTP_USER, // 发件邮箱，例如 15971743400@163.com
    pass: process.env.SMTP_PASS, // 授权码（不是登录密码）
  },
})

// 简单的频率限制：同一 IP 60 秒内最多 3 条，防止被滥用
const rateLimit = new Map()
function limited(ip) {
  const now = Date.now()
  const rec = rateLimit.get(ip)
  if (!rec || now - rec.ts > 60_000) {
    rateLimit.set(ip, { ts: now, count: 1 })
    return false
  }
  rec.count += 1
  return rec.count > 3
}

app.post('/api/message', async (req, res) => {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown'
  if (limited(ip)) {
    return res.status(429).json({ ok: false, error: '发送太频繁，请稍后再试' })
  }

  const { message, replyEmail } = req.body || {}
  const text = typeof message === 'string' ? message.trim() : ''
  const email = typeof replyEmail === 'string' ? replyEmail.trim() : ''

  if (!text) {
    return res.status(400).json({ ok: false, error: '留言内容不能为空' })
  }
  if (text.length > 2000) {
    return res.status(400).json({ ok: false, error: '留言内容过长' })
  }
  // 简单校验访客留下的邮箱格式（可选字段）
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, error: '邮箱格式不正确' })
  }

  const subject = `【网站留言】${email ? '访客想收到回复' : '访客留言'}`
  const body = [
    '你在个人网站上收到一条新留言：',
    '',
    '──────────────',
    text,
    '──────────────',
    '',
    email ? `访客希望收到回复，邮箱：${email}` : '（访客未留下邮箱，无法回复）',
    '',
    `时间：${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}`,
    `访客 IP：${ip}`,
  ].join('\n')

  try {
    await transporter.sendMail({
      from: `"个人网站留言板" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_USER, // 自己发给自己
      subject,
      text: body,
      // 若访客留了邮箱，把它放进 Reply-To，方便你直接点「回复」
      ...(email ? { replyTo: email } : {}),
    })
    res.json({ ok: true })
  } catch (err) {
    console.error('sendMail error:', err)
    res.status(500).json({ ok: false, error: '发送失败，请稍后再试' })
  }
})

app.get('/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, () => {
  console.log(`留言板后端已启动：http://localhost:${PORT}`)
})
