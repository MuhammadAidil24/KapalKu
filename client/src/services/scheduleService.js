import api from './api'

// Daftar pelabuhan untuk pilihan asal & tujuan
export const getPorts = () => api.get('/ports')

// Daftar rute (berisi id pelabuhan asal & tujuan)
export const getRoutes = () => api.get('/routes')

// params: { origin, destination, date, type } -> semuanya opsional
export const searchSchedules = (params) => api.get('/schedules', { params })

export const getSchedule = (id) => api.get(`/schedules/${id}`)

// Rincian semua kapal: kapasitas, rute, jam, dan lama perjalanan
export const getArmada = () => api.get('/armada')
