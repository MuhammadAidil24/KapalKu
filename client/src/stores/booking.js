import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useBookingStore = defineStore('booking', () => {
  const tempBooking = ref(null)

  function saveBooking(data) {
    tempBooking.value = data
    localStorage.setItem('tempBooking', JSON.stringify(data))
  }

  function loadBooking() {
    const stored = localStorage.getItem('tempBooking')
    if (stored) {
      tempBooking.value = JSON.parse(stored)
    }
    return tempBooking.value
  }

  function clearBooking() {
    tempBooking.value = null
    localStorage.removeItem('tempBooking')
  }

  return { tempBooking, saveBooking, loadBooking, clearBooking }
})
