import { ref } from 'vue'
import { defineStore } from 'pinia'
import { bookings as bookingsApi } from '@/services/api'

export const useBookingStore = defineStore('booking', () => {
  const bookings = ref([])
  const currentBooking = ref(null)
  const loading = ref(false)
  const error = ref(null)

  async function createPassengerBooking(data) {
    loading.value = true
    error.value = null
    try {
      const response = await bookingsApi.createPassenger(data)
      currentBooking.value = response.data.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createCargoBooking(data) {
    loading.value = true
    error.value = null
    try {
      const response = await bookingsApi.createCargo(data)
      currentBooking.value = response.data.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchMyBookings() {
    loading.value = true
    error.value = null
    try {
      const response = await bookingsApi.getMyBookings()
      bookings.value = response.data.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchBookingByCode(code) {
    loading.value = true
    error.value = null
    try {
      const response = await bookingsApi.getByCode(code)
      currentBooking.value = response.data.data
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function cancelBooking(code) {
    loading.value = true
    error.value = null
    try {
      const response = await bookingsApi.cancel(code)
      await fetchMyBookings() // Refresh list
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Terjadi kesalahan'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    bookings,
    currentBooking,
    loading,
    error,
    createPassengerBooking,
    createCargoBooking,
    fetchMyBookings,
    fetchBookingByCode,
    cancelBooking,
  }
})
