import React from 'react'

const S = ({ children, viewBox = '0 0 24 24', fill = 'none', stroke, ...rest }) => (
  <svg viewBox={viewBox} fill={fill} stroke={stroke} strokeWidth={stroke ? 1.8 : 0} {...rest}>
    {children}
  </svg>
)

const Python = () => (
  <S viewBox="0 0 24 24">
    <path fill="#3776AB" d="M11.9 1.5c-1.9 0-3.7.2-2.8 2.7l.9 2.4H7.4c-2 0-2.4 1.2-2.4 2.6v2.4h3.5v-1c0-1.3 1-2.3 2.3-2.3h3.6c1 0 1.9-.8 1.9-1.9V4.3c0-1.7-1.4-2.8-4.4-2.8zM8.9 3.1a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z" />
    <path fill="#FFD43B" d="M12.1 22.5c1.9 0 3.7-.2 2.8-2.7l-.9-2.4h2.6c2 0 2.4-1.2 2.4-2.6v-2.4h-3.5v1c0 1.3-1 2.3-2.3 2.3H9.7c-1 0-1.9.8-1.9 1.9v2.1c0 1.7 1.4 2.8 4.3 2.8zm3-1.6a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8z" />
  </S>
)

const Linux = () => (
  <S viewBox="0 0 24 24">
    <path fill="#111" d="M12 2c-2 0-3 1.6-3 3.7 0 1.3-.6 2.3-1.4 3.4C6.4 10.6 5.5 12.2 5.5 14c0 .7.1 1.3.4 1.9-.6.6-1 1.5-1 2.5 0 1.6 1.1 3 2.6 3.4.6.6 1.6 1 2.7 1h3.6c1.1 0 2.1-.4 2.7-1 1.5-.4 2.6-1.8 2.6-3.4 0-1-.4-1.9-1-2.5.3-.6.4-1.2.4-1.9 0-1.8-.9-3.4-2.1-4.9C14.6 8 14 7 14 5.7 14 3.6 13 2 12 2z" />
    <circle cx="10.3" cy="6" r="1" fill="#fff" />
    <circle cx="13.7" cy="6" r="1" fill="#fff" />
    <path d="M10 8.4c.6.5 3.4.5 4 0" stroke="#FFD43B" strokeWidth="1" fill="none" />
  </S>
)

const Generic = ({ color = '#0ea5a4' }) => (
  <S viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="7" fill={color} opacity="0.9" />
    <circle cx="12" cy="12" r="3" fill="#fff" opacity="0.85" />
  </S>
)

const ICONS = {
  py: Python,
  linux: Linux,
  diffusion: () => (
    <S viewBox="0 0 24 24" stroke="#0ea5a4">
      <circle cx="9" cy="9" r="2.4" /><circle cx="15" cy="15" r="2.4" />
      <path d="M11 11 13 13" />
    </S>
  ),
  flow: () => (
    <S viewBox="0 0 24 24" stroke="#6366f1">
      <path d="M3 8c3-3 6 3 9 0s6-3 9 0M3 16c3-3 6 3 9 0s6-3 9 0" />
    </S>
  ),
  transformer: () => (
    <S viewBox="0 0 24 24" stroke="#f59e0b">
      <path d="M12 3v18M4 7l16 10M20 7 4 17" />
    </S>
  ),
  codex: () => (
    <S viewBox="0 0 24 24" stroke="#10b981">
      <circle cx="12" cy="12" r="8" /><path d="M8 12h8M12 8v8" />
    </S>
  ),
  claude: () => (
    <S viewBox="0 0 24 24">
      <path fill="#D97757" d="M6 4h3l3 7 3-7h3l-4.5 9v6h-3v-6L6 4z" />
    </S>
  ),
  langchain: () => (
    <S viewBox="0 0 24 24" stroke="#1c3c3c">
      <path d="M7 8h4v4H7zM13 12h4v4h-4zM11 10l2 2" />
    </S>
  ),
  langgraph: () => (
    <S viewBox="0 0 24 24" stroke="#1c3c3c">
      <circle cx="6" cy="12" r="2.2" /><circle cx="18" cy="7" r="2.2" /><circle cx="18" cy="17" r="2.2" />
      <path d="M8 11 16 8M8 13l8 3" />
    </S>
  ),
}

export default function SkillIcon({ name }) {
  if (name === 'py') return <Python />
  if (name === 'linux') return <Linux />
  const Comp = ICONS[name]
  if (Comp) return <Comp />
  return <Generic />
}
