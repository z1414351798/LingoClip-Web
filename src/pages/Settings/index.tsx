import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Trash2, AlertTriangle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { deleteAccount } from '../../api/auth'
import type { User } from '../../types'

interface Props {
  user: User
  onDeleted: () => void
}

export default function SettingsPage({ user, onDeleted }: Props) {
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (confirmText !== user.username) return
    setDeleting(true)
    try {
      await deleteAccount()
      toast.success('Account deleted. Goodbye!')
      onDeleted()
    } catch {
      toast.error('Failed to delete account. Please try again.')
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link to="/" className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
        <ArrowLeft size={15} /> Back to Home
      </Link>

      <h1 className="text-2xl font-bold text-white mb-8">Settings</h1>

      {/* Account info */}
      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-white mb-4">Account</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-surface-700">
            <span className="text-slate-400 text-sm">Username</span>
            <span className="text-white text-sm font-medium">{user.username}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-slate-400 text-sm">Email</span>
            <span className="text-white text-sm font-medium">{user.email}</span>
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-white mb-3">Privacy</h2>
        <p className="text-slate-400 text-sm mb-3">
          Read our privacy policy to understand how we collect and use your data.
        </p>
        <Link to="/privacy" className="text-brand-400 hover:underline text-sm">
          View Privacy Policy →
        </Link>
      </div>

      {/* Danger zone */}
      <div className="card p-6 border border-red-500/20">
        <h2 className="text-base font-semibold text-red-400 mb-3 flex items-center gap-2">
          <AlertTriangle size={16} /> Danger Zone
        </h2>
        <p className="text-slate-400 text-sm mb-4">
          Permanently delete your account and all associated data — vocabulary, progress, and replays.
          <strong className="text-white"> This action cannot be undone.</strong>
        </p>
        <button
          onClick={() => setShowConfirm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium"
        >
          <Trash2 size={14} /> Delete my account
        </button>
      </div>

      {/* Confirmation modal */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center px-4"
            onClick={() => !deleting && setShowConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="card w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
                  <Trash2 size={18} className="text-red-400" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Delete account</h3>
                  <p className="text-slate-500 text-xs">This cannot be undone</p>
                </div>
              </div>

              <p className="text-slate-400 text-sm mb-5">
                All your vocabulary, progress, and data will be permanently deleted.
                Type <strong className="text-white font-mono">{user.username}</strong> to confirm.
              </p>

              <input
                className="input w-full mb-4 font-mono"
                placeholder={user.username}
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                disabled={deleting}
                autoFocus
              />

              <div className="flex gap-3">
                <button
                  onClick={() => { setShowConfirm(false); setConfirmText('') }}
                  disabled={deleting}
                  className="flex-1 px-4 py-2 rounded-lg bg-surface-700 text-slate-300 hover:bg-surface-600 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={confirmText !== user.username || deleting}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center justify-center gap-2"
                >
                  {deleting
                    ? <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Deleting…</>
                    : <><Trash2 size={14} /> Delete forever</>
                  }
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
