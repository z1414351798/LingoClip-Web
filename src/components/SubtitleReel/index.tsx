import { useRef, useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { Subtitle } from '../../types'
import clsx from 'clsx'
import WordPopup from '../WordPopup'
import { Repeat, BookmarkPlus } from 'lucide-react'

interface Props {
  subtitles: Subtitle[]
  currentTimeMs: number
  onSeek: (ms: number) => void
  onSaveWord?: (word: string, subtitle: Subtitle, definition?: string) => void
  onReplay?: (subtitleId: number) => void
  showTranslation?: boolean
}

interface WordPopupState {
  word: string
  x: number
  y: number
  subtitle: Subtitle
}

function findActiveIndex(subtitles: Subtitle[], timeMs: number): number {
  for (let i = subtitles.length - 1; i >= 0; i--) {
    if (timeMs >= subtitles[i].startMs) return i
  }
  return -1
}

export default function SubtitleReel({ subtitles, currentTimeMs, onSeek, onSaveWord, onReplay, showTranslation = false }: Props) {
  const [activeIdx, setActiveIdx] = useState(-1)
  const [popup, setPopup] = useState<WordPopupState | null>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map())

  useEffect(() => {
    setActiveIdx(findActiveIndex(subtitles, currentTimeMs))
  }, [currentTimeMs, subtitles])

  useEffect(() => {
    if (activeIdx < 0) return
    const el = itemRefs.current.get(activeIdx)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [activeIdx])

  const handleWordClick = useCallback(
    (e: React.MouseEvent, word: string, subtitle: Subtitle) => {
      e.stopPropagation()
      const clean = word.replace(/[^a-zA-Z'-]/g, '').toLowerCase()
      if (!clean) return
      const rect = (e.target as HTMLElement).getBoundingClientRect()
      setPopup({ word: clean, x: rect.left, y: rect.top, subtitle })
    },
    []
  )

  const renderWords = useCallback(
    (sub: Subtitle, isActive: boolean) => {
      return sub.text.split(/(\s+)/).map((token, i) => {
        if (/^\s+$/.test(token)) return <span key={i}>{token}</span>
        return (
          <span
            key={i}
            className={clsx('subtitle-word', isActive && 'hover:bg-brand-500/30')}
            onClick={(e) => handleWordClick(e, token, sub)}
          >
            {token}
          </span>
        )
      })
    },
    [handleWordClick]
  )

  return (
    <div
      ref={containerRef}
      className="relative h-full overflow-y-auto overflow-x-hidden py-8 px-4 scroll-smooth"
      style={{
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 80%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 80%, transparent 100%)',
      }}
      onClick={() => setPopup(null)}
    >
      {subtitles.length === 0 && (
        <div className="flex items-center justify-center h-full text-slate-500 text-sm">
          No subtitles available
        </div>
      )}

      <div className="space-y-1 min-h-full flex flex-col justify-end pb-16">
        {subtitles.map((sub, absIdx) => {
          const isActive = absIdx === activeIdx
          const isPast = absIdx < activeIdx
          const distance = Math.abs(absIdx - activeIdx)
          const isHovered = hoveredIdx === absIdx

          return (
            <motion.div
              key={sub.id}
              ref={(el) => {
                if (el) itemRefs.current.set(absIdx, el)
                else itemRefs.current.delete(absIdx)
              }}
              animate={{
                opacity: isActive ? 1 : isPast ? Math.max(0.15, 0.72 - distance * 0.18) : Math.max(0.1, 0.55 - distance * 0.12),
                scale: isActive ? 1 : 0.97 - Math.min(distance, 4) * 0.01,
              }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={clsx(
                'group relative rounded-xl px-4 py-3 cursor-pointer select-text transition-colors duration-150',
                isActive
                  ? 'bg-surface-700/60 border border-brand-500/30 shadow-lg shadow-brand-500/10'
                  : 'hover:bg-surface-800/50 border border-transparent'
              )}
              onClick={() => onSeek(sub.startMs)}
              onMouseEnter={() => setHoveredIdx(absIdx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <p
                className={clsx(
                  'leading-relaxed font-medium transition-all duration-200 pr-14',
                  isActive ? 'text-white text-lg' : isPast ? 'text-slate-500 text-base' : 'text-slate-400 text-base'
                )}
              >
                {renderWords(sub, isActive)}
              </p>

              {showTranslation && sub.translation && (
                <p className={clsx(
                  'mt-1 pr-14 leading-snug',
                  isActive
                    ? 'text-brand-300/80 text-base font-normal'
                    : 'text-slate-600 text-sm'
                )}>
                  {sub.translation}
                </p>
              )}

              {isActive && (
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                  <span className="text-xs text-slate-500">
                    {formatTime(sub.startMs)} – {formatTime(sub.endMs)}
                  </span>
                </div>
              )}

              {/* Action buttons — visible on hover or active */}
              <div className={clsx(
                'absolute right-3 top-3 flex gap-1 transition-opacity duration-150',
                isHovered || isActive ? 'opacity-100' : 'opacity-0'
              )}>
                <button
                  onClick={(e) => { e.stopPropagation(); onSeek(sub.startMs); onReplay?.(sub.id) }}
                  title="Replay this sentence"
                  className="p-1.5 rounded-lg bg-surface-600 hover:bg-brand-500/20 text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <Repeat size={12} />
                </button>
                {onSaveWord && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onSaveWord(sub.text.split(' ')[0], sub) }}
                    title="Save sentence's first word"
                    className="p-1.5 rounded-lg bg-surface-600 hover:bg-brand-500/20 text-slate-400 hover:text-brand-400 transition-colors"
                  >
                    <BookmarkPlus size={12} />
                  </button>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {popup && (
        <WordPopup
          word={popup.word}
          subtitle={popup.subtitle}
          x={popup.x}
          y={popup.y}
          onClose={() => setPopup(null)}
          onSave={onSaveWord ? (w, def) => { onSaveWord(w, popup.subtitle, def); setPopup(null) } : undefined}
        />
      )}
    </div>
  )
}

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
}
