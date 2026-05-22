import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, TrendingUp } from 'lucide-react'
import { fetchVideos } from '../../api/videos'
import VideoCard from '../../components/VideoCard'
import AddVideoModal from '../../components/AddVideoModal'
import Logo from '../../components/Logo'
import type { User, Video } from '../../types'
import { AnimatePresence } from 'framer-motion'

interface Props { user: User | null }

export default function Home({ user }: Props) {
  const [showModal, setShowModal] = useState(false)
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ['videos', user?.id, page],
    queryFn: () => fetchVideos(page),
  })

  const videos = data?.data?.videos ?? []
  const total = data?.data?.total ?? 0

  const handleAdded = (video: Video) => {
    queryClient.invalidateQueries({ queryKey: ['videos'] })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 rounded-full px-4 py-1.5 text-brand-400 text-sm font-medium mb-4">
          <TrendingUp size={14} />
          Learn English the natural way
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4 leading-tight px-2">
          Master English through{' '}
          <span className="text-brand-400">YouTube videos</span>
        </h1>
        <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto px-4">
          Watch with sliding subtitles. Click any sentence to replay it. Save words to your vocabulary.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6 px-4">
          {user ? (
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary flex items-center gap-2 text-sm sm:text-base px-5 py-2.5 w-full sm:w-auto max-w-xs"
            >
              <Plus size={18} />
              Add YouTube Video
            </button>
          ) : (
            <>
              <a href="/auth" className="btn-primary flex items-center gap-2 text-sm sm:text-base px-5 py-2.5 w-full sm:w-auto max-w-xs justify-center">
                <Plus size={16} /> Create free account
              </a>
              <span className="text-slate-600 text-sm hidden sm:block">or</span>
              <span className="text-slate-500 text-xs sm:text-sm">
                👇 Try a video below — no sign up needed
              </span>
            </>
          )}
        </div>
      </div>

      {/* Video grid */}
      <div className="mb-6">
        <h2 className="text-white font-semibold text-xl">
          {total > 0 ? `${total} Videos` : 'Video Library'}
        </h2>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card overflow-hidden animate-pulse">
              <div className="aspect-video bg-surface-700" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-surface-700 rounded w-full" />
                <div className="h-3 bg-surface-700 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && videos.length === 0 && (
        <div className="text-center py-20">
          <div className="flex justify-center mb-4">
            <Logo size={64} />
          </div>
          <h3 className="text-white text-xl font-semibold mb-2">No videos yet</h3>
          <p className="text-slate-500">Add your first YouTube video to get started</p>
        </div>
      )}

      {videos.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <AddVideoModal onClose={() => setShowModal(false)} onAdded={handleAdded} />
        )}
      </AnimatePresence>
    </div>
  )
}
