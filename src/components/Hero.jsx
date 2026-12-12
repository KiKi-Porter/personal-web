import { profile } from '../content.js'
import EyesFollow from './EyesFollow.jsx'
import GlowCursor from './GlowCursor.jsx'
import './Hero.css'

export default function Hero() {
  return (
    <section id="home" className="intro-scene" aria-labelledby="intro-name">
      <EyesFollow />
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
      <div className="intro-scene__inner">
        <div className="intro-scene__title">
          <p>{profile.greeting}, I AM</p>
          <h1 id="intro-name">{profile.name}<span>.</span></h1>
        </div>
        <div className="intro-scene__copy">
          <figure>
            <blockquote>{profile.poem.map(line => <p key={line}>{line}</p>)}</blockquote>
            <figcaption>{profile.quoteAuthor}</figcaption>
          </figure>
          <div className="intro-scene__links">
            <a className="btn" href="#works">看看我的作品 <span aria-hidden="true">↓</span></a>
            <a href={`mailto:${profile.email}`}>打个招呼 ↗</a>
          </div>
        </div>
        <div className="intro-scene__foot">
          {profile.socials.map(s => <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
          <a href="#about">关于我 ↓</a>
        </div>
      </div>
    </section>
  )
}
