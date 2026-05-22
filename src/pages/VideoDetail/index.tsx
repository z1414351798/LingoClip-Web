import { useState, useCallback, useRef, useEffect, useId } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, RefreshCw, Repeat, AlignLeft,
  MessageSquare, Keyboard, PanelRightClose, PanelRightOpen,
} from 'lucide-react'
import { fetchVideo, fetchSubtitles, saveProgress, refreshSubtitles, setTranslation } from '../../api/videos'
import VideoPlayer from '../../components/VideoPlayer'
import PlayerControls from '../../components/PlayerControls'
import SubtitleReel from '../../components/SubtitleReel'
import TranscriptView from '../../components/TranscriptView'
import WordRecap from '../../components/WordRecap'
import KeyboardHelp from '../../components/KeyboardHelp'
import LanguagePicker from '../../components/LanguagePicker'
import GuestWall from '../../components/GuestWall'
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts'
import { useIsMobile } from '../../hooks/useIsMobile'
import type { User, Subtitle } from '../../types'
import toast from 'react-hot-toast'
import api from '../../api'
import clsx from 'clsx'

interface Props { user: User | null }
type PanelTab = 'subtitles' | 'transcript'

function findActiveIndex(subtitles: Subtitle[], timeMs: number): number {
  for (let i = subtitles.length - 1; i >= 0; i--) {
    if (timeMs >= subtitles[i].startMs) return i
  }
  return -1
}

export default function VideoDetail({ user }: Props) {
  const { id } = useParams<{ id: string }>()
  const videoId = Number(id)
  const uid = useId().replace(/:/g, '_')
  const containerId = `yt_player_${uid}`
  const isMobile = useIsMobile()

  // On mobile the panel is always shown below, only toggle on desktop
  const [showPanel, setShowPanel] = useState(true)
  const [panelTab, setPanelTab] = useState<PanelTab>('subtitles')
  const [loopActive, setLoopActive] = useState(false)
  const [autoPause, setAutoPause] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [translationLang, setTranslationLang] = useState<string | null>(null)
  const [translationLoading, setTranslationLoading] = useState(false)
  const [translationPolling, setTranslationPolling] = useState(false)
  const [guestBlocked, setGuestBlocked] = useState(false)
  const lastPausedRef = useRef(-1)
  const progressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Guest free-video limit — track in sessionStorage (auto-wipes on tab close)
  useEffect(() => {
    if (user) return
    const GUEST_KEY = 'lc_guest_video_id'
    const usedId = sessionStorage.getItem(GUEST_KEY)
    if (usedId === null) {
      sessionStorage.setItem(GUEST_KEY, String(videoId))
    } else if (usedId !== String(videoId)) {
      setGuestBlocked(true)
    }
  }, [user, videoId])

  const { data: videoRes, isLoading: videoLoading } = useQuery({
    queryKey: ['video', videoId],
    queryFn: () => fetchVideo(videoId),
  })
  const { data: subsRes, isLoading: subsLoading, refetch: refetchSubs } = useQuery({
    queryKey: ['subtitles', videoId, translationLang],
    queryFn: () => fetchSubtitles(videoId, translationLang),
    refetchInterval: () => {
      const s = videoRes?.data?.subtitleStatus
      if (s === 'processing' || s === 'pending') return 3000
      if (translationPolling) return 3000
      return false
    },
    enabled: !!videoRes,
  })

  const video = videoRes?.data
  const subtitles = subsRes?.data ?? []
  const player = useYouTubePlayer(video?.youtubeId ?? '', containerId)
  const activeIndex = findActiveIndex(subtitles, player.currentTimeMs)
  const activeSub = subtitles[activeIndex] ?? null

  // Loop
  useEffect(() => {
    if (!loopActive || !activeSub) return
    if (player.currentTimeMs >= activeSub.endMs) player.seekTo(activeSub.startMs)
  }, [player.currentTimeMs, loopActive, activeSub, player.seekTo])

  // Auto-pause
  useEffect(() => {
    if (!autoPause || !activeSub || loopActive) return
    if (player.isPlaying && player.currentTimeMs >= activeSub.endMs && lastPausedRef.current !== activeIndex) {
      lastPausedRef.current = activeIndex
      player.pause()
    }
  }, [player.currentTimeMs, autoPause, activeSub, activeIndex, loopActive, player.isPlaying, player.pause])

  useEffect(() => {
    if (player.isPlaying && activeSub && player.currentTimeMs < activeSub.endMs) {
      lastPausedRef.current = -1
    }
  }, [player.isPlaying])

  const handleSeek = useCallback((ms: number) => {
    player.seekTo(ms)
    lastPausedRef.current = -1
  }, [player.seekTo])

  useEffect(() => {
    if (!translationPolling) return
    if (subtitles.some(s => s.translation)) {
      setTranslationPolling(false)
      setTranslationLoading(false)
    }
  }, [subtitles, translationPolling])

  useEffect(() => {
    if (!user || !video) return
    if (progressTimer.current) clearTimeout(progressTimer.current)
    progressTimer.current = setTimeout(() => {
      saveProgress(videoId, player.currentTimeMs).catch(() => {})
    }, 5000)
  }, [player.currentTimeMs, user, video, videoId])

  const handleToggleLoop = () => { setLoopActive(v => !v); if (autoPause) setAutoPause(false); lastPausedRef.current = -1 }
  const handleToggleAutoPause = () => { setAutoPause(v => !v); if (loopActive) setLoopActive(false); lastPausedRef.current = -1 }

  const handleSaveWord = useCallback(async (word: string, sub: Subtitle, definition?: string) => {
    if (!user) { toast.error('Sign in to save words'); return }
    try {
      await api.post('/vocabulary', { word, definition, exampleSentence: sub.text, videoId, subtitleId: sub.id })
      toast.success(`"${word}" saved!`)
    } catch { toast.error('Failed to save word') }
  }, [user, videoId])

  const handleReplay = useCallback((subtitleId: number) => {
    if (!user) return
    api.post(`/subtitles/${subtitleId}/replay`).catch(() => {})
  }, [user])

  const handleLanguageSelect = useCallback(async (lang: string | null) => {
    setTranslationLang(lang)
    setTranslationPolling(false)
    if (!lang) return
    setTranslationLoading(true)
    try {
      const res = await setTranslation(videoId, lang)
      if (res?.data?.cached) {
        toast.success('Showing translation')
        refetchSubs()
        setTranslationLoading(false)
      } else {
        toast.success(`Loading ${lang} translation…`)
        setTranslationPolling(true)
        setTimeout(() => { setTranslationPolling(false); setTranslationLoading(false) }, 90000)
      }
    } catch {
      toast.error('Failed to load translation')
      setTranslationLoading(false)
    }
  }, [videoId, refetchSubs])

  useKeyboardShortcuts({
    subtitles, activeIndex, isPlaying: player.isPlaying, playbackRate: player.playbackRate,
    loopActive, autoPause,
    onPlay: player.play, onPause: player.pause, onSeek: handleSeek,
    onSpeedChange: player.setPlaybackRate, onToggleLoop: handleToggleLoop,
    onToggleAutoPause: handleToggleAutoPause, onShowHelp: () => setShowHelp(true),
    enabled: !showHelp,
  })

  if (videoLoading) return (
    <div className="flex items-center justify-center page-h">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!video) return (
    <div className="flex flex-col items-center justify-center page-h gap-4">
      <p className="text-slate-400">Video not found</p>
      <Link to="/" className="btn-primary">Back to Home</Link>
    </div>
  )

  // Shared panel content
  const panelContent = (
    <div className="flex flex-col h-full min-h-0">
      {/* Tab bar */}
      <div className="flex items-center border-b border-surface-700 shrink-0">
        {([
          { id: 'subtitles', label: 'Subtitles', icon: <MessageSquare size={13} />, count: subtitles.length },
          { id: 'transcript', label: 'Transcript', icon: <AlignLeft size={13} /> },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPanelTab(tab.id)}
            className={clsx(
              'flex items-center gap-1.5 px-4 py-3 text-xs font-medium border-b-2 transition-colors',
              panelTab === tab.id
                ? 'border-brand-500 text-white'
                : 'border-transparent text-slate-500 hover:text-slate-300'
            )}
          >
            {tab.icon}
            {tab.label}
            {'count' in tab && tab.count > 0 && (
              <span className="text-slate-600 hidden sm:inline">({tab.count})</span>
            )}
          </button>
        ))}
        <div className="ml-auto pr-2 flex items-center gap-2">
          <LanguagePicker
            selectedLang={translationLang}
            loading={translationLoading}
            onSelect={handleLanguageSelect}
          />
          {!isMobile && (
            <span className="text-xs text-slate-600 hidden sm:block">
              {user ? 'Click word to save' : 'Sign in to save'}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        {subsLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : panelTab === 'subtitles' ? (
          <SubtitleReel
            subtitles={subtitles}
            currentTimeMs={player.currentTimeMs}
            onSeek={handleSeek}
            onSaveWord={user ? handleSaveWord : undefined}
            onReplay={user ? handleReplay : undefined}
            showTranslation={translationLang !== null}
          />
        ) : (
          <TranscriptView
            subtitles={subtitles}
            currentTimeMs={player.currentTimeMs}
            onSeek={handleSeek}
          />
        )}
      </div>
    </div>
  )

  return (
    <div className="page-h flex flex-col overflow-hidden">
      {/* ── Top bar ── */}
      <div className="flex items-center gap-2 px-3 sm:px-4 py-2.5 border-b border-surface-700 shrink-0">
        <Link to="/" className="btn-ghost p-2 -ml-1 shrink-0"><ArrowLeft size={18} /></Link>

        <div className="flex-1 min-w-0">
          <h1 className="text-white font-semibold text-sm truncate leading-tight">{video.title}</h1>
          <p className="text-slate-500 text-xs truncate">{video.channelName}</p>
        </div>

        {/* Mode badges — hidden on very small screens */}
        {loopActive && (
          <span className="hidden sm:flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
            <Repeat size={10} /> Loop
          </span>
        )}

        <div className="flex items-center shrink-0">
          {user && <WordRecap videoId={videoId} />}
          <button onClick={() => setShowHelp(true)} className="btn-ghost p-2 hidden sm:flex" title="Shortcuts (?)">
            <Keyboard size={15} />
          </button>
          <button onClick={() => { refreshSubtitles(videoId); toast.success('Refreshing…'); setTimeout(() => refetchSubs(), 2000) }} className="btn-ghost p-2">
            <RefreshCw size={15} />
          </button>
          {/* Panel toggle — desktop only */}
          {!isMobile && (
            <button onClick={() => setShowPanel(v => !v)} className="btn-ghost p-2">
              {showPanel ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
            </button>
          )}
        </div>
      </div>

      {/* ── MOBILE layout: stacked ── */}
      {isMobile ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Video */}
          <div className="shrink-0 bg-black">
            <div className="relative" style={{ paddingBottom: '56.25%' }}>
              <div id={containerId} className="absolute inset-0 w-full h-full" />
            </div>
            {/* Compact mobile controls */}
            <MobileControls
              currentTimeMs={player.currentTimeMs}
              durationMs={player.durationMs}
              isPlaying={player.isPlaying}
              playbackRate={player.playbackRate}
              loopActive={loopActive}
              autoPause={autoPause}
              onPlay={player.play}
              onPause={player.pause}
              onSeekBar={handleSeek}
              onSpeedChange={player.setPlaybackRate}
              onToggleLoop={handleToggleLoop}
              onToggleAutoPause={handleToggleAutoPause}
            />
          </div>

          {/* Subtitle status */}
          {video.subtitleStatus !== 'done' && (
            <SubtitleStatusBanner status={video.subtitleStatus} />
          )}

          {/* Panel — always shown, fills remaining space */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {panelContent}
          </div>
        </div>
      ) : (
        /* ── DESKTOP layout: side-by-side ── */
        <div className="flex-1 flex overflow-hidden">
          {/* Left: video + controls */}
          <div className={clsx(
            'flex flex-col overflow-y-auto transition-all duration-300',
            showPanel ? 'w-1/2 border-r border-surface-700' : 'w-full'
          )}>
            <div className="p-4 flex flex-col gap-4">
              <VideoPlayer
                youtubeId={video.youtubeId}
                containerId={containerId}
                currentTimeMs={player.currentTimeMs}
                durationMs={player.durationMs}
                isPlaying={player.isPlaying}
                onPlay={player.play}
                onPause={player.pause}
                onSeekBar={handleSeek}
                onRestart={() => handleSeek(0)}
                controls={
                  <PlayerControls
                    playbackRate={player.playbackRate}
                    loopActive={loopActive}
                    autoPause={autoPause}
                    onSpeedChange={player.setPlaybackRate}
                    onToggleLoop={handleToggleLoop}
                    onToggleAutoPause={handleToggleAutoPause}
                  />
                }
              />
              {video.subtitleStatus !== 'done' && (
                <SubtitleStatusBanner status={video.subtitleStatus} />
              )}
              {/* Full-width mode: active subtitle banner */}
              {!showPanel && activeSub && (
                <div
                  className="bg-surface-800/80 backdrop-blur border border-surface-600 rounded-xl px-5 py-4 cursor-pointer hover:border-brand-500/40 transition-colors"
                  onClick={() => handleSeek(activeSub.startMs)}
                >
                  <p className="text-white text-lg font-medium text-center leading-relaxed">{activeSub.text}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: panel */}
          {showPanel && (
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              {panelContent}
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showHelp && <KeyboardHelp onClose={() => setShowHelp(false)} />}
      </AnimatePresence>

      {guestBlocked && <GuestWall />}
    </div>
  )
}

// ── Mobile-specific compact player controls ──────────────────────────────────
function MobileControls({
  currentTimeMs, durationMs, isPlaying, playbackRate, loopActive, autoPause,
  onPlay, onPause, onSeekBar, onSpeedChange, onToggleLoop, onToggleAutoPause,
}: {
  currentTimeMs: number; durationMs: number; isPlaying: boolean; playbackRate: number
  loopActive: boolean; autoPause: boolean
  onPlay: () => void; onPause: () => void; onSeekBar: (ms: number) => void
  onSpeedChange: (r: number) => void; onToggleLoop: () => void; onToggleAutoPause: () => void
}) {
  const progress = durationMs > 0 ? (currentTimeMs / durationMs) * 100 : 0

  const handleSeekBar = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    onSeekBar(Math.floor(ratio * durationMs))
  }

  const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5]

  return (
    <div className="bg-surface-900 px-3 pb-2 pt-2 space-y-2">
      {/* Progress bar — taller touch target on mobile */}
      <div
        className="h-2 bg-surface-600 rounded-full cursor-pointer active:bg-surface-500"
        onClick={handleSeekBar}
        onTouchStart={handleSeekBar}
      >
        <div
          className="h-full bg-brand-500 rounded-full relative"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md -mr-2" />
        </div>
      </div>

      {/* Row 1: play + time */}
      <div className="flex items-center gap-3">
        <button
          onClick={isPlaying ? onPause : onPlay}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-brand-500 active:bg-brand-600 shrink-0"
        >
          {isPlaying
            ? <span className="flex gap-0.5"><span className="w-1 h-4 bg-white rounded-sm" /><span className="w-1 h-4 bg-white rounded-sm" /></span>
            : <span className="ml-0.5 w-0 h-0 border-l-[14px] border-l-white border-t-[9px] border-t-transparent border-b-[9px] border-b-transparent" />
          }
        </button>
        <span className="text-slate-400 text-xs tabular-nums">
          {formatMs(currentTimeMs)} / {formatMs(durationMs)}
        </span>
        <div className="flex-1" />
        {/* Mode indicators */}
        {loopActive && <span className="text-xs text-amber-400 font-medium">LOOP</span>}
        {autoPause && <span className="text-xs text-purple-400 font-medium">A-PAUSE</span>}
      </div>

      {/* Row 2: speed + mode toggles (horizontal scroll) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => onSpeedChange(s)}
            className={clsx(
              'shrink-0 px-2.5 py-1 rounded-lg text-xs font-mono font-medium transition-colors',
              playbackRate === s ? 'bg-brand-500 text-white' : 'bg-surface-700 text-slate-400'
            )}
          >
            {s === 1 ? '1×' : `${s}×`}
          </button>
        ))}
        <div className="w-px h-4 bg-surface-600 shrink-0 mx-0.5" />
        <button
          onClick={onToggleLoop}
          className={clsx(
            'shrink-0 px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1',
            loopActive
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              : 'bg-surface-700 text-slate-400'
          )}
        >
          <Repeat size={11} /> Loop
        </button>
        <button
          onClick={onToggleAutoPause}
          className={clsx(
            'shrink-0 px-3 py-1 rounded-lg text-xs font-medium transition-colors',
            autoPause
              ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
              : 'bg-surface-700 text-slate-400'
          )}
        >
          A-Pause
        </button>
      </div>
    </div>
  )
}

function SubtitleStatusBanner({ status }: { status: string }) {
  const isWaiting = status === 'processing' || status === 'pending'
  return (
    <div className={clsx(
      'mx-3 my-2 rounded-lg px-3 py-2 text-sm flex items-center gap-2 shrink-0',
      isWaiting
        ? 'bg-brand-500/10 border border-brand-500/20 text-brand-400'
        : 'bg-red-500/10 border border-red-500/20 text-red-400'
    )}>
      {isWaiting && <div className="w-3 h-3 border border-brand-400 border-t-transparent rounded-full animate-spin shrink-0" />}
      {status === 'processing' && 'Fetching subtitles…'}
      {status === 'pending' && 'Subtitle processing queued…'}
      {status === 'failed' && 'Subtitles unavailable — try refreshing.'}
    </div>
  )
}

function formatMs(ms: number) {
  const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  return `${m}:${String(s % 60).padStart(2, '0')}`
}
