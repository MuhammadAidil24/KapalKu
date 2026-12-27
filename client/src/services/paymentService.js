import api from './api'

// Isi pesanan dengan status bayar terbaru, server sekaligus mengecek ke Midtrans
export const getPayment = (code) => api.get(`/payments/${code}`)

// Hasil: { token, clientKey, snapUrl } untuk membuka popup Midtrans
export const startPayment = (code) => api.post(`/payments/${code}`)
