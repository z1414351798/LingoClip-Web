import { useState, useMemo, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, Volume2, ThumbsUp, ThumbsDown, Minus, BookOpen, Trophy } from 'lucide-react'
import api from '../../api'
import type { Vocabulary } from '../../types'

// Minimal SM-2: next interval in days based on rating
function nextInterval(current: number, rating: 'again' | 'hard' | 'good'): number {
  if (rating === 'again') return 1
  if (rating === 'hard') return Math.max(1, Math.round(current * 1.2))
  return Math.max(2, Math.round(current * 2.5))
}

const LS_KEY = 'lc_flashcard_state'

function loadState(): Record<number, { interval: number; nextDue: string }> {
  try { return JSON.parse(localStorage.getItem(LS_KEY) ?? '{}') } catch { return {} }
}
function saveState(s: Record<number, { interval: number; nextDue: string }>) {
  localStorage.setItem(LS_KEY, JSON.stringify(s))
}
function dueNow(wordId: number, state: Record<number, { interval: number; nextDue: string }>): boolean {
  if (!state[wordId]) return true
  return new Date(state[wordId].nextDue) <= new Date()
}

type Panel = 'front' | 'back'
type Rating = 'again' | 'hard' | 'good'

export default function FlashcardsPage() {
  const queryClient = useQueryClient()
  const [srsState, setSrsState] = useState(loadState)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [panel, setPanel] = useState<Panel>('front')
  const [sessionDone, setSessionDone] = useState(0)
  const [sessionTotal, setSessionTotal] = useState<number | null>(null)
  const [finished, setFinished] = useState(false)

  const { data, isLoading } = useQuery<Vocabulary[]>({
    queryKey: ['flashcards', 'unmastered'],
    queryFn: async () => {
      const res: any = await api.get('/vocabulary?mastered=false')
      return res.data ?? []
    },
  })

  const queue = useMemo(() => {
    if (!data) return []
    const due = data.filter((w) => dueNow(w.id, srsState))
    const notDue = data.filter((w) => !dueNow(w.id, srsState))
    return [...due, ...notDue]
  }, [data, srsState])

  const card = queue[currentIdx]
  const totalInQueue = queue.length

  if (sessionTotal === null && totalInQueue > 0) setSessionTotal(totalInQueue)

  const speak = () => {
    if (!card) return
    const u = new SpeechSynthesisUtterance(card.word)
    u.lang = 'en-US'
    speechSynthesis.speak(u)
  }

  const rate = useCallback(async (rating: Rating) => {
    if (!card) return
    const current = srsState[card.id]?.interval ?? 1
    const interval = nextInterval(current, rating)
    const nextDue = new Date(Date.now() + interval * 86400_000).toISOString()
    const newState = { ...srsState, [card.id]: { interval, nextDue } }
    setSrsState(newState)
    saveState(newState)

    if (rating === 'good' && interval >= 7) {
      try {
        await api.put(`/vocabulary/${card.id}`, { ...card, mastered: true })
        queryClient.invalidateQueries({ queryKey: ['vocabulary'] })
      } catch {}
    }

    setPanel('front')
    const next = currentIdx + 1
    if (next >= totalInQueue) {
      setFinished(true)
    } else {
      setCurrentIdx(next)
      setSessionDone((n) => n + 1)
    }
  }, [card, srsState, currentIdx, totalInQueue, queryClient])

  const restart = () => {
    setCurrentIdx(0)
    setPanel('front')
    setFinished(false)
    setSessionDone(0)
    setSessionTotal(null)
    queryClient.invalidateQueries({ queryKey: ['flashcards'] })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <BookOpen size={48} className="text-slate-600 mx-auto mb-4" />
        <h2 className="text-white text-xl font-bold mb-2">No words to review</h2>
        <p className="text-slate-500">Save words while watching videos to build your flashcard deck.</p>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}>
          <Trophy size={64} className="text-amber-400 mx-auto mb-4" />
        </motion.div>
        <h2 className="text-white text-2xl font-bold mb-2">Session complete!</h2>
        <p className="text-slate-400 mb-2">You reviewed {sessionTotal ?? totalInQueue} words.</p>
        <p className="text-slate-500 text-sm mb-8">
          Words rated "Good" multiple times will be promoted to mastered.
        </p>
        <button onClick={restart} className="btn-primary flex items-center gap-2 mx-auto">
          <RotateCcw size={16} /> Review Again
        </button>
      </div>
    )
  }

  const progress = sessionTotal ? ((sessionDone) / sessionTotal) * 100 : 0

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-white font-bold text-xl flex items-center gap-2">
          <BookOpen size={20} className="text-brand-400" />
          Flashcards
        </h1>
        <span className="text-slate-500 text-sm tabular-nums">
          {sessionDone} / {sessionTotal ?? totalInQueue}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-surface-700 rounded-full mb-8 overflow-hidden">
        <motion.div
          className="h-full bg-brand-500 rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {card && (
        <div className="relative" style={{ perspective: 1000 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${card.id}-${panel}`}
              initial={{ rotateY: panel === 'back' ? -90 : 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: panel === 'back' ? 90 : -90, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <div className="card p-6 sm:p-8 min-h-[240px] sm:min-h-[260px] flex flex-col items-center justify-center text-center shadow-2xl">
                {panel === 'front' ? (
                  <>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mb-4 font-medium">Word</p>
                    <h2 className="text-white text-4xl sm:text-5xl font-bold mb-4">{card.word}</h2>
                    <button
                      onClick={speak}
                      className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm transition-colors"
                    >
                      <Volume2 size={15} /> Pronounce
                    </button>
                    <button
                      onClick={() => setPanel('back')}
                      className="mt-8 btn-primary px-8"
                    >
                      Show Definition
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mb-3 font-medium">Definition</p>
                    <h3 className="text-brand-400 text-2xl font-bold mb-3">{card.word}</h3>
                    <p className="text-slate-200 text-base leading-relaxed mb-3">
                      {card.definition || 'No definition saved.'}
                    </p>
                    {card.exampleSentence && (
                      <p className="text-slate-500 text-sm italic">"{card.exampleSentence}"</p>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Rating buttons — shown after flip */}
      <AnimatePresence>
        {panel === 'back' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mt-5 grid grid-cols-3 gap-3"
          >
            <RatingButton
              label="Again"
              sublabel="< 1 day"
              icon={<ThumbsDown size={18} />}
              color="red"
              onClick={() => rate('again')}
            />
            <RatingButton
              label="Hard"
              sublabel="a few days"
              icon={<Minus size={18} />}
              color="amber"
              onClick={() => rate('hard')}
            />
            <RatingButton
              label="Good"
              sublabel="next week+"
              icon={<ThumbsUp size={18} />}
              color="emerald"
              onClick={() => rate('good')}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Due count info */}
      {data && (
        <p className="text-center text-slate-600 text-xs mt-6">
          {queue.filter((w) => dueNow(w.id, srsState)).length} words due today
        </p>
      )}
    </div>
  )
}

function RatingButton({ label, sublabel, icon, color, onClick }: {
  label: string
  sublabel: string
  icon: React.ReactNode
  color: 'red' | 'amber' | 'emerald'
  onClick: () => void
}) {
  const palette = {
    red: 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20',
    amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20',
    emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20',
  }
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 py-4 rounded-xl border transition-colors ${palette[color]}`}
    >
      {icon}
      <span className="font-semibold text-sm">{label}</span>
      <span className="text-xs opacity-60">{sublabel}</span>
    </button>
  )
}
