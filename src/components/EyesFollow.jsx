import { useEffect, useRef } from 'react'

const CLAMP = (v, a, b) => Math.min(b, Math.max(a, v))
const N = 241

// 角度(0=右,90=上,180=左,270=下) → 帧号（按源视频逐帧实测的方向）
const ANCHORS = [
  { a: 0, i: 150 },   // 右：#150 瞳孔明显偏画面右侧
  { a: 45, i: 170 },  // 右上：#160-170 偏右且上抬
  { a: 90, i: 30 },   // 上：#20-30 上抬、水平居中
  { a: 135, i: 45 },  // 左上：#40-50 上抬且偏画面左侧
  { a: 180, i: 80 },  // 左：#70-80 瞳孔明显偏画面左侧
  { a: 225, i: 105 }, // 左下：#100-110 偏左且略低
  { a: 270, i: 10 },  // 下：#10 瞳孔位置最低
  { a: 315, i: 135 }, // 右下：#130-140 偏右且略低
]
const urlOf = (base, i) => `${base}eyeframes/all/f${String(i).padStart(3, '0')}.webp`

function destFor(x, y) {
  const mag = Math.hypot(x, y)
  if (mag <= 0.15) return 0
  const ang = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
  let best = ANCHORS[0]
  let bd = 999
  for (const d of ANCHORS) {
    const diff = Math.abs(((ang - d.a + 540) % 360) - 180)
    if (diff < bd) {
      bd = diff
      best = d
    }
  }
  return best.i
}

export default function EyesFollow() {
  const wrapRef = useRef(null)
  const imgRef = useRef(null)

  useEffect(() => {
    const el = wrapRef.current
    const img = imgRef.current
    if (!el || !img) return
    const base = import.meta.env.BASE_URL
    const q = new URLSearchParams(window.location.search)
    const gxq = q.get('gx')
    const gyq = q.get('gy')

    for (let i = 0; i < N; i++) {
      const pre = new Image()
      pre.src = urlOf(base, i)
    }

    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    let lastMove = 0
    let forced = false
    let frame = 0
    let last = -1

    // 追视原点 = “两眼中心”（按 object-fit: cover 换算到视口）
    const eyeAnchor = () => {
      const r = img.getBoundingClientRect()
      const nw = img.naturalWidth || 800
      const nh = img.naturalHeight || 450
      const scale = Math.max(r.width / nw, r.height / nh)
      const dw = nw * scale
      const dh = nh * scale
      const ox = r.left + (r.width - dw) / 2
      const oy = r.top + (r.height - dh) / 2
      return { x: ox + dw * 0.5, y: oy + dh * 0.44 }
    }

    const applyPoint = (px, py) => {
      const a = eyeAnchor()
      const MAXR = 0.42 * Math.min(window.innerWidth, window.innerHeight) // 同一个半径，保持角度不变形
      let nx = (px - a.x) / MAXR
      let ny = -(py - a.y) / MAXR // 屏幕 y 向下 → 数学 y 向上
      const len = Math.hypot(nx, ny)
      if (len > 1) { nx /= len; ny /= len }
      target.x = nx
      target.y = ny
    }

    if (gxq !== null && gyq !== null) {
      target.x = CLAMP(parseFloat(gxq) || 0, -1, 1)
      target.y = CLAMP(-(parseFloat(gyq) || 0), -1, 1)
      cur.x = target.x; cur.y = target.y
      forced = true
      frame = destFor(cur.x, cur.y)
    } else if (q.get('px') !== null && q.get('py') !== null) {
      applyPoint(parseFloat(q.get('px')) || 0, parseFloat(q.get('py')) || 0)
      cur.x = target.x; cur.y = target.y
      forced = true
      frame = destFor(cur.x, cur.y)
    }

    const draw = (fr) => {
      const i = Math.max(0, Math.min(N - 1, Math.round(fr)))
      if (i !== last) {
        img.src = urlOf(base, i)
        last = i
      }
    }
    draw(frame)

    // 只有指针真的落在人物层可见矩形内才追视（离开即回到正视）
    const inHero = (e) => {
      const r = el.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) return false
      const visibleTop = Math.max(r.top, 0)
      const visibleBottom = Math.min(r.bottom, window.innerHeight)
      const visibleLeft = Math.max(r.left, 0)
      const visibleRight = Math.min(r.right, window.innerWidth)
      if (visibleBottom <= visibleTop || visibleRight <= visibleLeft) return false
      return (
        e.clientX >= visibleLeft &&
        e.clientX <= visibleRight &&
        e.clientY >= visibleTop &&
        e.clientY <= visibleBottom
      )
    }

    const onMove = (e) => {
      if (!inHero(e)) {
        lastMove = 0
        return
      }
      applyPoint(e.clientX, e.clientY)
      lastMove = performance.now()
    }

    const onLeave = () => {
      lastMove = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onLeave, { passive: true })
    window.addEventListener('pointerout', onLeave, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    let raf = 0
    const tick = (now) => {
      const heroVisible = el.getBoundingClientRect().bottom > 0
      const idle = !forced && (!heroVisible || now - lastMove > 1200)
      let tx = target.x, ty = target.y
      if (idle) { tx = 0; ty = 0 }
      cur.x += (tx - cur.x) * 0.2
      cur.y += (ty - cur.y) * 0.2

      const dest = idle ? 0 : destFor(cur.x, cur.y)
      const diff = dest - frame
      if (Math.abs(diff) < 0.6) frame = dest
      else frame += Math.sign(diff) * Math.min(Math.abs(diff), 6)
      draw(frame)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onLeave)
      window.removeEventListener('pointerout', onLeave)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <div className="hero-eyes-wrap" ref={wrapRef}>
      <div className="hero-char">
        <div className="hero-char__stage">
          <img className="hero-char__img" ref={imgRef} alt="KiKi" />
        </div>
      </div>
    </div>
  )
}
