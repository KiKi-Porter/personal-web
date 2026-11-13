import { useState } from 'react'
import CharacterModel from './CharacterModel.jsx'
import VoxelPortrait from './VoxelPortrait.jsx'
import EyesFollow from './EyesFollow.jsx'

const MODES = [
  { id: 'eyes', label: '视频眼神' },
  { id: 'pixel', label: '精细像素' },
  { id: 'real', label: '真实模型' },
]

export default function CharacterSwitcher() {
  const [mode, setMode] = useState('eyes')
  return (
    <div className="char-switch">
      <div className="char-switch__tabs" role="tablist" aria-label="角色风格切换">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            className={`char-switch__tab ${mode === m.id ? 'is-on' : ''}`}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === 'eyes' && <EyesFollow />}
      {mode === 'pixel' && <VoxelPortrait />}
      {mode === 'real' && <CharacterModel />}
    </div>
  )
}
