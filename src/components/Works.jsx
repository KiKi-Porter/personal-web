import { useEffect, useRef, useState } from 'react'
import SectionHeading from './SectionHeading.jsx'

const BASE = import.meta.env.BASE_URL
const LTR = [1, 2, 3, 4, 5, 6].map((i) => `${BASE}game/ltr/f${i}.svg`)
const RTL = [1, 2, 3, 4, 5, 6, 7].map((i) => `${BASE}game/rtl/f${i}.svg`)
const BOMBS = [1, 2, 3, 4, 5].map((i) => `${BASE}game/bomb/f${i}.svg`)
const TRASH = [1, 2, 3, 4, 5].map((i) => `${BASE}game/trash/f${i}.svg`)

const TOTAL = 40 // 秒
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const ALL_SVGS = [...LTR, ...RTL, ...BOMBS, ...TRASH]

export default function Works() {
  const areaRef = useRef(null)
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(TOTAL)
  const [running, setRunning] = useState(false)
  const [paused, setPaused] = useState(false)
  const [items, setItems] = useState([])
  const idRef = useRef(0)
  const timeRef = useRef(TOTAL)

  useEffect(() => { timeRef.current = time }, [time])

  // 预加载所有素材，避免游戏中出现空白破图
  useEffect(() => {
    ALL_SVGS.forEach((src) => { const im = new Image(); im.src = src })
  }, [])

  useEffect(() => {
    if (!running || paused) return undefined

    // 生成率随速度同步提高：速度快→生成更频繁，屏上数量保持稳定且更多。
    // 以基础间隔 620ms 为基准（比之前更密），再按当前速度因子反比缩放。
    const spawnGap = () => {
      const progress = (TOTAL - timeRef.current) / TOTAL
      const factor = 1 + progress * 2.07
      const base = 620 - progress * 180 // 基础略微加速 620→440
      return Math.max(180, Math.round(base / factor))
    }
    let spawnTimer
    const spawn = () => {
      const rect = areaRef.current?.getBoundingClientRect()
      if (rect) {
        const el = TOTAL - timeRef.current
        const r = Math.random()
        // 鱼约 67%，炸弹约 20%，垃圾约 13%（整体频率提升，三者都更多）
        let kind = 'fish'
        if (r < 0.20) kind = 'bomb'
        else if (r < 0.33) kind = 'trash'

        const fromLeft = Math.random() < 0.5 // 从左向右 or 从右向左
        const size = Math.round(
          kind === 'fish' ? 66 + Math.random() * 102 : 36 + Math.random() * 104,
        )
        const y = 16 + Math.random() * Math.max(16, rect.height - size - 32)

        let src
        if (kind === 'bomb') src = pick(BOMBS)
        else if (kind === 'trash') src = pick(TRASH)
        else src = fromLeft ? pick(LTR) : pick(RTL)

        setItems((list) => [
          ...list,
          {
            id: idRef.current++,
            kind,
            src,
            size,
            y,
            dir: fromLeft ? 1 : -1,
            x: fromLeft ? -size : rect.width,
            speed: 82 + Math.random() * 68,
          },
        ])
      }
      spawnTimer = setTimeout(spawn, spawnGap())
    }
    spawnTimer = setTimeout(spawn, 450)

    let raf = 0
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const rect = areaRef.current?.getBoundingClientRect()
      // 最大速度下调 20%：从基础 1 匀速线性升到约 3.07
      const factor = 1 + ((TOTAL - timeRef.current) / TOTAL) * 2.07
      setItems((list) =>
        list
          .map((it) => ({ ...it, x: it.x + it.dir * it.speed * factor * dt }))
          .filter((it) =>
            rect
              ? it.dir > 0
                ? it.x < rect.width + it.size
                : it.x > -it.size
              : true,
          ),
      )
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      clearTimeout(spawnTimer)
      cancelAnimationFrame(raf)
    }
  }, [running, paused])

  useEffect(() => {
    if (!running || paused) return undefined
    if (time <= 0) { setRunning(false); return undefined }
    const t = setTimeout(() => setTime((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [running, paused, time])

  const start = () => {
    setScore(0); setTime(TOTAL); setItems([]); setPaused(false); setRunning(true)
  }
  const pause = () => setPaused((p) => !p)

  const hit = (it) => {
    if (!running || paused) return
    if (it.kind === 'bomb') setScore((s) => s - 1)
    else if (it.kind === 'fish') setScore((s) => s + 1)
    // trash：不加不减，仅移除
    setItems((list) => list.filter((x) => x.id !== it.id))
  }

  return (
    <section id="works" className="section section--tint fishgame">
      <div className="container">
        <SectionHeading
          eyebrow="Play"
          title="摸会儿🐟吧"
          desc="点鱼加分，点炸弹扣分，别点垃圾。左右两边都会冒出来，40 秒看你能摸几条。"
        />

        <div className="game card">
          <div className="game__hud">
            <span className="game__score">🐟 <strong>{score}</strong></span>
            <span className="game__time">{running ? `⏱ ${time}s` : '准备中'}</span>
          </div>

          <div className={`game__pond ${running && !paused ? 'is-playing' : ''}`} ref={areaRef}>
            <div className="game__water" aria-hidden="true" />
            {items.map((it) => (
              <button
                key={it.id}
                className={`game__item game__item--${it.kind}`}
                style={{ left: it.x, top: it.y, width: it.size, height: it.size }}
                onClick={() => hit(it)}
                aria-label={it.kind}
              >
                <img src={it.src} alt="" draggable="false" />
              </button>
            ))}

            {!running && (
              <div className="game__overlay">
                <p className="game__title">
                  {time <= 0 ? `摸鱼结束！一共摸到 ${score} 条 🐟` : '准备好了吗？'}
                </p>
                <button className="game__btn" onClick={start}>
                  {time <= 0 ? '再摸一会儿' : '开始摸鱼'}
                </button>
              </div>
            )}
            {running && paused && (
              <div className="game__overlay">
                <p className="game__title">⏸ 暂停中</p>
                <button className="game__btn" onClick={pause}>继续</button>
              </div>
            )}
          </div>

          <div className="game__controls">
            <button className="game__btn game__btn--sm" onClick={pause} disabled={!running}>
              {paused ? '▶ 继续' : '⏸ 暂停'}
            </button>
            <button className="game__btn game__btn--sm game__btn--ghost" onClick={start}>
              ↻ 重新开始
            </button>
          </div>

          <p className="game__hint">🐟 +1 · 💣 -1 · 🗑️ 不加不减 · 40 秒</p>
        </div>
      </div>
    </section>
  )
}
