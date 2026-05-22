import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, LogOut, LogIn, BarChart2, Brain, Menu, X, Settings } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { User as UserType } from '../../types'
import Logo from '../Logo'
import clsx from 'clsx'

interface Props {
  user: UserType | null
  onLogout: () => void
}

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/library', label: 'Library' },
]

const authLinks = [
  { to: '/vocabulary', label: 'My Words', icon: <BookOpen size={14} /> },
  { to: '/flashcards', label: 'Flashcards', icon: <Brain size={14} /> },
  { to: '/stats', label: 'Stats', icon: <BarChart2 size={14} /> },
]

export default function Navbar({ user, onLogout }: Props) {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to)

  const close = () => setMenuOpen(false)

  return (
    <nav className="border-b border-surface-700 bg-surface-900/90 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-1">
        {/* Logo */}
        <Link to="/" onClick={close} className="flex items-center gap-2 font-bold text-lg text-white shrink-0 mr-2">
          <Logo size={28} />
          <span><span className="text-brand-400">Lingo</span>Clip</span>
        </Link>

        {/* Desktop: public links */}
        <div className="hidden md:flex items-center gap-0.5">
          {publicLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                isActive(link.to) ? 'bg-surface-700 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-800'
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop: auth links */}
        {user && (
          <>
            <div className="hidden md:block w-px h-4 bg-surface-600 mx-1" />
            <div className="hidden md:flex items-center gap-0.5">
              {authLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5',
                    isActive(link.to) ? 'bg-surface-700 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-800'
                  )}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="flex-1" />

        {/* Desktop: user area */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <span className="text-sm text-slate-500 hidden lg:block">{user.username}</span>
              <Link to="/settings" className="btn-ghost p-2" title="Settings">
                <Settings size={15} />
              </Link>
              <button onClick={onLogout} className="btn-ghost flex items-center gap-1.5 text-sm">
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn-primary flex items-center gap-1.5 text-sm py-1.5 px-3">
              <LogIn size={14} /> Sign in
            </Link>
          )}
        </div>

        {/* Mobile: right side */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {!user && (
            <Link to="/auth" onClick={close} className="btn-primary flex items-center gap-1.5 text-sm py-1.5 px-3">
              <LogIn size={14} /> Sign in
            </Link>
          )}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="btn-ghost p-2"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden border-t border-surface-700 bg-surface-900"
          >
            <div className="px-4 py-3 space-y-0.5">
              {publicLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={close}
                  className={clsx(
                    'flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-colors',
                    isActive(link.to) ? 'bg-surface-700 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-800'
                  )}
                >
                  {link.label}
                </Link>
              ))}

              {user && (
                <>
                  <div className="h-px bg-surface-700 my-2" />
                  {authLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={close}
                      className={clsx(
                        'flex items-center gap-2.5 px-3 py-3 rounded-lg text-sm font-medium transition-colors',
                        isActive(link.to) ? 'bg-surface-700 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-800'
                      )}
                    >
                      {link.icon}
                      {link.label}
                    </Link>
                  ))}
                  <div className="h-px bg-surface-700 my-2" />
                  <Link
                    to="/settings"
                    onClick={close}
                    className={clsx(
                      'flex items-center gap-2.5 px-3 py-3 rounded-lg text-sm font-medium transition-colors',
                      isActive('/settings') ? 'bg-surface-700 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-800'
                    )}
                  >
                    <Settings size={14} /> Settings
                  </Link>
                  <div className="h-px bg-surface-700 my-2" />
                  <div className="flex items-center justify-between px-3 py-2.5">
                    <span className="text-slate-500 text-sm">{user.username}</span>
                    <button
                      onClick={() => { onLogout(); close() }}
                      className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm transition-colors"
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
