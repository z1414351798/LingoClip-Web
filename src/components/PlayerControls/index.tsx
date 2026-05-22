import { Repeat, PauseCircle, Gauge } from 'lucide-react'
import clsx from 'clsx'

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5]

interface Props {
  playbackRate: number
  loopActive: boolean
  autoPause: boolean
  onSpeedChange: (rate: number) => void
  onToggleLoop: () => void
  onToggleAutoPause: () => void
}

export default function PlayerControls({
  playbackRate, loopActive, autoPause,
  onSpeedChange, onToggleLoop, onToggleAutoPause,
}: Props) {
  return (
    /* overflow-x-auto so on narrow desktops it scrolls rather than wraps */
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
      {/* Speed pills */}
      <div className="flex items-center gap-0.5 bg-surface-700 rounded-lg px-1 py-0.5 shrink-0">
        <Gauge size={12} className="text-slate-500 mr-0.5 shrink-0" />
        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            className={clsx(
              'px-1.5 py-0.5 rounded text-xs font-mono font-medium transition-colors whitespace-nowrap',
              playbackRate === s ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-white'
            )}
          >
            {s === 1 ? '1×' : `${s}×`}
          </button>
        ))}
      </div>

      {/* Loop */}
      <button
        onClick={onToggleLoop}
        className={clsx(
          'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 whitespace-nowrap',
          loopActive
            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
            : 'bg-surface-700 text-slate-400 hover:text-white'
        )}
      >
        <Repeat size={12} /> Loop
      </button>

      {/* Auto-pause */}
      <button
        onClick={onToggleAutoPause}
        className={clsx(
          'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 whitespace-nowrap',
          autoPause
            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
            : 'bg-surface-700 text-slate-400 hover:text-white'
        )}
      >
        <PauseCircle size={12} /> A-Pause
      </button>
    </div>
  )
}
