import { useState, useRef, useEffect } from 'react'
import { Languages, X, Loader2 } from 'lucide-react'
import { SUBTITLE_LANGUAGES } from '../../types'
import clsx from 'clsx'

interface Props {
  selectedLang: string | null   // null = no translation
  loading: boolean
  onSelect: (lang: string | null) => void
}

export default function LanguagePicker({ selectedLang, loading, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const current = SUBTITLE_LANGUAGES.find(l => l.code === selectedLang)

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        title="Second subtitle language"
        className={clsx(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
          selectedLang
            ? 'bg-brand-500/20 text-brand-400 border border-brand-500/40'
            : 'bg-surface-700 text-slate-300 border border-surface-600 hover:border-slate-500'
        )}
      >
        {loading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Languages size={14} />
        )}
        <span>{current ? `${current.flag} ${current.label}` : 'Add translation'}</span>
        {selectedLang && !loading && (
          <X
            size={12}
            className="ml-1 hover:text-red-400"
            onClick={(e) => { e.stopPropagation(); onSelect(null) }}
          />
        )}
      </button>

      {open && (
        <div className="absolute top-full mt-1 right-0 z-50 w-56 bg-surface-800 border border-surface-600 rounded-xl shadow-2xl overflow-hidden">
          <div className="px-3 py-2 text-xs text-slate-500 border-b border-surface-700">
            Show second language below each subtitle
          </div>
          <div className="max-h-72 overflow-y-auto">
            {SUBTITLE_LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => { onSelect(lang.code); setOpen(false) }}
                className={clsx(
                  'w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-surface-700 transition-colors',
                  selectedLang === lang.code ? 'text-brand-400 bg-surface-700' : 'text-slate-300'
                )}
              >
                <span className="text-base">{lang.flag}</span>
                <span>{lang.label}</span>
                {selectedLang === lang.code && <span className="ml-auto text-xs text-brand-400">✓</span>}
              </button>
            ))}
          </div>
          {selectedLang && (
            <div className="border-t border-surface-700">
              <button
                onClick={() => { onSelect(null); setOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-500 hover:text-red-400 hover:bg-surface-700 transition-colors"
              >
                <X size={13} />
                Remove translation
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
