import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Logo from '../../components/Logo'

interface Props {
  onLogin: (username: string, password: string) => Promise<void>
  onRegister: (username: string, email: string, password: string) => Promise<void>
}

type Mode = 'login' | 'register'

function PasswordInput({ value, onChange, placeholder = 'Password', id }: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  id?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        className="input w-full pr-10"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
      >
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  )
}

function StrengthBar({ password }: { password: string }) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-emerald-500']
  const labels = ['Weak', 'Fair', 'Good', 'Strong']
  if (!password) return null
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i < score ? colors[score - 1] : 'bg-surface-600'
            }`}
          />
        ))}
      </div>
      <p className={`text-xs ${score > 0 ? colors[score - 1].replace('bg-', 'text-') : 'text-slate-500'}`}>
        {labels[score - 1] ?? ''}
      </p>
    </div>
  )
}

function FieldError({ msg }: { msg: string }) {
  return (
    <p className="flex items-center gap-1 text-xs text-red-400 mt-1">
      <AlertCircle size={11} /> {msg}
    </p>
  )
}

export default function AuthPage({ onLogin, onRegister }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: '' }))
  }

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (form.username.length < 3) errs.username = 'At least 3 characters'
    if (mode === 'register') {
      if (!form.email.includes('@')) errs.email = 'Enter a valid email'
      if (form.password.length < 6) errs.password = 'At least 6 characters'
      if (form.password !== form.confirm) errs.confirm = 'Passwords do not match'
    } else {
      if (!form.password) errs.password = 'Required'
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      if (mode === 'login') {
        await onLogin(form.username, form.password)
      } else {
        await onRegister(form.username, form.email, form.password)
        setSuccess(true)
      }
    } catch (err: any) {
      toast.error(typeof err === 'string' ? err : 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (m: Mode) => {
    setMode(m)
    setErrors({})
    setForm({ username: '', email: '', password: '', confirm: '' })
    setSuccess(false)
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="card w-full max-w-sm overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-surface-700 to-surface-800 px-8 py-6 text-center border-b border-surface-600">
          <div className="flex justify-center mb-3">
            <Logo size={52} />
          </div>
          <h1 className="text-white font-bold text-2xl">
            <span className="text-brand-400">Lingo</span>Clip
          </h1>
          <p className="text-slate-500 text-sm mt-1">Master English through YouTube</p>
        </div>

        <div className="p-6">
          {/* Tab switcher */}
          <div className="flex rounded-xl bg-surface-700 p-1 mb-6">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  mode === m
                    ? 'bg-surface-900 text-white shadow-md'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <CheckCircle2 size={48} className="text-emerald-400 mx-auto mb-3" />
                <h2 className="text-white font-bold text-lg">Welcome aboard!</h2>
                <p className="text-slate-400 text-sm mt-1">Your account is ready. Redirecting…</p>
              </motion.div>
            ) : (
              <motion.form
                key={mode}
                initial={{ opacity: 0, x: mode === 'login' ? -16 : 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: mode === 'login' ? 16 : -16 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Username */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="username">
                    Username
                  </label>
                  <input
                    id="username"
                    className={`input w-full ${errors.username ? 'border-red-500/60' : ''}`}
                    type="text"
                    placeholder="your_username"
                    value={form.username}
                    onChange={(e) => set('username')(e.target.value)}
                    autoFocus
                    autoComplete="username"
                  />
                  {errors.username && <FieldError msg={errors.username} />}
                </div>

                {/* Email — register only */}
                <AnimatePresence>
                  {mode === 'register' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="email">
                        Email
                      </label>
                      <input
                        id="email"
                        className={`input w-full ${errors.email ? 'border-red-500/60' : ''}`}
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => set('email')(e.target.value)}
                        autoComplete="email"
                      />
                      {errors.email && <FieldError msg={errors.email} />}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Password */}
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="password">
                    Password
                  </label>
                  <PasswordInput
                    id="password"
                    value={form.password}
                    onChange={set('password')}
                    placeholder={mode === 'register' ? 'Create a password' : 'Your password'}
                  />
                  {errors.password && <FieldError msg={errors.password} />}
                  {mode === 'register' && <StrengthBar password={form.password} />}
                </div>

                {/* Confirm — register only */}
                <AnimatePresence>
                  {mode === 'register' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <label className="block text-xs font-medium text-slate-400 mb-1.5" htmlFor="confirm">
                        Confirm Password
                      </label>
                      <PasswordInput
                        id="confirm"
                        value={form.confirm}
                        onChange={set('confirm')}
                        placeholder="Repeat your password"
                      />
                      {errors.confirm && <FieldError msg={errors.confirm} />}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 h-10 mt-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : null}
                  {loading
                    ? mode === 'login' ? 'Signing in…' : 'Creating account…'
                    : mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>

                {mode === 'login' && (
                  <p className="text-center text-xs text-slate-600">
                    No account?{' '}
                    <button type="button" onClick={() => switchMode('register')} className="text-brand-400 hover:underline">
                      Sign up free
                    </button>
                  </p>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
