import { useEffect, useCallback } from 'react'
import type { Subtitle } from '../types'

interface Options {
  subtitles: Subtitle[]
  activeIndex: number
  isPlaying: boolean
  playbackRate: number
  loopActive: boolean
  autoPause: boolean
  onPlay: () => void
  onPause: () => void
  onSeek: (ms: number) => void
  onSpeedChange: (rate: number) => void
  onToggleLoop: () => void
  onToggleAutoPause: () => void
  onShowHelp: () => void
  enabled?: boolean
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5]

export function useKeyboardShortcuts({
  subtitles,
  activeIndex,
  isPlaying,
  playbackRate,
  loopActive,
  autoPause,
  onPlay,
  onPause,
  onSeek,
  onSpeedChange,
  onToggleLoop,
  onToggleAutoPause,
  onShowHelp,
  enabled = true,
}: Options) {
  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return
      // Don't fire when typing in inputs
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          isPlaying ? onPause() : onPlay()
          break

        case 'ArrowLeft': {
          e.preventDefault()
          const prev = subtitles[activeIndex - 1]
          if (prev) onSeek(prev.startMs)
          else if (subtitles[0]) onSeek(subtitles[0].startMs)
          break
        }

        case 'ArrowRight': {
          e.preventDefault()
          const next = subtitles[activeIndex + 1]
          if (next) onSeek(next.startMs)
          break
        }

        case 'r':
        case 'R': {
          // Replay current subtitle
          const cur = subtitles[activeIndex]
          if (cur) onSeek(cur.startMs)
          break
        }

        case 'l':
        case 'L':
          onToggleLoop()
          break

        case 'a':
        case 'A':
          onToggleAutoPause()
          break

        case '1':
          onSpeedChange(SPEEDS[0])
          break
        case '2':
          onSpeedChange(SPEEDS[1])
          break
        case '3':
          onSpeedChange(SPEEDS[2])
          break
        case '4':
          onSpeedChange(SPEEDS[3])
          break
        case '5':
          onSpeedChange(SPEEDS[4])
          break

        case '?':
          onShowHelp()
          break
      }
    },
    [
      enabled, isPlaying, subtitles, activeIndex, playbackRate,
      onPlay, onPause, onSeek, onSpeedChange, onToggleLoop, onToggleAutoPause, onShowHelp,
    ]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])
}
