import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Check, Trash2, Volume2, Download, FileText, Brain } from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../../api'
import type { Vocabulary as VocabType } from '../../types'
import toast from 'react-hot-toast'

function exportCSV(words: VocabType[]) {
  const header = 'word,definition,example,mastered\n'
  const rows = words.map((w) =>
    [
      `"${w.word}"`,
      `"${(w.definition ?? '').replace(/"/g, '""')}"`,
      `"${(w.exampleSentence ?? '').replace(/"/g, '""')}"`,
      w.mastered ? 'yes' : 'no',
    ].join(',')
  )
  download('lingoclip-vocabulary.csv', 'text/csv', header + rows.join('\n'))
}

function exportAnki(words: VocabType[]) {
  // Anki note format: front[tab]back[tab]tags
  const lines = words.map((w) => {
    const front = w.word
    const back = [w.definition, w.exampleSentence ? `<i>${w.exampleSentence}</i>` : '']
      .filter(Boolean)
      .join('<br>')
    return `${front}\t${back}\tlingoclip`
  })
  download('lingoclip-anki.txt', 'text/plain', lines.join('\n'))
}

function download(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Vocabulary() {
  const [filter, setFilter] = useState<'all' | 'learning' | 'mastered'>('all')
  const queryClient = useQueryClient()

  const mastered = filter === 'mastered' ? true : filter === 'learning' ? false : undefined
  const { data, isLoading } = useQuery({
    queryKey: ['vocabulary', filter],
    queryFn: () => api.get(`/vocabulary${mastered !== undefined ? `?mastered=${mastered}` : ''}`),
  })

  const words: VocabType[] = (data as any)?.data ?? []

  const toggleMastered = async (word: VocabType) => {
    try {
      await api.put(`/vocabulary/${word.id}`, { ...word, mastered: !word.mastered })
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] })
    } catch { toast.error('Failed to update') }
  }

  const deleteWord = async (id: number) => {
    try {
      await api.delete(`/vocabulary/${id}`)
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] })
      toast.success('Word removed')
    } catch { toast.error('Failed to delete') }
  }

  const speak = (word: string) => {
    const u = new SpeechSynthesisUtterance(word)
    u.lang = 'en-US'
    speechSynthesis.speak(u)
  }

  // Need all words for export regardless of filter
  const { data: allData } = useQuery({
    queryKey: ['vocabulary', 'all-for-export'],
    queryFn: () => api.get('/vocabulary'),
    enabled: words.length > 0,
  })
  const allWords: VocabType[] = (allData as any)?.data ?? words

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen size={24} className="text-brand-400 shrink-0" />
          <h1 className="text-2xl font-bold text-white">My Vocabulary</h1>
          <span className="text-slate-500 text-sm">({words.length})</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link
            to="/flashcards"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-500/10 border border-brand-500/30 text-brand-400 hover:bg-brand-500/20 text-sm font-medium transition-colors"
          >
            <Brain size={14} />
            Review Flashcards
          </Link>

          <button
            onClick={() => { exportCSV(allWords); toast.success('CSV downloaded') }}
            disabled={allWords.length === 0}
            title="Export as CSV"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-700 hover:bg-surface-600 text-slate-400 hover:text-white text-sm transition-colors disabled:opacity-40"
          >
            <FileText size={13} />
            CSV
          </button>
          <button
            onClick={() => { exportAnki(allWords); toast.success('Anki deck downloaded') }}
            disabled={allWords.length === 0}
            title="Export as Anki deck"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-700 hover:bg-surface-600 text-slate-400 hover:text-white text-sm transition-colors disabled:opacity-40"
          >
            <Download size={13} />
            Anki
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'learning', 'mastered'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
              filter === f
                ? 'bg-brand-500 text-white'
                : 'bg-surface-800 text-slate-400 hover:text-white hover:bg-surface-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse h-20 bg-surface-700" />
          ))}
        </div>
      )}

      {!isLoading && words.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📚</div>
          <p className="text-slate-400 font-medium">No words saved yet.</p>
          <p className="text-slate-600 text-sm mt-1">Click on any word while watching a video.</p>
        </div>
      )}

      <div className="space-y-2">
        {words.map((word) => (
          <div
            key={word.id}
            className={`card p-4 flex items-start gap-4 hover:border-surface-500 transition-all ${
              word.mastered ? 'opacity-55' : ''
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="text-white font-bold text-lg">{word.word}</h3>
                <button
                  onClick={() => speak(word.word)}
                  className="text-slate-500 hover:text-slate-300 transition-colors"
                >
                  <Volume2 size={14} />
                </button>
                {word.mastered && (
                  <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded-full">
                    Mastered
                  </span>
                )}
              </div>
              {word.definition && (
                <p className="text-slate-400 text-sm leading-relaxed">{word.definition}</p>
              )}
              {word.exampleSentence && (
                <p className="text-slate-600 text-xs italic mt-1">"{word.exampleSentence}"</p>
              )}
            </div>
            <div className="flex gap-1 shrink-0">
              <button
                onClick={() => toggleMastered(word)}
                title={word.mastered ? 'Mark as learning' : 'Mark as mastered'}
                className={`p-1.5 rounded-lg transition-colors ${
                  word.mastered
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10'
                }`}
              >
                <Check size={15} />
              </button>
              <button
                onClick={() => deleteWord(word.id)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
