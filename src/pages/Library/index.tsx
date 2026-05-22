import { useQuery } from '@tanstack/react-query'
import { fetchVideos } from '../../api/videos'
import VideoCard from '../../components/VideoCard'
import { Library as LibraryIcon } from 'lucide-react'

export default function Library() {
  const { data, isLoading } = useQuery({
    queryKey: ['videos', 1, 100],
    queryFn: () => fetchVideos(1, 100),
  })

  const videos = data?.data?.videos ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <LibraryIcon size={24} className="text-brand-400" />
        <h1 className="text-2xl font-bold text-white">Video Library</h1>
        <span className="text-slate-500 text-sm">({videos.length} videos)</span>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="card overflow-hidden animate-pulse">
              <div className="aspect-video bg-surface-700" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-surface-700 rounded" />
                <div className="h-3 bg-surface-700 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.map((v) => <VideoCard key={v.id} video={v} />)}
        </div>
      )}
    </div>
  )
}
