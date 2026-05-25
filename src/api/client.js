import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('soc_token')
      localStorage.removeItem('soc_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
