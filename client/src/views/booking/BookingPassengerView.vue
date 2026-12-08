<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <h1 class="text-3xl font-bold mb-6">Booking Penumpang</h1>

      <div v-if="schedule" class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">Informasi Jadwal</h2>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div><span class="text-gray-600">Kapal:</span> {{ schedule.ship?.name }}</div>
          <div><span class="text-gray-600">Rute:</span> {{ schedule.route?.origin.name }} → {{ schedule.route?.destination.name }}</div>
          <div><span class="text-gray-600">Keberangkatan:</span> {{ formatDateTime(schedule.departureTime) }}</div>
          <div><span class="text-gray-600">Kedatangan:</span> {{ formatDateTime(schedule.arrivalTime) }}</div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6">
        <form @submit.prevent="handleSubmit">
          <div class="mb-6">
            <label class="block font-medium mb-2">Kelas Kursi</label>
            <div class="grid grid-cols-2 gap-4">
              <button type="button" @click="seatClass = 'Ekonomi'" :class="['p-4 border-2 rounded-lg', seatClass === 'Ekonomi' ? 'border-blue-500 bg-blue-50' : 'border-gray-300']">
                <div class="font-semibold">Ekonomi</div>
                <div class="text-sm">Rp {{ formatPrice(schedule?.priceEkonomi || 0) }}</div>
                <div class="text-xs text-gray-500">Sisa: {{ schedule?.quotaEkonomi || 0 }}</div>
              </button>
              <button type="button" @click="seatClass = 'VIP'" :class="['p-4 border-2 rounded-lg', seatClass === 'VIP' ? 'border-blue-500 bg-blue-50' : 'border-gray-300']">
                <div class="font-semibold">VIP</div>
                <div class="text-sm">Rp {{ formatPrice(schedule?.priceVip || 0) }}</div>
                <div class="text-xs text-gray-500">Sisa: {{ schedule?.quotaVip || 0 }}</div>
              </button>
            </div>
          </div>

          <div class="mb-6">
            <div class="flex justify-between mb-4">
              <label class="font-medium">Data Penumpang</label>
              <button type="button" @click="addPassenger" class="text-sm text-blue-600">+ Tambah</button>
            </div>
            <div v-for="(p, i) in passengers" :key="i" class="border rounded-lg p-4 mb-4">
              <div class="flex justify-between mb-3">
                <h3 class="font-medium">Penumpang {{ i + 1 }}</h3>
                <button v-if="passengers.length > 1" type="button" @click="removePassenger(i)" class="text-sm text-red-600">Hapus</button>
              </div>
              <div class="grid gap-4">
                <input v-model="p.name" type="text" required class="w-full px-3 py-2 border rounded" placeholder="Nama Lengkap" />
                <div class="grid grid-cols-2 gap-4">
                  <input v-model.number="p.age" type="number" required min="1" class="px-3 py-2 border rounded" placeholder="Umur" />
                  <input v-model="p.idNumber" type="text" required class="px-3 py-2 border rounded" placeholder="Nomor KTP" />
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 rounded p-4 mb-6">
            <div class="flex justify-between items-center">
              <span class="font-semibold">Total</span>
              <span class="text-2xl font-bold text-blue-600">Rp {{ formatPrice(totalPrice) }}</span>
            </div>
            <p class="text-sm text-gray-600 mt-1">{{ passengers.length }} × Rp {{ formatPrice(pricePerSeat) }}</p>
          </div>

          <div v-if="error" class="bg-red-50 border border-red-200 rounded p-3 mb-4 text-sm text-red-800">{{ error }}</div>

          <button type="submit" :disabled="loading" class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400">
            {{ loading ? 'Memproses...' : 'Lanjut ke Pembayaran' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBookingStore } from '@/stores/booking'
import axios from 'axios'

const router = useRouter()
const route = useRoute()
const bookingStore = useBookingStore()

const schedule = ref(null)
const seatClass = ref('Ekonomi')
const passengers = ref([{ name: '', idNumber: '', age: '' }])
const loading = ref(false)
const error = ref(null)

const pricePerSeat = computed(() => {
  if (!schedule.value) return 0
  return seatClass.value === 'Ekonomi' ? schedule.value.priceEkonomi : schedule.value.priceVip
})

const totalPrice = computed(() => pricePerSeat.value * passengers.value.length)

function addPassenger() {
  passengers.value.push({ name: '', idNumber: '', age: '' })
}

function removePassenger(index) {
  passengers.value.splice(index, 1)
}

function formatPrice(price) {
  return new Intl.NumberFormat('id-ID').format(price)
}

function formatDateTime(date) {
  return new Date(date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

async function handleSubmit() {
  loading.value = true
  error.value = null
  try {
    const result = await bookingStore.createPassengerBooking({
      scheduleId: parseInt(route.params.scheduleId),
      seatClass: seatClass.value,
      passengers: passengers.value,
    })
    router.push(`/pembayaran/${result.data.code}`)
  } catch (err) {
    error.value = err.response?.data?.message || 'Terjadi kesalahan'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const scheduleId = route.params.scheduleId
  if (!scheduleId) {
    router.push('/')
    return
  }
  try {
    // ponytail: fetch from Person 1's schedule API, hardcoded endpoint for now
    const response = await axios.get(`http://localhost:3000/api/schedules/${scheduleId}`)
    schedule.value = response.data.data
  } catch (err) {
    error.value = 'Gagal memuat jadwal'
  }
})
</script>


