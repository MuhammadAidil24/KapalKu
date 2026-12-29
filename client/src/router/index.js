import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import auth from './routes/auth'
import schedule from './routes/schedule'
import booking from './routes/booking'
import payment from './routes/payment'
import checkin from './routes/checkin'
import admin from './routes/admin'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // Tautan ke bagian halaman (misal /#armada) digulir halus, selain itu mulai dari atas
  scrollBehavior(to, from, posisiLama) {
    if (posisiLama) return posisiLama
    if (to.hash) return { el: to.hash, top: 80, behavior: 'smooth' }
    return { top: 0 }
  },
  routes: [...auth, ...schedule, ...booking, ...payment, ...checkin, ...admin],
})

// Petugas hanya boleh membuka halaman tugasnya. Halaman booking, riwayat, dan tiket ikut boleh
// karena dipakai saat melayani pembelian langsung di loket
const halamanPetugas = [
  'login',
  'loket',
  'scan-checkin',
  'booking-passenger',
  'booking-cargo',
  'booking-history',
  'ticket',
]

// Penjaga halaman: wajib login dan sesuai role
router.beforeEach((to) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isLoggedIn)
    return { name: 'login', query: { lanjut: to.fullPath } } // setelah login kembali ke sini
  if (authStore.isLoggedIn && authStore.role === 'PETUGAS' && !halamanPetugas.includes(to.name)) {
    // Bayar online diganti bayar tunai untuk pesanan yang sama
    const kode = to.name === 'payment' ? to.params.bookingCode : undefined
    return { name: 'loket', query: { kode } }
  }
  if (to.meta.roles && !to.meta.roles.includes(authStore.role)) return { name: 'search-schedule' }
})

export default router
