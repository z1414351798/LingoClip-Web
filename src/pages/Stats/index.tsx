import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { BarChart2, BookOpen, CheckCircle, Play, Repeat, Flame, Library } from 'lucide-react'
import api from '../../api'

interface Stats {
  totalVideosInLibrary: number
  videosWatched: number
  wordsSaved: number
  wordsMastered: number
  sentencesReplayed: number
  streakDays: number
}

const CARD_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] } }),
}

export default function StatsPage() {
  const { data, isLoading, error } = useQuery<Stats>({
    queryKey: ['stats'],
    queryFn: async () => {
      const res: any = await api.get('/stats')
      return res.data
    },
  })

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex justify-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-400">Failed to load stats. Make sure you're signed in.</p>
      </div>
    )
  }

  const cards = [
    {
      label: 'Day Streak',
      value: data.streakDays,
      suffix: data.streakDays === 1 ? 'day' : 'days',
      icon: <Flame className="text-orange-400" size={24} />,
      color: 'from-orange-500/10 to-orange-500/5',
      border: 'border-orange-500/20',
      valueColor: 'text-orange-400',
      desc: 'Consecutive days of learning',
    },
    {
      label: 'Videos Watched',
      value: data.videosWatched,
      suffix: `/ ${data.totalVideosInLibrary}`,
      icon: <Play className="text-brand-400" size={24} />,
      color: 'from-brand-500/10 to-brand-500/5',
      border: 'border-brand-500/20',
      valueColor: 'text-brand-400',
      desc: 'Videos in library',
    },
    {
      label: 'Words Saved',
      value: data.wordsSaved,
      icon: <BookOpen className="text-purple-400" size={24} />,
      color: 'from-purple-500/10 to-purple-500/5',
      border: 'border-purple-500/20',
      valueColor: 'text-purple-400',
      desc: 'Words added to your vocabulary',
    },
    {
      label: 'Words Mastered',
      value: data.wordsMastered,
      icon: <CheckCircle className="text-emerald-400" size={24} />,
      color: 'from-emerald-500/10 to-emerald-500/5',
      border: 'border-emerald-500/20',
      valueColor: 'text-emerald-400',
      desc: `${data.wordsSaved > 0 ? Math.round((data.wordsMastered / data.wordsSaved) * 100) : 0}% mastery rate`,
    },
    {
      label: 'Sentences Replayed',
      value: data.sentencesReplayed,
      icon: <Repeat className="text-amber-400" size={24} />,
      color: 'from-amber-500/10 to-amber-500/5',
      border: 'border-amber-500/20',
      valueColor: 'text-amber-400',
      desc: 'Times you replayed a sentence',
    },
    {
      label: 'Library Size',
      value: data.totalVideosInLibrary,
      suffix: 'videos',
      icon: <Library className="text-slate-400" size={24} />,
      color: 'from-slate-500/10 to-slate-500/5',
      border: 'border-slate-500/20',
      valueColor: 'text-slate-300',
      desc: 'Videos with subtitles ready',
    },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <BarChart2 size={26} className="text-brand-400" />
        <div>
          <h1 className="text-2xl font-bold text-white">Learning Stats</h1>
          <p className="text-slate-500 text-sm">Your progress at a glance</p>
        </div>
      </div>

      {/* Streak hero */}
      {data.streakDays > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 rounded-2xl bg-gradient-to-r from-orange-500/20 to-amber-500/10 border border-orange-500/30 p-5 sm:p-6 flex items-center gap-4"
        >
          <div className="text-5xl sm:text-6xl shrink-0">🔥</div>
          <div className="min-w-0">
            <p className="text-white font-bold text-2xl sm:text-3xl">{data.streakDays} day streak!</p>
            <p className="text-orange-300/80 mt-1 text-sm sm:text-base">
              {data.streakDays >= 7
                ? "You're on fire — one week straight!"
                : data.streakDays >= 3
                ? "Great consistency — keep it up!"
                : "Good start — come back tomorrow!"}
            </p>
          </div>
        </motion.div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            custom={i}
            initial="hidden"
            animate="show"
            variants={CARD_VARIANTS}
            className={`card bg-gradient-to-br ${card.color} border ${card.border} p-5`}
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-slate-400 text-sm font-medium">{card.label}</span>
              {card.icon}
            </div>
            <div className="flex items-baseline gap-2">
              <span className={`text-4xl font-bold tabular-nums ${card.valueColor}`}>
                {card.value.toLocaleString()}
              </span>
              {card.suffix && (
                <span className="text-slate-500 text-sm">{card.suffix}</span>
              )}
            </div>
            <p className="text-slate-600 text-xs mt-2">{card.desc}</p>

            {/* Mini progress bar for vocabulary mastery */}
            {card.label === 'Words Mastered' && data.wordsSaved > 0 && (
              <div className="mt-3 h-1 bg-surface-600 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(data.wordsMastered / data.wordsSaved) * 100}%` }}
                  transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-emerald-500 rounded-full"
                />
              </div>
            )}

            {/* Videos watched progress */}
            {card.label === 'Videos Watched' && data.totalVideosInLibrary > 0 && (
              <div className="mt-3 h-1 bg-surface-600 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(data.videosWatched / data.totalVideosInLibrary) * 100}%` }}
                  transition={{ delay: 0.3, duration: 0.8, ease: 'easeOut' }}
                  className="h-full bg-brand-500 rounded-full"
                />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Empty state */}
      {data.videosWatched === 0 && (
        <div className="mt-12 text-center">
          <p className="text-5xl mb-4">🎬</p>
          <h3 className="text-white text-lg font-semibold mb-2">Start watching to build stats</h3>
          <p className="text-slate-500 text-sm">
            Open any video, watch with subtitles, and your progress will appear here.
          </p>
        </div>
      )}
    </div>
  )
}
