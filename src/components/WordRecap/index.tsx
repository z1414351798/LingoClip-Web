import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, X, Volume2, Check, ChevronDown } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '../../api'
import type { Vocabulary } from '../../types'

interface Props {
  videoId: number
}

export default function WordRecap({ videoId }: Props) {
  const [open, setOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['vocabulary', 'video', videoId],
    queryFn: async () => {
      const res: any = await api.get(`/vocabulary?videoId=${videoId}`)
      return (res.data ?? []) as Vocabulary[]
    },
    enabled: open,
  })

  const words = data ?? []

  const speak = (word: string) => {
    const u = new SpeechSynthesisUtterance(word)
    u.lang = 'en-US'
    speechSynthesis.speak(u)
  }

  const markMastered = async (id: number, current: Vocabulary) => {
    await api.put(`/vocabulary/${id}`, { ...current, mastered: !current.mastered })
  }

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-700 hover:bg-surface-600 text-slate-300 hover:text-white text-sm font-medium transition-colors"
      >
        <BookOpen size={14} />
        Word Recap
        <ChevronDown size={13} className="text-slate-500" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              className="fixed bottom-0 left-0 right-0 z-50 max-h-[70vh] flex flex-col bg-surface-800 border-t border-surface-600 rounded-t-2xl shadow-2xl"
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-surface-600" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-3 border-b border-surface-700 shrink-0">
                <div>
                  <h2 className="text-white font-bold">Word Recap</h2>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Words you saved from this video
                  </p>
                </div>
                <button onClick={() => setOpen(false)} className="btn-ghost p-1.5">
                  <X size={18} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {isLoading && (
                  <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}

                {!isLoading && words.length === 0 && (
                  <div className="text-center py-16">
                    <BookOpen size={36} className="text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400 font-medium">No words saved yet</p>
                    <p className="text-slate-600 text-sm mt-1">
                      Click any word in the subtitle reel to save it
                    </p>
                  </div>
                )}

                {words.length > 0 && (
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {words.map((word) => (
                      <WordCard
                        key={word.id}
                        word={word}
                        onSpeak={() => speak(word.word)}
                        onToggle={() => markMastered(word.id, word)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

function WordCard({ word, onSpeak, onToggle }: {
  word: Vocabulary
  onSpeak: () => void
  onToggle: () => void
}) {
  return (
    <div className={`card p-4 flex gap-3 transition-opacity ${word.mastered ? 'opacity-60' : ''}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-white font-semibold">{word.word}</span>
          {word.mastered && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
              Mastered
            </span>
          )}
        </div>
        {word.definition && (
          <p className="text-slate-400 text-xs leading-relaxed">{word.definition}</p>
        )}
        {word.exampleSentence && (
          <p className="text-slate-600 text-xs italic mt-1 line-clamp-2">"{word.exampleSentence}"</p>
        )}
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button
          onClick={onSpeak}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-surface-700 transition-colors"
        >
          <Volume2 size={13} />
        </button>
        <button
          onClick={onToggle}
          className={`p-1.5 rounded-lg transition-colors ${
            word.mastered
              ? 'text-emerald-400 bg-emerald-500/10'
              : 'text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10'
          }`}
        >
          <Check size={13} />
        </button>
      </div>
    </div>
  )
}
