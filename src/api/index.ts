import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lc_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== '/auth') {
      localStorage.removeItem('lc_token')
      window.location.href = '/auth'
    }
    return Promise.reject(err.response?.data?.message ?? 'Request failed')
  }
)

export default api
