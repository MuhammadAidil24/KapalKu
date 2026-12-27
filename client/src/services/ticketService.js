import api from './api'

// E-ticket milik user: isi pesanan ditambah ticket { token, usedAt }
export const getTicket = (code) => api.get(`/tickets/${code}`)

// Khusus petugas. kunci: { token } dari scan QR, atau { code } yang diketik
export const inspectTicket = (kunci) => api.post('/checkin/periksa', kunci)
export const checkInTicket = (kunci) => api.post('/checkin', kunci)
