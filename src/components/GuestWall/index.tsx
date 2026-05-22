import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, Brain, Languages, Repeat, Sparkles, LogIn, UserPlus } from 'lucide-react'
import Logo from '../Logo'

export default function GuestWall() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-40 flex items-center justify-center px-4"
      style={{ top: 56 }} // below navbar
    >
      {/* Blurred backdrop */}
      <div className="absolute inset-0 bg-surface-900/80 backdrop-blur-md" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md card p-8 text-center shadow-2xl"
      >
        {/* Logo + heading */}
        <div className="flex justify-center mb-4">
          <Logo size={52} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">
          You've used your free video!
        </h2>
        <p className="text-slate-400 text-sm mb-7">
          Create a free account to unlock unlimited videos and all learning features.
        </p>

        {/* Feature list */}
        <div className="grid grid-cols-2 gap-3 mb-8 text-left">
          {[
            { icon: <BookOpen size={15} />, label: 'Save vocabulary' },
            { icon: <Brain size={15} />, label: 'Flashcard reviews' },
            { icon: <Languages size={15} />, label: 'Subtitle translations' },
            { icon: <Repeat size={15} />, label: 'Track your progress' },
            { icon: <Sparkles size={15} />, label: 'Unlimited videos' },
            { icon: <LogIn size={15} />, label: 'Sync across devices' },
          ].map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-sm text-slate-300">
              <span className="text-brand-400 shrink-0">{icon}</span>
              {label}
            </div>
          ))}
        </div>

        {/* CTAs */}
        <Link
          to="/auth"
          className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base font-semibold mb-3"
        >
          <UserPlus size={17} /> Create free account
        </Link>
        <Link
          to="/auth"
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white border border-surface-600 hover:border-slate-500 transition-colors"
        >
          <LogIn size={15} /> Already have an account? Sign in
        </Link>
      </motion.div>
    </motion.div>
  )
}
