import api from './api'

// Semua khusus admin

/* ---------- Jadwal ---------- */
// Semua jadwal di satu hari, date: YYYY-MM-DD
export const getSchedulesOn = (date) =>
  api.get('/admin/schedules', { params: { date, limit: 100 } })

// Jumlah jadwal per hari selama 7 hari mulai tanggal start
export const getScheduleWeek = (start) => api.get('/admin/schedules/week', { params: { start } })

// Pilihan kapal & rute untuk form jadwal
export const getScheduleOptions = () => api.get('/admin/schedules/options')

export const createSchedule = (data) => api.post('/admin/schedules', data)
export const updateSchedule = (id, data) => api.put(`/admin/schedules/${id}`, data)
export const deleteSchedule = (id) => api.delete(`/admin/schedules/${id}`)

// status: ON_TIME | DELAYED | CANCELLED | DEPARTED
export const setScheduleStatus = (id, status) =>
  api.patch(`/admin/schedules/${id}/status`, { status })

/* ---------- Laporan ---------- */
// days: 7 atau 30, panjang grafik penjualan
export const getDashboard = (days) => api.get('/admin/dashboard', { params: { days } })

// params: { from, to, method, status, shipId, q, page }
export const getPayments = (params) => api.get('/admin/payments', { params })
