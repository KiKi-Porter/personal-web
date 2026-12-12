import { useEffect, useRef } from 'react'

// Original 24 fps clip, indexed from zero. Up → left → down → right → up.
// Compress held poses and skip the blink at 118–121. Frames 174 and 21 match.
const keys = [
  [0, 21], [6, 37], [12, 48], [20, 55], [32, 58], [45, 60], [60, 62], [75, 64],
  [90, 73], [102, 83], [115, 90], [135, 96], [150, 98], [165, 100], [180, 108],
  [197, 116], [205, 117], [218, 122], [232, 123], [248, 125], [260, 128],
  [270, 138], [281, 145], [300, 148], [315, 150], [328, 152], [342, 159], [354, 166], [360, 174],
]
const url = i => `${import.meta.env.BASE_URL}gaze/${i}.webp`
const wrap = angle => ((angle % 360) + 360) % 360
const shortest = (from, to) => wrap(to - from + 180) - 180

function frameAt(angle) {
  const a = wrap(angle)
  const end = keys.findIndex(([degrees]) => degrees > a)
  const [startAngle, first] = keys[end - 1]
  const [endAngle, last] = keys[end]
  const t = (a - startAngle) / (endAngle - startAngle)
  if (first === 117) return t < 0.5 ? first : last
  return Math.round(first + (last - first) * t)
}

export default function EyesFollow() {
  const portrait = useRef(null)
  const image = useRef(null)
  useEffect(() => {
    const root = portrait.current
    const hero = root.closest('#home')
    const img = image.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cache = new Map()
    let angle = 0, target = null, previous = 0, raf = 0, wanted = 0, disposed = false
    let idleTimer
    let shown = null
    function show(frame, direction) {
      if (img.src !== frame.src) img.src = frame.src
      shown = direction
    }
    function load(i) {
      if (cache.has(i)) return cache.get(i)
      const frame = new Image()
      frame.onload = () => {
        if (!disposed && wanted === i) show(frame, angle)
      }
      frame.src = url(i)
      cache.set(i, frame)
      return frame
    }
    function draw() {
      wanted = frameAt(angle)
      const frame = load(wanted)
      // Use only already-loaded poses along the arc travelled, never past the target.
      if (frame.naturalWidth) show(frame, angle)
      else if (shown !== null) {
        const arc = shortest(shown, angle)
        for (let offset = 1; offset < Math.abs(arc); offset++) {
          const direction = wrap(angle - Math.sign(arc) * offset)
          const near = cache.get(frameAt(direction))
          if (near?.naturalWidth) {
            show(near, direction)
            break
          }
        }
      } else {
        const nearest = Math.round(angle / 45) * 45
        const preview = load(frameAt(nearest))
        if (preview.naturalWidth) show(preview, nearest)
      }
      root.classList.add('is-following')
    }
    function tick(time) {
      const dt = previous ? time - previous : 16
      previous = time
      const delta = shortest(angle, target)
      angle = wrap(angle + delta * (1 - Math.exp(-dt / 55)))
      if (Math.abs(delta) < 0.4) angle = target
      draw()
      raf = angle === target ? 0 : requestAnimationFrame(tick)
    }
    function reset() {
      clearTimeout(idleTimer)
      cancelAnimationFrame(raf)
      raf = 0
      target = null
      wanted = 0
      shown = null
      root.classList.remove('is-following')
    }
    function follow(event) {
      if (reduced.matches) return
      const bounds = hero.getBoundingClientRect()
      if (event.clientY < bounds.top || event.clientY > bounds.bottom) return reset()
      const rect = root.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height * 0.405)
      if (Math.hypot(dx, dy) < rect.height * 0.055) return reset()
      const next = wrap(Math.atan2(-dx, -dy) * 180 / Math.PI)
      if (target === null) angle = next
      target = next
      clearTimeout(idleTimer)
      idleTimer = setTimeout(reset, 1200)
      if (!raf) {
        previous = 0
        raf = requestAnimationFrame(tick)
      }
    }
    // Warm only the principal directions. Intermediate poses load on demand.
    const warm = setTimeout(() => {
      if (!reduced.matches) for (let a = 0; a < 360; a += 45) load(frameAt(a))
    }, 300)
    const release = e => { if (e.pointerType === 'touch') reset() }
    const events = { pointermove: follow, pointerdown: follow, pointerup: release, pointercancel: reset, blur: reset, resize: reset, scroll: reset }
    for (const [name, fn] of Object.entries(events)) window.addEventListener(name, fn, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    reduced.addEventListener('change', reset)
    return () => {
      disposed = true
      clearTimeout(warm)
      reset()
      for (const [name, fn] of Object.entries(events)) window.removeEventListener(name, fn)
      document.documentElement.removeEventListener('pointerleave', reset)
      reduced.removeEventListener('change', reset)
    }
  }, [])

  return (
    <div className="portrait" ref={portrait}>
      <img src={url(0)} alt="KiKi" fetchPriority="high" draggable="false" />
      <img className="portrait__pose" ref={image} src={url(0)} alt="" draggable="false" />
    </div>
  )
}
