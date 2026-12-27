import { ref } from 'vue'

// Dipakai bersama: tombol "Bantuan 24 Jam" di header dan panel chatbot
export const botTerbuka = ref(false)

// Isi percakapan disimpan di sini supaya tidak hilang saat pindah halaman.
// Bentuknya: { dari: 'USER' | 'BOT', teks, jadwal, halaman, gagal }
export const percakapan = ref([])
export const botMengetik = ref(false)
