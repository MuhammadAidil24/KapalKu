import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSchedule } from '@/services/scheduleService'
import { useAuthStore } from '@/stores/auth'

// Bagian yang sama antara halaman booking penumpang dan barang:
// memuat jadwal dari ?scheduleId=, lalu mengirim pesanan
export function useBooking() {
  const route = useRoute()
  const router = useRouter()
  const auth = useAuthStore()

  const scheduleId = Number(route.query.scheduleId) || null
  const jumlahAwal = Math.max(1, Math.floor(Number(route.query.jumlah)) || 1)

  const jadwal = ref(null)
  const memuat = ref(!!scheduleId)
  const errorMuat = ref('')

  async function muatJadwal() {
    if (!scheduleId) return
    memuat.value = true
    errorMuat.value = ''
    try {
      jadwal.value = (await getSchedule(scheduleId)).data.data
    } catch (err) {
      errorMuat.value =
        err.response?.status === 404
          ? 'Jadwal ini tidak ditemukan. Pilih jadwal lain.'
          : 'Jadwal gagal dimuat. Pastikan server menyala, lalu coba lagi.'
    } finally {
      memuat.value = false
    }
  }
  onMounted(muatJadwal)

  const mengirim = ref(false)
  const errorKirim = ref('')

  // Mengembalikan status HTTP kalau gagal, supaya halaman bisa bereaksi (misal 409 = rebutan kursi)
  async function kirim(permintaan) {
    if (mengirim.value) return
    mengirim.value = true
    errorKirim.value = ''
    try {
      const booking = (await permintaan()).data.data
      // replace: tombol kembali tidak membuka form yang sudah terkirim
      // Petugas membuat pesanan untuk pembeli di loket, jadi lanjutnya ke bayar tunai
      await router.replace(
        auth.role === 'PETUGAS'
          ? { name: 'loket', query: { kode: booking.code } }
          : { name: 'payment', params: { bookingCode: booking.code } },
      )
    } catch (err) {
      errorKirim.value = err.response?.data?.message || 'Tidak bisa terhubung ke server'
      return err.response?.status
    } finally {
      mengirim.value = false
    }
  }

  return {
    scheduleId,
    jumlahAwal,
    jadwal,
    memuat,
    errorMuat,
    muatJadwal,
    mengirim,
    errorKirim,
    kirim,
  }
}
