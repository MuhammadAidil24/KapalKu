<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-6xl mx-auto px-4">
      <h1 class="text-3xl font-bold mb-6">Riwayat Booking</h1>

      <div v-if="loading" class="text-center py-12">
        <p class="text-gray-600">Memuat data...</p>
      </div>

      <div v-else-if="bookings.length === 0" class="bg-white rounded-lg shadow p-8 text-center">
        <p class="text-gray-600">Belum ada riwayat booking</p>
      </div>

      <div v-else class="space-y-4">
        <div v-for="booking in bookings" :key="booking.id" class="bg-white rounded-lg shadow p-6">
          <div class="flex justify-between items-start mb-4">
            <div>
              <h3 class="text-xl font-bold text-blue-600">{{ booking.code }}</h3>
              <p class="text-sm text-gray-600">{{ formatDateTime(booking.createdAt) }}</p>
            </div>
            <span :class="['px-3 py-1 rounded-full text-sm font-semibold', getStatusClass(booking.status)]">
              {{ getStatusLabel(booking.status) }}
            </span>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
            <div>
              <span class="text-gray-600">Jenis:</span>
              <p class="font-semibold">{{ booking.type === 'PENUMPANG' ? 'Penumpang' : 'Barang' }}</p>
            </div>
            <div>
              <span class="text-gray-600">Rute:</span>
              <p class="font-semibold">{{ booking.schedule.route.origin.name }} → {{ booking.schedule.route.destination.name }}</p>
            </div>
            <div>
              <span class="text-gray-600">Keberangkatan:</span>
              <p class="font-semibold">{{ formatDateTime(booking.schedule.departureTime) }}</p>
            </div>
            <div>
              <span class="text-gray-600">Total:</span>
              <p class="font-semibold text-blue-600">Rp {{ formatPrice(booking.totalPrice) }}</p>
            </div>
          </div>

          <div v-if="booking.type === 'PENUMPANG'" class="text-sm text-gray-600 mb-4">
            {{ booking.passengers.length }} penumpang ({{ booking.seatClass }})
          </div>
          <div v-else class="text-sm text-gray-600 mb-4">
            {{ booking.cargoItems.length }} item barang
          </div>

          <div class="flex gap-2">
            <button v-if="booking.status === 'PENDING' && !isExpired(booking)" @click="goToPayment(booking.code)" class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm">
              Bayar Sekarang
            </button>
            <button v-if="booking.status === 'PAID'" @click="goToTicket(booking.code)" class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
              Lihat Tiket
            </button>
            <button v-if="canCancel(booking)" @click="confirmCancel(booking)" class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm">
              Batalkan
            </button>
          </div>

          <div v-if="booking.status === 'PENDING'" class="mt-2 text-xs text-gray-500">
            Kadaluarsa: {{ formatDateTime(booking.expiredAt) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '@/stores/booking'

const router = useRouter()
const bookingStore = useBookingStore()

const bookings = ref([])
const loading = ref(false)

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

function formatDateTime(date) {
  return new Date(date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

function getStatusClass(status) {
  const classes = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PAID: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    EXPIRED: 'bg-gray-100 text-gray-800',
    CHECKED_IN: 'bg-blue-100 text-blue-800',
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

function getStatusLabel(status) {
  const labels = {
    PENDING: 'Menunggu Pembayaran',
    PAID: 'Sudah Dibayar',
    CANCELLED: 'Dibatalkan',
    EXPIRED: 'Kadaluarsa',
    CHECKED_IN: 'Sudah Check-in',
  }
  return labels[status] || status
}

function isExpired(booking) {
  return new Date(booking.expiredAt) < new Date()
}

function canCancel(booking) {
  if (booking.status === 'CANCELLED' || booking.status === 'EXPIRED' || booking.status === 'CHECKED_IN') {
    return false
  }
  return true
}

function goToPayment(code) {
  router.push(`/pembayaran/${code}`)
}

function goToTicket(code) {
  router.push(`/tiket/${code}`)
}

async function confirmCancel(booking) {
  if (!confirm(`Yakin ingin membatalkan booking ${booking.code}?`)) return

  try {
    const result = await bookingStore.cancelBooking(booking.code)
    alert(result.message)
    await loadBookings()
  } catch (err) {
    alert(err.response?.data?.message || 'Gagal membatalkan booking')
  }
}

async function loadBookings() {
  loading.value = true
  try {
    const result = await bookingStore.fetchMyBookings()
    bookings.value = result.data
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadBookings()
})
</script>

