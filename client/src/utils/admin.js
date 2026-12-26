// Tampilan yang dipakai bersama oleh halaman-halaman admin
const HIJAU = 'bg-tertiary-fixed text-on-tertiary-fixed'
const BIRU = 'bg-secondary-fixed text-on-secondary-fixed'
const ABU = 'bg-surface-container-high text-on-surface-variant'
const MERAH = 'bg-error-container text-on-error-container'

export const STATUS_JADWAL = {
  ON_TIME: { teks: 'Tepat waktu', warna: HIJAU },
  DELAYED: { teks: 'Ditunda', warna: BIRU },
  DEPARTED: { teks: 'Sudah berangkat', warna: ABU },
  CANCELLED: { teks: 'Dibatalkan', warna: MERAH },
}

// Server tidak mengubah status sendiri, jadi jadwal yang jamnya lewat ditandai di layar
export const labelJadwal = (j) =>
  ['ON_TIME', 'DELAYED'].includes(j.status) && new Date(j.departureAt) <= new Date()
    ? { teks: 'Jam sudah lewat', warna: ABU }
    : STATUS_JADWAL[j.status]

export function labelBayar({ status, booking }) {
  if (status === 'SUCCESS') {
    const refund = booking.refunds.at(-1)?.status
    if (refund === 'APPROVED') return { teks: 'Lunas, direfund', warna: ABU }
    if (refund === 'REQUESTED') return { teks: 'Lunas, minta refund', warna: BIRU }
    return { teks: 'Lunas', warna: HIJAU }
  }
  if (status === 'PENDING' && booking.status === 'PENDING') return { teks: 'Menunggu', warna: BIRU }
  return { teks: 'Tidak dibayar', warna: MERAH }
}

export const metodeBayar = (p) =>
  p.method === 'OFFLINE' ? 'Tunai di loket' : `Online (${p.provider || 'gateway'})`

export const kota = ({ origin, destination }) => `${origin.city} → ${destination.city}`

export const isiPesanan = ({ type, passengers, cargoItems }) =>
  type === 'BARANG' ? `${cargoItems.length} barang` : `${passengers.length} penumpang`

export const kursiTerisi = (j) => j.ship.seatCapacity - j.availableSeats

export const persen = (bagian, total) => (total ? Math.round((bagian / total) * 100) : 0)

// Tanggal YYYY-MM-DD digeser sekian hari
export function geserHari(tanggal, jumlah) {
  const t = new Date(`${tanggal}T00:00:00Z`)
  t.setUTCDate(t.getUTCDate() + jumlah)
  return t.toISOString().slice(0, 10)
}

// Tanggal Senin di minggu yang sama
export function awalMinggu(tanggal) {
  const hari = new Date(`${tanggal}T00:00:00Z`).getUTCDay() // 0 = Minggu
  return geserHari(tanggal, -((hari + 6) % 7))
}

export const pesanError = (err) => err.response?.data?.message || 'Tidak bisa terhubung ke server'
