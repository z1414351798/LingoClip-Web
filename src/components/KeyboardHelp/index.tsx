import { motion } from 'framer-motion'
import { X, Keyboard } from 'lucide-react'

interface Props {
  onClose: () => void
}

const SHORTCUTS = [
  { keys: ['Space'], desc: 'Play / Pause' },
  { keys: ['←'], desc: 'Previous subtitle' },
  { keys: ['→'], desc: 'Next subtitle' },
  { keys: ['R'], desc: 'Replay current sentence' },
  { keys: ['L'], desc: 'Toggle Loop mode' },
  { keys: ['A'], desc: 'Toggle Auto-pause' },
  { keys: ['1'], desc: 'Speed 0.5×' },
  { keys: ['2'], desc: 'Speed 0.75×' },
  { keys: ['3'], desc: 'Speed 1× (normal)' },
  { keys: ['4'], desc: 'Speed 1.25×' },
  { keys: ['5'], desc: 'Speed 1.5×' },
  { keys: ['?'], desc: 'Show this help' },
]

export default function KeyboardHelp({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93 }}
        transition={{ duration: 0.2 }}
        className="relative card w-full max-w-sm p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Keyboard size={18} className="text-brand-400" />
            <h2 className="text-white font-bold">Keyboard Shortcuts</h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={16} /></button>
        </div>

        <div className="space-y-2">
          {SHORTCUTS.map(({ keys, desc }) => (
            <div key={desc} className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">{desc}</span>
              <div className="flex gap-1">
                {keys.map((k) => (
                  <kbd
                    key={k}
                    className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-surface-700 border border-surface-500 text-white text-xs font-mono min-w-[28px] shadow-sm"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="text-slate-600 text-xs text-center mt-5">
          Shortcuts are disabled when typing in a text field
        </p>
      </motion.div>
    </div>
  )
}
