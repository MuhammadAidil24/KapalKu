import api from './api'

// Semua khusus petugas loket. Tagihan satu pesanan, ditolak = alasan tidak bisa dibayar
export const getBill = (code) => api.get(`/payments/${encodeURIComponent(code)}/offline`)

// Uang tunai sudah diterima: pesanan jadi lunas dan e-ticket terbit
export const payCash = (code) => api.post(`/payments/${encodeURIComponent(code)}/offline`)

// Uang tunai yang diterima petugas ini hari ini: { total, transaksi }
export const getCashToday = () => api.get('/payments/offline/today')

// Jadwal satu hari, date: YYYY-MM-DD
export const getSchedulesByDate = (date) =>
  api.get('/petugas/schedules/today', { params: { date } })
