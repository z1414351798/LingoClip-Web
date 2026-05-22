import { RotateCcw, Play, Pause } from 'lucide-react'

interface Props {
  youtubeId: string
  containerId: string
  currentTimeMs: number
  durationMs: number
  isPlaying: boolean
  onPlay: () => void
  onPause: () => void
  onSeekBar: (ms: number) => void
  onRestart: () => void
  controls?: React.ReactNode
}

export default function VideoPlayer({
  containerId,
  currentTimeMs,
  durationMs,
  isPlaying,
  onPlay,
  onPause,
  onSeekBar,
  onRestart,
  controls,
}: Props) {
  const progress = durationMs > 0 ? (currentTimeMs / durationMs) * 100 : 0

  const handleSeekBar = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!durationMs) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = (e.clientX - rect.left) / rect.width
    onSeekBar(Math.floor(ratio * durationMs))
  }

  return (
    <div className="w-full bg-black rounded-xl overflow-hidden shadow-2xl">
      <div className="relative" style={{ paddingBottom: '56.25%' }}>
        <div id={containerId} className="absolute inset-0 w-full h-full" />
      </div>

      <div className="bg-surface-900 px-4 py-3 space-y-3">
        {/* Progress bar */}
        <div
          className="h-1.5 bg-surface-600 rounded-full cursor-pointer group"
          onClick={handleSeekBar}
        >
          <div
            className="h-full bg-brand-500 rounded-full relative transition-all duration-75 group-hover:bg-brand-400"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={isPlaying ? onPause : onPlay}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-brand-500 hover:bg-brand-600 transition-colors shrink-0"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button onClick={onRestart} className="btn-ghost p-1.5 shrink-0" title="Restart">
            <RotateCcw size={14} />
          </button>

          {controls}

          <span className="text-slate-400 text-xs tabular-nums ml-auto shrink-0">
            {formatMs(currentTimeMs)} / {formatMs(durationMs)}
          </span>
        </div>
      </div>
    </div>
  )
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  return `${m}:${String(s % 60).padStart(2, '0')}`
}
