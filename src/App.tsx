import { useCallback } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from './hooks/useAuth'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import VideoDetail from './pages/VideoDetail'
import Library from './pages/Library'
import Vocabulary from './pages/Vocabulary'
import AuthPage from './pages/AuthPage'
import StatsPage from './pages/Stats'
import FlashcardsPage from './pages/Flashcards'
import PrivacyPage from './pages/Privacy'
import SettingsPage from './pages/Settings'

function ProtectedRoute({ user, children }: { user: any; children: React.ReactNode }) {
  return user ? <>{children}</> : <Navigate to="/auth" replace />
}

export default function App() {
  const { user, loading, login, register, logout } = useAuth()
  const queryClient = useQueryClient()
  const handleLogout = useCallback(() => {
    logout()
    queryClient.clear()
  }, [logout, queryClient])

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-surface-900 flex flex-col">
        <Navbar user={user} onLogout={handleLogout} />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/video/:id" element={<VideoDetail user={user} />} />
            <Route path="/library" element={<Library />} />
            <Route path="/vocabulary" element={
              <ProtectedRoute user={user}><Vocabulary /></ProtectedRoute>
            } />
            <Route path="/flashcards" element={
              <ProtectedRoute user={user}><FlashcardsPage /></ProtectedRoute>
            } />
            <Route path="/stats" element={
              <ProtectedRoute user={user}><StatsPage /></ProtectedRoute>
            } />
            <Route path="/settings" element={
              user
                ? <SettingsPage user={user} onDeleted={handleLogout} />
                : <Navigate to="/auth" replace />
            } />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/auth" element={
              user ? <Navigate to="/" replace /> :
                <AuthPage onLogin={login} onRegister={register} />
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
