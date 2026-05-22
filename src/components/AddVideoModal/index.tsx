import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Youtube } from 'lucide-react'
import { addVideo } from '../../api/videos'
import toast from 'react-hot-toast'
import type { Video } from '../../types'

interface Props {
  onClose: () => void
  onAdded: (video: Video) => void
}

export default function AddVideoModal({ onClose, onAdded }: Props) {
  const [url, setUrl] = useState('')
  const [lang, setLang] = useState('en')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    setLoading(true)
    try {
      const res = await addVideo(url.trim(), lang)
      toast.success('Video added! Fetching subtitles...')
      onAdded(res.data)
      onClose()
    } catch (err: any) {
      toast.error(typeof err === 'string' ? err : 'Failed to add video')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative card w-full max-w-md p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Youtube className="text-red-500" size={20} />
            <h2 className="text-white font-bold text-lg">Add YouTube Video</h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">YouTube URL or Video ID</label>
            <input
              className="input w-full"
              type="text"
              placeholder="https://youtube.com/watch?v=..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Subtitle Language</label>
            <select
              className="input w-full"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              <option value="en">English</option>
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Plus size={16} />
            )}
            {loading ? 'Adding...' : 'Add Video'}
          </button>
        </form>

        <p className="text-slate-600 text-xs mt-4 text-center">
          Subtitles are fetched automatically. Videos with auto-generated captions work best.
        </p>
      </motion.div>
    </div>
  )
}
