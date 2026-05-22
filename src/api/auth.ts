import api from '.'

export const login = (username: string, password: string) =>
  api.post('/auth/login', { username, password })

export const register = (username: string, email: string, password: string) =>
  api.post('/auth/register', { username, email, password })

export const fetchMe = () => api.get('/users/me')

export const deleteAccount = () => api.delete('/users/me')
