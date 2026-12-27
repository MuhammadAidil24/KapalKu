import api from './api'

// riwayat: [{ dari: 'USER' | 'BOT', teks }]
export const tanyaChatbot = (pesan, riwayat) => api.post('/chatbot', { pesan, riwayat })
