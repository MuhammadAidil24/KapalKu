import api from './api'

// Denah kursi satu jadwal: { seats: [{ number, row, column, taken }] }
export const getSeats = (scheduleId) => api.get(`/bookings/seats/${scheduleId}`)

// data: { scheduleId, passengers: [{ name, gender, age, seatNumber }] }
export const createPassengerBooking = (data) => api.post('/bookings/passenger', data)

// data: { scheduleId, cargoItems: [{ description, weightKg, lengthCm, widthCm, heightCm }] }
export const createCargoBooking = (data) => api.post('/bookings/cargo', data)

// Semua pesanan milik user yang login, terbaru di atas
export const getMyBookings = () => api.get('/bookings/me')

// Kalau sudah dibayar, server sekaligus membuat pengajuan refund
export const cancelBooking = (code, reason) => api.patch(`/bookings/${code}/cancel`, { reason })
