import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { hobbies } from '../content.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

export default function Hobbies() {
  const [openIndex, setOpenIndex] = useState(null)
  const [origin, setOrigin] = useState(null)
  const hobby = openIndex === null ? null : hobbies[openIndex]

  const open = (i, el) => {
    if (el) {
      const r = el.getBoundingClientRect()
      setOrigin({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
      })
    }
    setOpenIndex(i)
  }

  useEffect(() => {
    if (openIndex === null) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenIndex(null)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [openIndex])

  return (
    <section id="hobbies" className="section section--tint">
      <div className="container">
        <SectionHeading
          eyebrow="Hobbies"
          title="兴趣爱好"
          desc="工作之外，把时间花在这些地方。"
        />

        <div className={`shelf ${openIndex !== null ? 'is-reading' : ''}`}>
          <div className="shelf__books">
            {hobbies.map((h, i) => (
              <Reveal key={h.title} delay={i * 70}>
                <button
                  type="button"
                  className={`bookcover bookcover--${h.coverTheme || 'teal'} ${openIndex !== null && openIndex !== i ? 'is-dimmed' : ''} ${openIndex === i ? 'is-picked' : ''}`}
                  onClick={(e) => open(i, e.currentTarget)}
                  aria-label={`翻开《${h.title}》`}
                >
                  <span className="bookcover__spine" aria-hidden="true" />
                  <span className="bookcover__frame">
                    <span className="bookcover__icon" aria-hidden="true">{h.icon}</span>
                    <span className="bookcover__title">{h.title}</span>
                    <span className="bookcover__rule" aria-hidden="true" />
                    <span className="bookcover__sub">{h.desc}</span>
                  </span>
                  <span className="bookcover__hint" aria-hidden="true">翻开 →</span>
                </button>
              </Reveal>
            ))}
          </div>
          <div className="shelf__plank" aria-hidden="true" />
        </div>
      </div>

      {hobby && (
        <BookReader
          hobby={hobby}
          origin={origin}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  )
}

function assetUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  // 逐段编码：保留目录分隔符，但把文件名中的空格、+、&、括号等特殊字符正确编码，
  // 否则浏览器请求会 404（例如 & 会被当成参数分隔、+ 会被解码成空格）。
  const encoded = path
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')
  return `${import.meta.env.BASE_URL}hobbies/${encoded}`
}

// 均匀又随机地分布角度（伪随机但每张不同、范围 ±12°）
function tilt(i, total) {
  const table = [-11, 7, -6, 12, -9, 4, -13, 9, -3, 11, -8, 6]
  return table[i % table.length]
}

function BookReader({ hobby, origin, onClose }) {
  const [closing, setClosing] = useState(false)
  const [viewer, setViewer] = useState(null)
  const [playing, setPlaying] = useState(null)
  const [progress, setProgress] = useState(0)
  const audioRef = useRef(null)
  const stageRef = useRef(null)

  const canZoomClick = hobby.title === '相册' || hobby.title === '电竞' || hobby.title === '运动'
  const isMusic = hobby.type === 'album'

  const winWidth = Math.min(window.innerWidth * 0.6, 980)
  const winHeight = Math.min(window.innerHeight * 0.6, 604)

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el || !origin) return
    el.style.left = `${origin.cx}px`
    el.style.top = `${origin.cy}px`
    el.style.width = `${origin.width}px`
    el.style.height = `${origin.height}px`
    el.style.opacity = '1'
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.left = '50%'
        el.style.top = '50%'
        el.style.width = `${winWidth}px`
        el.style.height = `${winHeight}px`
      })
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (viewer !== null) setViewer(null)
        else close()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => () => { if (audioRef.current) audioRef.current.pause() }, [])

  const close = () => {
    if (audioRef.current) audioRef.current.pause()
    const el = stageRef.current
    setClosing(true)
    if (el) {
      el.style.left = `${origin?.cx ?? window.innerWidth / 2}px`
      el.style.top = `${origin?.cy ?? window.innerHeight / 2}px`
      el.style.width = `${origin?.width ?? 120}px`
      el.style.height = `${origin?.height ?? 160}px`
      el.style.opacity = '0'
    }
    window.setTimeout(onClose, 460)
  }

  const playSong = (idx) => {
    const item = hobby.items[idx]
    if (!audioRef.current) audioRef.current = new Audio()
    const a = audioRef.current
    if (playing === idx) {
      a.pause()
      setPlaying(null)
      return
    }
    a.src = assetUrl(item.audio)
    a.currentTime = 0
    setProgress(0)
    a.ontimeupdate = () => {
      if (a.duration) setProgress(Math.min(100, (a.currentTime / a.duration) * 100))
    }
    a.play().catch(() => {})
    setPlaying(idx)
    a.onended = () => { setPlaying(null); setProgress(0) }
  }

  return (
    <div className="br-modal" onClick={close}>
      <div
        ref={stageRef}
        className={`br-stage ${closing ? 'is-closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`br-window board--${hobby.coverTheme || 'teal'}`}>
          <header className="br-head">
            <span className="br-head__icon" aria-hidden="true">{hobby.icon}</span>
            <h3 className="br-head__title">{hobby.title}</h3>
            {hobby.desc && <span className="br-head__desc">{hobby.desc}</span>}
          </header>

          <div className={`photo-stage photo-stage--${hobby.items.length}`}>
            {hobby.items.map((it, i) => {
              const deg = tilt(i, hobby.items.length)
              const style = { '--rot': `${deg}deg`, '--delay': `${i * 40}ms` }
              return (
                <figure className={`photo ${isMusic ? 'photo--disc' : ''}`} key={i} style={style}>
                  {isMusic ? (
                    <>
                      <div
                        className={`photo__disc ${playing === i ? 'is-spinning' : ''}`}
                        onClick={() => playSong(i)}
                      >
                        <img className="photo__img" src={assetUrl(it.cover)} alt="" loading="lazy" draggable="false" />
                      </div>
                      <button
                        type="button"
                        className={`photo__play ${playing === i ? 'is-playing' : ''}`}
                        onClick={(e) => { e.stopPropagation(); playSong(i) }}
                        aria-label="播放"
                      >
                        {playing === i ? '❚❚' : '▶'}
                      </button>
                      <div className={`photo__progress ${playing === i ? 'is-active' : ''}`}>
                        <div
                          className="photo__progressBar"
                          style={{ width: playing === i ? `${progress}%` : '0%' }}
                        />
                      </div>
                    </>
                  ) : (
                    <img
                      className="photo__img"
                      src={assetUrl(it.cover)}
                      alt=""
                      loading="lazy"
                      draggable="false"
                      onClick={() => {
                        if (canZoomClick) setViewer(i)
                      }}
                    />
                  )}
                </figure>
              )
            })}
          </div>

          <button className="br-close" onClick={(e) => { e.stopPropagation(); close() }} aria-label="关闭">✕</button>
        </div>
      </div>

      {viewer !== null && (
        <div className="photo-viewer" onClick={(e) => { e.stopPropagation(); setViewer(null) }}>
          <img src={assetUrl(hobby.items[viewer].cover)} alt="" />
        </div>
      )}
    </div>
  )
}

function PageFace({ hobby, item, side }) {
  if (!item) {
    return <div className="bk-empty" />
  }
  if (hobby.type === 'photo') {
    return (
      <div className="bk-photoWrap">
        <Slot label="照片" src={item.cover} />
      </div>
    )
  }
  if (hobby.type === 'album') {
    return (
      <div className="bk-media">
        <Slot label="专辑封面" src={item.cover} rounded />
        <div className="bk-meta">
          <h3 className="bk-title">{item.title}</h3>
          <p className="bk-desc">{item.desc}</p>
          <button type="button" className="bk-play" aria-label={`播放 ${item.title}`}>
            <span aria-hidden="true">▶</span> 播放
          </button>
        </div>
      </div>
    )
  }
  return (
    <div className="bk-media">
      <Slot label="作品封面" src={item.cover} rounded />
      <div className="bk-meta">
        <h3 className="bk-title">{item.title}</h3>
        <p className="bk-desc">{item.desc}</p>
      </div>
    </div>
  )
}

function EmptyPage({ label }) {
  return (
    <div className="bk-photoWrap">
      <div className="bk-slot bk-slot--blank">
        <span className="bk-slot__ph">
          <span className="bk-slot__icon" aria-hidden="true">✎</span>
          {label}位置 · 待填充
        </span>
      </div>
    </div>
  )
}

function Slot({ label, src, rounded }) {
  return (
    <div className={`bk-slot ${rounded ? 'bk-slot--rounded' : ''}`}>
      {src ? (
        <img src={src} alt={label} />
      ) : (
        <span className="bk-slot__ph">
          <span className="bk-slot__icon" aria-hidden="true">🖼️</span>
          {label}
        </span>
      )}
    </div>
  )
}
