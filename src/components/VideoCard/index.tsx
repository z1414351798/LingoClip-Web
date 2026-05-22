import { Link } from 'react-router-dom'
import { Clock, CheckCircle, Loader, AlertCircle } from 'lucide-react'
import type { Video } from '../../types'
import clsx from 'clsx'

interface Props {
  video: Video
}

const statusIcon = {
  pending: <Clock size={12} className="text-slate-400" />,
  processing: <Loader size={12} className="text-brand-400 animate-spin" />,
  done: <CheckCircle size={12} className="text-emerald-400" />,
  failed: <AlertCircle size={12} className="text-red-400" />,
}

export default function VideoCard({ video }: Props) {
  const duration = formatDuration(video.durationSeconds)

  return (
    <Link
      to={`/video/${video.id}`}
      className="card group block overflow-hidden hover:border-surface-500 transition-all duration-200 hover:shadow-xl hover:shadow-black/40 hover:-translate-y-0.5"
    >
      <div className="relative aspect-video bg-surface-700 overflow-hidden">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            ;(e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        {duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-mono">
            {duration}
          </span>
        )}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <div className="w-0 h-0 border-l-[18px] border-l-white border-t-[11px] border-t-transparent border-b-[11px] border-b-transparent ml-1" />
          </div>
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-white text-sm font-medium line-clamp-2 leading-snug mb-2">
          {video.title}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 text-xs truncate">{video.channelName}</span>
          <div className="flex items-center gap-1 shrink-0 ml-2">
            {statusIcon[video.subtitleStatus]}
            <span className="text-xs text-slate-500 capitalize">{video.subtitleStatus}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

function formatDuration(seconds: number) {
  if (!seconds) return null
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m % 60).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}
