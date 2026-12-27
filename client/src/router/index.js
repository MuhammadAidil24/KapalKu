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

// Penjaga halaman: wajib login dan sesuai role
router.beforeEach((to) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth && !authStore.isLoggedIn)
    return { name: 'login', query: { lanjut: to.fullPath } } // setelah login kembali ke sini
  if (to.meta.roles && !to.meta.roles.includes(authStore.role)) return { name: 'search-schedule' }
})

export default router
