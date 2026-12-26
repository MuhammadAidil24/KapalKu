import api from './api'

// Khusus admin. Semua permintaan refund, terbaru di atas
export const getRefunds = () => api.get('/admin/refunds')

// status: 'APPROVED' atau 'REJECTED'. Hanya bisa diputuskan sekali
export const decideRefund = (id, status) => api.patch(`/admin/refunds/${id}`, { status })
