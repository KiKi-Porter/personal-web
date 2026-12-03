import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/**
 * 留言板 —— 静态站点方案（无需自建后端）。
 *
 * 通过 Web3Forms 免费表单服务，把留言直接发送到站主邮箱。
 * 配置方式：在 https://web3forms.com 用你的收件邮箱免费获取一个 Access Key，
 * 然后二选一：
 *   1) 在项目根目录建 .env.local，写 VITE_WEB3FORMS_KEY=你的key
 *   2) 或直接改下面 DEFAULT_KEY 的默认值
 * 留空时会在控制台提示未配置，发送会失败。
 */
const DEFAULT_KEY = '' // 例：'a1b2c3d4-....'
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || DEFAULT_KEY
const ENDPOINT = 'https://api.web3forms.com/submit'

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

    if (!WEB3FORMS_KEY) {
      setStatus('error')
      setErrorMsg('留言服务尚未配置（缺少 Web3Forms Access Key）')
      return
    }

    setStatus('sending')
    setErrorMsg('')

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: '【网站留言】访客留言',
          from_name: 'KiKi 个人网站留言板',
          message: value,
          // 若访客留了邮箱，一并在通知里带上，方便直接回复
          reply_email: email.trim() || '（未留邮箱，无法回复）',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.success) {
        setMessages((m) => [...m, { id: Date.now(), text: value, self: true }])
        setText('')
        setEmail('')
        setStatus('sent')
        setTimeout(() => setStatus('idle'), 2200)
      } else {
        setStatus('error')
        setErrorMsg(data.message || '发送失败，请稍后再试')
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
