import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// 后端地址：部署到云服务器后改成你的公网地址，例如 https://api.example.com
const API_BASE = import.meta.env.VITE_API_BASE || ''

export default function MessageBoard({ open, onClose }) {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('')
  const listRef = useRef(null)

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [open, messages])

  useEffect(() => {
    if (open) {
      const onKey = (e) => { if (e.key === 'Escape') onClose() }
      document.body.style.overflow = 'hidden'
      window.addEventListener('keydown', onKey)
      return () => {
        document.body.style.overflow = ''
        window.removeEventListener('keydown', onKey)
      }
    }
  }, [open, onClose])

  if (!open) return null

  const send = async () => {
    const value = text.trim()
    if (!value || status === 'sending') return

    setStatus('sending')
    setErrorMsg('')

    try {
      const res = await fetch(`${API_BASE}/api/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: value, replyEmail: email.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.ok) {
        setMessages((m) => [
          ...m,
          { id: Date.now(), text: value, self: true },
        ])
        setText('')
        setEmail('')
        setStatus('sent')
        setTimeout(() => setStatus('idle'), 2200)
      } else {
        setStatus('error')
        setErrorMsg(data.error || '发送失败，请稍后再试')
      }
    } catch {
      setStatus('error')
      setErrorMsg('网络异常，留言未发送')
    }
  }

  return createPortal(
    <div className="mb-modal" role="dialog" aria-modal="true" aria-label="留言板" onClick={onClose}>
      <div className="mb-phone" onClick={(e) => e.stopPropagation()}>
        <div className="mb-phone__notch" aria-hidden="true" />
        <div className="mb">
          <header className="mb__head">
            <div className="mb__avatar" aria-hidden="true">🐟</div>
            <div className="mb__headText">
              <h3 className="mb__title">给 KiKi 留言</h3>
              <p className="mb__sub">发邮件给 KiKi，想被回复就留下邮箱～</p>
            </div>
            <button className="mb__close" onClick={onClose} aria-label="关闭">×</button>
          </header>

          <div className="mb__list" ref={listRef}>
            {messages.length === 0 ? (
              <div className="mb__empty">
                <p>还没有留言</p>
                <p className="mb__emptyHint">说点什么吧，比如“今天摸鱼了吗？”</p>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`mb__msg ${m.self ? 'is-self' : 'is-other'}`}>
                  <div className="mb__bubble">{m.text}</div>
                </div>
              ))
            )}

            {status === 'sent' && (
              <div className="mb__msg is-other">
                <div className="mb__bubble mb__bubble--ok">✅ 留言已发送到 KiKi 的邮箱</div>
              </div>
            )}
            {status === 'error' && (
              <div className="mb__msg is-other">
                <div className="mb__bubble mb__bubble--err">⚠️ {errorMsg}</div>
              </div>
            )}
          </div>

          <form
            className="mb__input"
            onSubmit={(e) => { e.preventDefault(); send() }}
          >
            <input
              type="email"
              className="mb__field mb__field--email"
              placeholder="想收到回复？留下邮箱（可选）"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={120}
            />
            <div className="mb__inputRow">
              <input
                type="text"
                className="mb__field"
                placeholder="输入留言…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={500}
                autoFocus
              />
              <button type="submit" className="mb__send" disabled={!text.trim() || status === 'sending'}>
                {status === 'sending' ? '发送中' : '发送'}
              </button>
            </div>
          </form>
          <p className="mb__note">留言会发送到 KiKi 的邮箱，留了邮箱就能收到回复。</p>
        </div>
      </div>
    </div>,
    document.body,
  )
}
