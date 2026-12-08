import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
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
