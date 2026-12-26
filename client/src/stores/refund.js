import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as refundService from '@/services/refundService'

// Dipakai bersama oleh halaman refund dan angka di menu samping admin
export const useRefundStore = defineStore('refund', () => {
  const daftar = ref([])
  const memuat = ref(false)
  const error = ref('')

  const menunggu = computed(() => daftar.value.filter((r) => r.status === 'REQUESTED'))

  async function muat() {
    memuat.value = true
    error.value = ''
    try {
      daftar.value = (await refundService.getRefunds()).data.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Tidak bisa terhubung ke server'
    } finally {
      memuat.value = false
    }
  }

  async function putuskan(id, status) {
    const hasil = (await refundService.decideRefund(id, status)).data.data
    daftar.value = daftar.value.map((r) => (r.id === id ? hasil : r))
  }

  return { daftar, memuat, error, menunggu, muat, putuskan }
})
