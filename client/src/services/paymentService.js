import api from './api'

export const createPayment = (bookingId) => {
  return api.post('/payments/create', { bookingId })
}

export const getPaymentStatus = (bookingId) => {
  return api.get(`/payments/${bookingId}`)
}
