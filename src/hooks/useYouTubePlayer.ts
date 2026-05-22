import { useEffect, useRef, useState, useCallback } from 'react'

declare global {
  interface Window {
    YT: typeof YT
    onYouTubeIframeAPIReady: () => void
  }
}

let apiLoaded = false
const readyCallbacks: Array<() => void> = []

function loadYouTubeAPI() {
  if (apiLoaded) return
  apiLoaded = true
  const tag = document.createElement('script')
  tag.src = 'https://www.youtube.com/iframe_api'
  document.head.appendChild(tag)
  window.onYouTubeIframeAPIReady = () => {
    readyCallbacks.forEach((cb) => cb())
    readyCallbacks.length = 0
  }
}

function onAPIReady(cb: () => void) {
  if (window.YT?.Player) { cb(); return }
  readyCallbacks.push(cb)
  loadYouTubeAPI()
}

export function useYouTubePlayer(videoId: string, containerId: string) {
  const playerRef = useRef<YT.Player | null>(null)
  const [currentTimeMs, setCurrentTimeMs] = useState(0)
  const [playerState, setPlayerState] = useState<number>(-1)
  const [playbackRate, setPlaybackRateState] = useState(1)
  const intervalRef = useRef<number | null>(null)

  const startPolling = useCallback(() => {
    if (intervalRef.current) return
    intervalRef.current = window.setInterval(() => {
      if (playerRef.current) {
        setCurrentTimeMs(Math.floor(playerRef.current.getCurrentTime() * 1000))
      }
    }, 80)
  }, [])

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!videoId) return
    let destroyed = false

    onAPIReady(() => {
      if (destroyed) return
      if (playerRef.current) {
        playerRef.current.loadVideoById(videoId)
        return
      }
      playerRef.current = new window.YT.Player(containerId, {
        videoId,
        playerVars: { autoplay: 0, rel: 0, modestbranding: 1, iv_load_policy: 3, cc_load_policy: 0 },
        events: {
          onStateChange: (e) => {
            setPlayerState(e.data)
            if (e.data === window.YT.PlayerState.PLAYING) startPolling()
            else stopPolling()
          },
        },
      })
    })

    return () => {
      destroyed = true
      stopPolling()
    }
  }, [videoId, containerId, startPolling, stopPolling])

  useEffect(() => () => stopPolling(), [stopPolling])

  const seekTo = useCallback((ms: number) => {
    playerRef.current?.seekTo(ms / 1000, true)
    setCurrentTimeMs(ms)
  }, [])

  const play = useCallback(() => playerRef.current?.playVideo(), [])
  const pause = useCallback(() => playerRef.current?.pauseVideo(), [])

  const setPlaybackRate = useCallback((rate: number) => {
    playerRef.current?.setPlaybackRate(rate)
    setPlaybackRateState(rate)
  }, [])

  const isPlaying = playerState === 1
  const durationMs = playerRef.current
    ? Math.floor((playerRef.current.getDuration?.() ?? 0) * 1000)
    : 0

  return { currentTimeMs, seekTo, play, pause, isPlaying, playerState, playbackRate, setPlaybackRate, durationMs }
}
