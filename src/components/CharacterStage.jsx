import { useEffect, useRef, useState } from 'react'
import { expressions } from '../content.js'

/**
 * 首页卡通形象：上半身近景 + 伪 3D（分层视差）+ 眼神跟随鼠标。
 *
 * 原理：
 * - 人物拆成 4 个图层（肩膀 / 后发 / 脸 / 前发），放在 preserve-3d 容器里，
 *   通过不同的 translateZ 形成深度；整体随鼠标做 rotateX/rotateY，产生立体视差。
 * - 瞳孔是脸层里独立的 <g>，每帧根据「眼球中心 → 鼠标」方向平移（并 clamp 在眼眶内）。
 * - 平滑用简单的 lerp 缓动，眼睛会有自然的一点点延迟，像在盯着飞虫。
 *
 * 想换成 AI 生成的角色：见 README「换成自己的角色」一节（需要按图层拆分）。
 */
export default function CharacterStage() {
  const [expr, setExpr] = useState('smile')
  const expression = expressions.find((e) => e.id === expr) ?? expressions[0]

  const sceneRef = useRef(null)
  const stageRef = useRef(null)
  const irisLRef = useRef(null)
  const irisRRef = useRef(null)

  const gaze = getInitialGaze()
  const target = useRef({ x: gaze.x, y: gaze.y })
  const current = useRef({ x: gaze.x, y: gaze.y })
  const lastMove = useRef(gaze.provided ? Number.POSITIVE_INFINITY : 0)

  useEffect(() => {
    const el = sceneRef.current
    if (!el) return

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const cx = r.left + r.width / 2
      const cy = r.top + r.height * 0.42
      const nx = clamp((e.clientX - cx) / (r.width / 2), -1, 1)
      const ny = clamp((e.clientY - cy) / (r.height / 2), -1, 1)
      target.current = { x: nx, y: ny }
      lastMove.current = performance.now()
    }

    window.addEventListener('pointermove', onMove, { passive: true })

    let raf = 0
    const tick = (t) => {
      // 超过 1.6s 没有鼠标动作 → 眼睛自己东张西望
      const idle = t - lastMove.current > 1600
      let tx = target.current.x
      let ty = target.current.y
      if (idle) {
        const s = t / 1000
        tx = Math.sin(s * 0.6) * 0.55
        ty = Math.sin(s * 0.85 + 1.3) * 0.38
      }

      current.current.x += (tx - current.current.x) * 0.1
      current.current.y += (ty - current.current.y) * 0.1
      const x = current.current.x
      const y = current.current.y

      if (stageRef.current) {
        stageRef.current.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`
      }

      // 瞳孔在眼眶内的最大位移（SVG 用户单位）
      const ox = x * 11
      const oy = y * 9
      if (irisLRef.current) irisLRef.current.setAttribute('transform', `translate(${ox} ${oy})`)
      if (irisRRef.current) irisRRef.current.setAttribute('transform', `translate(${ox} ${oy})`)

      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div className="bust" ref={sceneRef}>
      <div className="bust__scene">
        <div className="stage3d" ref={stageRef}>
          <div className="layer layer--shoulders">
            <Shoulders />
          </div>
          <div className="layer layer--backhair">
            <BackHair />
          </div>
          <div className="layer layer--face">
            <Face expr={expr} irisLRef={irisLRef} irisRRef={irisRRef} />
          </div>
          <div className="layer layer--fronthair">
            <FrontHair />
          </div>
        </div>
      </div>

      <div className="bust__caption" key={expr}>
        {expression.caption}
      </div>

      <div className="bust__controls" role="group" aria-label="切换表情">
        {expressions.map((e) => (
          <button
            key={e.id}
            className={`chip ${e.id === expr ? 'is-on' : ''}`}
            aria-pressed={e.id === expr}
            onClick={() => setExpr(e.id)}
          >
            {e.label}
          </button>
        ))}
      </div>

      <p className="bust__hint">把鼠标移到画面上，他会一直盯着你看 👀</p>
    </div>
  )
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

function getInitialGaze() {
  if (typeof window === 'undefined') return { x: 0, y: 0, provided: false }
  const q = new URLSearchParams(window.location.search)
  const gx = q.get('gx')
  const gy = q.get('gy')
  if (gx !== null && gy !== null) {
    return { x: clamp(parseFloat(gx) || 0, -1, 1), y: clamp(parseFloat(gy) || 0, -1, 1), provided: true }
  }
  return { x: 0, y: 0, provided: false }
}

/* ───────────── 图层：肩膀 / 脖子 ───────────── */
function Shoulders() {
  return (
    <svg className="layer__svg" viewBox="0 0 400 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x="176" y="312" width="48" height="74" rx="24" fill="#ffd9c0" />
      <path d="M24 480C24 398 100 364 200 364s176 34 176 116z" fill="#d9f2ef" />
      <path d="M150 364c14 32 86 32 100 0" fill="none" stroke="#bfe9e6" strokeWidth="3" />
    </svg>
  )
}

/* ───────────── 图层：后脑勺头发 ───────────── */
function BackHair() {
  return (
    <svg className="layer__svg" viewBox="0 0 400 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <ellipse cx="200" cy="180" rx="136" ry="138" fill="#2b2f3a" />
    </svg>
  )
}

/* ───────────── 图层：前发 / 刘海 ───────────── */
function FrontHair() {
  return (
    <svg className="layer__svg" viewBox="0 0 400 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path
        d="M84 178C86 104 138 74 200 74s114 30 116 104c-16-26-34-38-58-36-20 2-38 8-56 2-18 6-36-2-60 4-26 6-44 16-58 30z"
        fill="#2b2f3a"
      />
      <path d="M148 106c12-12 32-20 52-20" fill="none" stroke="#3d4351" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
    </svg>
  )
}

/* ───────────── 图层：脸 + 五官 ───────────── */
function Face({ expr, irisLRef, irisRRef }) {
  return (
    <svg className="layer__svg" viewBox="0 0 400 480" preserveAspectRatio="xMidYMid meet" role="img" aria-label="KiKi 的卡通形象">
      {/* 耳朵 */}
      <circle cx="82" cy="212" r="22" fill="#ffd9c0" />
      <circle cx="318" cy="212" r="22" fill="#ffd9c0" />
      <circle cx="82" cy="212" r="9" fill="#f2b79b" opacity="0.55" />
      <circle cx="318" cy="212" r="9" fill="#f2b79b" opacity="0.55" />

      {/* 脸 */}
      <ellipse cx="200" cy="206" rx="118" ry="126" fill="#ffd9c0" />

      {/* 腮红 */}
      <ellipse cx="118" cy="256" rx="20" ry="12" fill="#ff9e93" opacity="0.45" />
      <ellipse cx="282" cy="256" rx="20" ry="12" fill="#ff9e93" opacity="0.45" />

      <Brows expr={expr} />

      <Eye cx={155} irisRef={irisLRef} closed={false} />
      <Eye cx={245} irisRef={irisRRef} closed={expr === 'wink'} />

      {/* 鼻子 */}
      <path d="M200 240c-3 15 6 19 12 19" fill="none" stroke="#e6a98c" strokeWidth="5" strokeLinecap="round" />

      <Mouth expr={expr} />
    </svg>
  )
}

function Eye({ cx, cy = 222, irisRef, closed }) {
  if (closed) {
    return (
      <path
        d={`M${cx - 27} ${cy} q27 18 54 0`}
        fill="none"
        stroke="#2b2f3a"
        strokeWidth="7"
        strokeLinecap="round"
      />
    )
  }
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="31" ry="24" fill="#ffffff" stroke="#f0cdb9" strokeWidth="2" />
      <g ref={irisRef}>
        <circle cx={cx} cy={cy} r="14" fill="#5b463c" />
        <circle cx={cx} cy={cy} r="8" fill="#20180f" />
        <circle cx={cx - 5} cy={cy - 6} r="4" fill="#ffffff" opacity="0.9" />
      </g>
      {/* 上睫毛 */}
      <path
        d={`M${cx - 30} ${cy - 9} q30 -21 60 -2`}
        fill="none"
        stroke="#2b2f3a"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.4"
      />
      {/* 眼皮（眨眼用） */}
      <ellipse className="eyelid" cx={cx} cy={cy} rx="31" ry="24" fill="#ffd9c0" />
    </g>
  )
}

function Brows({ expr }) {
  const lift = expr === 'surprised' ? -15 : 0
  const rightLift = expr === 'curious' ? -12 : lift
  return (
    <g stroke="#2b2f3a" strokeWidth="6.5" strokeLinecap="round" fill="none" opacity="0.92">
      <path d={`M128 ${193 + lift} Q154 ${183 + lift} 182 ${190 + lift}`} />
      <path d={`M218 ${190 + rightLift} Q246 ${182 + rightLift} 272 ${193 + rightLift}`} />
    </g>
  )
}

function Mouth({ expr }) {
  if (expr === 'surprised') {
    return <ellipse cx="200" cy="288" rx="13" ry="17" fill="#c0564a" />
  }
  if (expr === 'curious') {
    return <ellipse cx="200" cy="288" rx="9" ry="11" fill="#c0564a" />
  }
  if (expr === 'wink') {
    return (
      <path d="M180 282q20 16 42-4" fill="none" stroke="#c0564a" strokeWidth="8" strokeLinecap="round" />
    )
  }
  return (
    <path d="M172 278Q200 308 228 278" fill="none" stroke="#c0564a" strokeWidth="8.5" strokeLinecap="round" />
  )
}
