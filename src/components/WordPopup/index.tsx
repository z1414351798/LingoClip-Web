import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookmarkPlus, X, Volume2 } from 'lucide-react'
import type { Subtitle } from '../../types'
import { useIsMobile } from '../../hooks/useIsMobile'

interface Props {
  word: string
  subtitle: Subtitle
  x: number
  y: number
  onClose: () => void
  onSave?: (word: string, definition?: string) => void
}

interface Definition {
  phonetic?: string
  meanings: Array<{
    partOfSpeech: string
    definitions: Array<{ definition: string; example?: string }>
  }>
}

export default function WordPopup({ word, subtitle, x, y, onClose, onSave }: Props) {
  const isMobile = useIsMobile()
  const [def, setDef] = useState<Definition | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true); setError(''); setDef(null)
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data[0]) setDef({ phonetic: data[0].phonetic, meanings: data[0].meanings })
        else setError('Definition not found')
      })
      .catch(() => setError('Could not load definition'))
      .finally(() => setLoading(false))
  }, [word])

  const speak = () => {
    const u = new SpeechSynthesisUtterance(word)
    u.lang = 'en-US'
    speechSynthesis.speak(u)
  }

  const content = (
    <div className="p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-white font-bold text-xl">{word}</h3>
          {def?.phonetic && <span className="text-slate-500 text-sm">{def.phonetic}</span>}
        </div>
        <div className="flex gap-1">
          <button onClick={speak} className="btn-ghost p-1.5" title="Pronounce">
            <Volume2 size={15} />
          </button>
          {onSave && (
            <button
              onClick={() => onSave(word, def?.meanings[0]?.definitions[0]?.definition)}
              className="btn-ghost p-1.5 text-brand-400"
              title="Save word"
            >
              <BookmarkPlus size={15} />
            </button>
          )}
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={15} /></button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-500 text-sm py-2">
          <div className="w-4 h-4 border border-slate-500 border-t-transparent rounded-full animate-spin" />
          Looking up…
        </div>
      )}
      {error && <p className="text-slate-500 text-sm">{error}</p>}
      {def && !loading && (
        <div className="space-y-3 max-h-52 overflow-y-auto">
          {def.meanings.slice(0, 2).map((m, i) => (
            <div key={i}>
              <span className="text-brand-400 text-xs font-semibold uppercase tracking-wide">{m.partOfSpeech}</span>
              {m.definitions.slice(0, 2).map((d, j) => (
                <div key={j} className="mt-1">
                  <p className="text-slate-200 text-sm">{d.definition}</p>
                  {d.example && <p className="text-slate-500 text-xs italic mt-0.5">"{d.example}"</p>}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 pt-3 border-t border-surface-600">
        <p className="text-slate-600 text-xs italic line-clamp-2">"{subtitle.text}"</p>
      </div>
    </div>
  )

  if (isMobile) {
    // Bottom sheet on mobile
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-end" onClick={onClose}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50"
        />
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', stiffness: 400, damping: 40 }}
          className="relative bg-surface-800 border-t border-surface-600 rounded-t-2xl w-full safe-bottom"
          onClick={e => e.stopPropagation()}
          style={{ maxHeight: '70vh', overflowY: 'auto' }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-surface-600" />
          </div>
          {content}
        </motion.div>
      </div>
    )
  }

  // Floating popup on desktop
  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(x, window.innerWidth - 340),
    top: y > window.innerHeight / 2 ? y - 290 : y + 28,
    zIndex: 1000,
    width: 320,
  }

  return (
    <motion.div
      style={style}
      initial={{ opacity: 0, scale: 0.92, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.15 }}
      className="card shadow-2xl shadow-black/60 border-surface-500"
      onClick={e => e.stopPropagation()}
    >
      {content}
    </motion.div>
  )
}
