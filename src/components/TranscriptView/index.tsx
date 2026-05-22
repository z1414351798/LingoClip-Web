import { useState, useMemo, useRef, useEffect } from 'react'
import { Search, X, Copy, Check } from 'lucide-react'
import type { Subtitle } from '../../types'
import clsx from 'clsx'

interface Props {
  subtitles: Subtitle[]
  currentTimeMs: number
  onSeek: (ms: number) => void
}

function highlight(text: string, query: string) {
  if (!query) return <>{text}</>
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="bg-brand-500/40 text-white rounded px-0.5">{part}</mark>
        ) : part
      )}
    </>
  )
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  return `${m}:${String(s % 60).padStart(2, '0')}`
}

export default function TranscriptView({ subtitles, currentTimeMs, onSeek }: Props) {
  const [query, setQuery] = useState('')
  const [copied, setCopied] = useState(false)
  const activeRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    if (!query.trim()) return subtitles.map((s, i) => ({ ...s, origIdx: i }))
    const q = query.toLowerCase()
    return subtitles
      .map((s, i) => ({ ...s, origIdx: i }))
      .filter((s) => s.text.toLowerCase().includes(q))
  }, [subtitles, query])

  const activeIndex = subtitles.findLastIndex((s) => currentTimeMs >= s.startMs)

  // Scroll active into view only when not searching
  useEffect(() => {
    if (!query && activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [activeIndex, query])

  const copyAll = async () => {
    const text = subtitles.map((s) => `[${formatMs(s.startMs)}] ${s.text}`).join('\n')
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="px-3 py-2 border-b border-surface-700 flex items-center gap-2 shrink-0">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="input w-full pl-8 pr-8 py-1.5 text-sm"
            placeholder={`Search ${subtitles.length} lines…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X size={13} />
            </button>
          )}
        </div>
        <button
          onClick={copyAll}
          title="Copy full transcript"
          className={clsx('btn-ghost p-1.5 shrink-0 transition-colors', copied && 'text-emerald-400')}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>

      {/* Results count when searching */}
      {query && (
        <div className="px-4 py-1.5 text-xs text-slate-500 border-b border-surface-700 shrink-0">
          {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{query}"
        </div>
      )}

      {/* Transcript list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 text-sm">
            No matches found
          </div>
        ) : (
          <div className="py-2">
            {filtered.map((sub) => {
              const isActive = sub.origIdx === activeIndex && !query
              return (
                <div
                  key={sub.id}
                  ref={isActive ? activeRef : undefined}
                  onClick={() => onSeek(sub.startMs)}
                  className={clsx(
                    'group flex gap-3 px-4 py-2.5 cursor-pointer transition-colors duration-100',
                    isActive
                      ? 'bg-brand-500/10 border-l-2 border-brand-500'
                      : 'border-l-2 border-transparent hover:bg-surface-800/60'
                  )}
                >
                  <span className={clsx(
                    'text-xs tabular-nums shrink-0 mt-0.5 font-mono',
                    isActive ? 'text-brand-400' : 'text-slate-600 group-hover:text-slate-500'
                  )}>
                    {formatMs(sub.startMs)}
                  </span>
                  <p className={clsx(
                    'text-sm leading-relaxed',
                    isActive ? 'text-white font-medium' : 'text-slate-400'
                  )}>
                    {highlight(sub.text, query)}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
