import { useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Hobbies from './components/Hobbies.jsx'
import Now from './components/Now.jsx'
import Works from './components/Works.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // 访问计数：页面加载时上报一次（前端不显示）
  useEffect(() => {
    const api = import.meta.env.VITE_API_BASE || ''
    fetch(`${api}/api/visit`, { method: 'POST' }).catch(() => {})
  }, [])

  return (
    <>
      <div className="scrollbar" style={{ width: `${progress}%` }} aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <About />
        <Hobbies />
        <Now />
        <Works />
      </main>
      <Footer />
    </>
  )
}
