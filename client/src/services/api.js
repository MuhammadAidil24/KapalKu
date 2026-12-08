import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercept request untuk tambah token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Kalau token kadaluarsa, kembali ke halaman login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && location.pathname !== '/login') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      location.href = '/login'
    }
    return Promise.reject(err)
  },
)

// Auth
export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

// Bookings
export const bookings = {
  createPassenger: (data) => api.post('/bookings/passenger', data),
  createCargo: (data) => api.post('/bookings/cargo', data),
  getMyBookings: () => api.get('/bookings/me'),
  getByCode: (code) => api.get(`/bookings/${code}`),
  cancel: (code) => api.get(`/bookings/${code}/cancel`),
}

export default api
