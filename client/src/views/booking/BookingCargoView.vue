<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-4xl mx-auto px-4">
      <h1 class="text-3xl font-bold mb-6">Booking Barang</h1>

      <div v-if="schedule" class="bg-white rounded-lg shadow p-6 mb-6">
        <h2 class="text-xl font-semibold mb-4">Informasi Jadwal</h2>
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div><span class="text-gray-600">Kapal:</span> {{ schedule.ship?.name }}</div>
          <div><span class="text-gray-600">Rute:</span> {{ schedule.route?.origin.name }} → {{ schedule.route?.destination.name }}</div>
          <div><span class="text-gray-600">Keberangkatan:</span> {{ formatDateTime(schedule.departureTime) }}</div>
          <div><span class="text-gray-600">Kapasitas Kargo:</span> {{ schedule.cargoCapacityKg }} kg</div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6">
        <form @submit.prevent="handleSubmit">
          <div class="mb-6">
            <div class="flex justify-between mb-4">
              <label class="font-medium">Data Barang</label>
              <button type="button" @click="addCargo" class="text-sm text-blue-600">+ Tambah Item</button>
            </div>
            <div v-for="(item, i) in cargoItems" :key="i" class="border rounded-lg p-4 mb-4">
              <div class="flex justify-between mb-3">
                <h3 class="font-medium">Item {{ i + 1 }}</h3>
                <button v-if="cargoItems.length > 1" type="button" @click="removeCargo(i)" class="text-sm text-red-600">Hapus</button>
              </div>
              <div class="grid gap-4">
                <input v-model="item.description" type="text" required class="w-full px-3 py-2 border rounded" placeholder="Deskripsi barang" />
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs text-gray-600 mb-1">Berat (kg)</label>
                    <input v-model.number="item.weightKg" type="number" required min="0.1" step="0.1" class="w-full px-3 py-2 border rounded" />
                  </div>
                  <div>
                    <label class="block text-xs text-gray-600 mb-1">Panjang (cm)</label>
                    <input v-model.number="item.lengthCm" type="number" required min="1" class="w-full px-3 py-2 border rounded" />
                  </div>
                  <div>
                    <label class="block text-xs text-gray-600 mb-1">Lebar (cm)</label>
                    <input v-model.number="item.widthCm" type="number" required min="1" class="w-full px-3 py-2 border rounded" />
                  </div>
                  <div>
                    <label class="block text-xs text-gray-600 mb-1">Tinggi (cm)</label>
                    <input v-model.number="item.heightCm" type="number" required min="1" class="w-full px-3 py-2 border rounded" />
                  </div>
                </div>
                <div class="text-sm text-gray-600">
                  Aktual: {{ item.weightKg || 0 }} kg | Volumetrik: {{ calculateVolumetric(item) }} kg | 
                  <span class="font-semibold">Dikenakan: {{ Math.max(item.weightKg || 0, calculateVolumetric(item)) }} kg</span>
                </div>
              </div>
            </div>
          </div>

          <div class="bg-gray-50 rounded p-4 mb-6">
            <div class="flex justify-between items-center">
              <span class="font-semibold">Total Berat</span>
              <span class="text-xl font-bold">{{ totalChargeableWeight }} kg</span>
            </div>
            <div class="flex justify-between items-center mt-2">
              <span class="font-semibold">Estimasi Harga</span>
              <span class="text-2xl font-bold text-blue-600">Rp {{ formatPrice(totalPrice) }}</span>
            </div>
            <p class="text-xs text-gray-600 mt-2">Tarif: Rp 5,000/kg</p>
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
const cargoItems = ref([{ description: '', weightKg: 0, lengthCm: 0, widthCm: 0, heightCm: 0 }])
const loading = ref(false)
const error = ref(null)

function calculateVolumetric(item) {
  if (!item.lengthCm || !item.widthCm || !item.heightCm) return 0
  return parseFloat(((item.lengthCm * item.widthCm * item.heightCm) / 5000).toFixed(2))
}

const totalChargeableWeight = computed(() => {
  return cargoItems.value.reduce((sum, item) => {
    return sum + Math.max(item.weightKg || 0, calculateVolumetric(item))
  }, 0).toFixed(2)
})

const totalPrice = computed(() => Math.ceil(totalChargeableWeight.value * 5000))

function addCargo() {
  cargoItems.value.push({ description: '', weightKg: 0, lengthCm: 0, widthCm: 0, heightCm: 0 })
}

function removeCargo(index) {
  cargoItems.value.splice(index, 1)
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
    const result = await bookingStore.createCargoBooking({
      scheduleId: parseInt(route.params.scheduleId),
      cargoItems: cargoItems.value,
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
    const response = await axios.get(`http://localhost:3000/api/schedules/${scheduleId}`)
    schedule.value = response.data.data
  } catch (err) {
    error.value = 'Gagal memuat jadwal'
  }
})
</script>


