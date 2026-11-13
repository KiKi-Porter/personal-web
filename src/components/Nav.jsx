import { useEffect, useState } from 'react'
import { site, profile } from '../content.js'
import MessageBoard from './MessageBoard.jsx'

export default function Nav() {
  const base = import.meta.env.BASE_URL
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [boardOpen, setBoardOpen] = useState(false)

  const copyEmail = async () => {
    const email = profile.email
    try {
      await navigator.clipboard.writeText(email)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = email
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try { document.execCommand('copy') } catch { /* ignore */ }
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = site.nav
      .map((n) => document.getElementById(n.id))
      .filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav__inner container">
        <a className="brand" href="#home" onClick={(e) => go(e, 'home')} aria-label="回到首页">
          <img className="brand__logo" src={`${base}logo.png`} alt="KiKi" />
        </a>

        <nav className={`nav__links ${open ? 'is-open' : ''}`} aria-label="主导航">
          {site.nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={active === n.id ? 'is-active' : ''}
              onClick={(e) => go(e, n.id)}
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button type="button" className="btn btn--ghost btn--sm nav__board" onClick={() => setBoardOpen(true)}>
            留言板
          </button>
          <button type="button" className="btn btn--ghost btn--sm nav__contact" onClick={copyEmail}>
            {copied ? '已复制邮箱 ✓' : '联系我'}
          </button>
          <button
            className="nav__toggle"
            aria-label="展开菜单"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <MessageBoard open={boardOpen} onClose={() => setBoardOpen(false)} />
    </header>
  )
}
