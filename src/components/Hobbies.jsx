import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './MusicPlayer.css'
import { hobbies } from '../content.js'
import SectionHeading from './SectionHeading.jsx'
import HobbyDesk from './HobbyDesk.jsx'

export default function Hobbies() {
  const [openId, setOpenId] = useState(null)
  const [origin, setOrigin] = useState(null)
  const hobby = hobbies.find((entry) => entry.id === openId)

  const tracks = hobbies.find((entry) => entry.id === 'music').items
  const audioRef = useRef(null)
  const [trackIndex, setTrackIndex] = useState(null)
  const [paused, setPaused] = useState(true)
  const [progress, setProgress] = useState(0)
  const [miniVisible, setMiniVisible] = useState(false)
  const [playError, setPlayError] = useState(false)
  const playRequest = useRef(0)

  function playSong(index) {
    const audio = audioRef.current
    const request = ++playRequest.current
    const src = assetUrl(tracks[index].audio)
    setPlayError(false)
    if (audio.getAttribute('src') !== src) {
      audio.src = src
      setTrackIndex(index)
      setProgress(0)
    } else if (!audio.paused) {
      audio.pause()
      return
    }
    audio.play().catch((error) => {
      if (request === playRequest.current && error.name !== 'AbortError') setPlayError(true)
    })
  }

  const open = (id, el) => {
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
    setOpenId(id)
  }

  useEffect(() => {
    if (openId === null) return undefined
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [openId])

  return (
    <section id="hobbies" className="section section--tint">
      <div className="container">
        <SectionHeading
          eyebrow="Hobbies"
          title="兴趣爱好"
          desc="工作之外，把时间花在这些地方。"
        />

        <HobbyDesk hobbies={hobbies} onOpen={open} />
      </div>

      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => { setPaused(false); setMiniVisible(true); setPlayError(false) }}
        onPause={() => setPaused(true)}
        onEnded={() => setPaused(true)}
        onError={() => { setPaused(true); setPlayError(true) }}
        onTimeUpdate={({ currentTarget: audio }) => {
          setProgress(audio.duration > 0 ? 100 * audio.currentTime / audio.duration : 0)
        }}
      />
      {miniVisible && trackIndex !== null && openId !== 'music' && createPortal(
        <DraggableMiniPlayer>
          <img src={assetUrl(tracks[trackIndex].cover)} alt="" draggable="false" />
          <div className="music-mini__body">
            <strong aria-live="polite">{tracks[trackIndex].title}</strong>
            <div className="music-mini__controls">
              <button type="button" aria-label="上一首" onClick={() => playSong((trackIndex + tracks.length - 1) % tracks.length)}>◀◀</button>
              <button type="button" aria-label={paused ? '继续播放' : '暂停'} onClick={() => playSong(trackIndex)}>{paused ? '▶' : '❚❚'}</button>
              <button type="button" aria-label="下一首" onClick={() => playSong((trackIndex + 1) % tracks.length)}>▶▶</button>
            </div>
          </div>
          {paused && <button type="button" className="music-mini__close" aria-label="关闭迷你播放器" onClick={() => setMiniVisible(false)}>×</button>}
          <div className="music-mini__progress" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
          {playError && <small role="status">播放失败，请重试</small>}
        </DraggableMiniPlayer>, document.body
      )}
      {hobby && (
        <BookReader
          hobby={hobby}
          origin={origin}
          playing={paused ? null : trackIndex}
          trackIndex={trackIndex}
          progress={progress}
          playSong={playSong}
          playError={playError}
          onClose={() => setOpenId(null)}
        />
      )}
    </section>
  )
}

function DraggableMiniPlayer({ children }) {
  const panel = useRef(null)
  const drag = useRef(null)
  const [position, setPosition] = useState(null)

  function constrain(x, y) {
    const { width, height } = panel.current.getBoundingClientRect()
    return {
      left: Math.max(0, Math.min(x, document.documentElement.clientWidth - width)),
      top: Math.max(0, Math.min(y, window.innerHeight - height)),
    }
  }

  useEffect(() => {
    const resize = () => setPosition((current) => current && constrain(current.left, current.top))
    const observer = new ResizeObserver(resize)
    observer.observe(panel.current)
    window.addEventListener('resize', resize)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [])

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return
    const { left, top } = panel.current.getBoundingClientRect()
    drag.current = { id: event.pointerId, x: event.clientX - left, y: event.clientY - top }
    panel.current.setPointerCapture(event.pointerId)
  }

  function move(event) {
    if (event.pointerId !== drag.current?.id) return
    setPosition(constrain(event.clientX - drag.current.x, event.clientY - drag.current.y))
  }

  return (
    <aside ref={panel} className="music-mini" aria-label="迷你音乐播放器"
      style={position && { ...position, right: 'auto', bottom: 'auto' }}
      onPointerDown={startDrag} onPointerMove={move}
      onLostPointerCapture={() => { drag.current = null }}>
      {children}
    </aside>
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

function BookReader({ hobby, origin, onClose, playing, trackIndex, progress, playSong, playError }) {
  const [closing, setClosing] = useState(false)
  const [viewer, setViewer] = useState(null)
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

  const close = () => {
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
            {isMusic && playError && <small role="status">播放失败，请重试</small>}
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
                        aria-label={`${playing === i ? '暂停' : '播放'} ${it.title}`}
                      >
                        {playing === i ? '❚❚' : '▶'}
                      </button>
                      <div className={`photo__progress ${trackIndex === i ? 'is-active' : ''}`}>
                        <div
                          className="photo__progressBar"
                          style={{ width: trackIndex === i ? `${progress}%` : '0%' }}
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
