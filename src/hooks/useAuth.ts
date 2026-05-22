import { useState, useEffect, useCallback } from 'react'
import type { User } from '../types'
import { login as apiLogin, register as apiRegister, fetchMe } from '../api/auth'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('lc_token')
    if (!token) { setLoading(false); return }
    fetchMe()
      .then((res: any) => setUser(res.data))
      .catch(() => localStorage.removeItem('lc_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const res: any = await apiLogin(username, password)
    localStorage.setItem('lc_token', res.data.token)
    sessionStorage.removeItem('lc_guest_video_id')
    setUser(res.data.user)
  }, [])

  const register = useCallback(async (username: string, email: string, password: string) => {
    const res: any = await apiRegister(username, email, password)
    localStorage.setItem('lc_token', res.data.token)
    sessionStorage.removeItem('lc_guest_video_id')
    setUser(res.data.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('lc_token')
    setUser(null)
  }, [])

  return { user, loading, login, register, logout }
}
