import { profile } from '../content.js'
import EyesFollow from './EyesFollow.jsx'
import GlowCursor from './GlowCursor.jsx'

export default function Hero() {
  return (
    <section id="home" className="hero-full">
      {/* 人物：纯净眼神追视 */}
      <div className="hero-character">
        <EyesFollow />
      </div>

      {/* 鼠标光迹 */}
      <GlowCursor
        className="hero-glow"
        color="#00c2ff"
        secondaryColor="#3b6cff"
        intensity={1.45}
        trailWidth={4.5}
        linger={1.15}
        glow={1.05}
        hotspot={0.7}
        followSpeed={0.68}
        grain={0}
        clickBurst
        quality="high"
        theme="light"
      />

      <div className="hero-full__grid">
        {/* 左：主文案 */}
        <div className="hero-full__copy">
          <p className="hero__hi hero__hi--caps">
            <span className="wave">👋</span> {profile.greeting}
            <span className="hero__hi-sub">I AM</span>
          </p>
          <h1 className="hero__name">
            {profile.name}
            <span className="hero__dot">.</span>
          </h1>
          <figure className="hero__poem">
            <blockquote className="hero__poem-lines">
              {profile.poem.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </blockquote>
            <figcaption className="hero__poem-author">{profile.quoteAuthor}</figcaption>
          </figure>
          <div className="hero__cta">
            <a className="btn" href="#works" onClick={(e) => smooth(e, 'works')}>
              看看我的作品
            </a>
            <a className="btn btn--ghost" href={`mailto:${profile.email}`}>
              打个招呼
            </a>
          </div>
          <ul className="hero__socials">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                  <span aria-hidden="true"> ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function smooth(e, id) {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
