// Aturan tampilan pesanan. "sekarang" dikirim dari halaman supaya status ikut berubah
// sendiri ketika waktu bayar habis atau kapal berangkat
const waktu = (iso) => new Date(iso).getTime()

// MENUNGGU | AKTIF | SELESAI | BATAL, dipakai untuk tab dan bentuk kartu
export function kelompok(p, sekarang) {
  if (['CANCELLED', 'EXPIRED'].includes(p.status)) return 'BATAL'
  // Server menghanguskan pesanan tiap menit, jadi yang waktunya habis langsung dianggap hangus
  if (p.status === 'PENDING') return waktu(p.expiredAt) > sekarang ? 'MENUNGGU' : 'BATAL'
  if (p.status === 'PAID' && p.schedule.status === 'CANCELLED') return 'AKTIF' // masih bisa refund
  const batas = p.status === 'CHECKED_IN' ? p.schedule.arrivalAt : p.schedule.departureAt
  return p.schedule.status !== 'DEPARTED' && waktu(batas) > sekarang ? 'AKTIF' : 'SELESAI'
}

const HIJAU = 'bg-tertiary-fixed text-on-tertiary-fixed'
const BIRU = 'bg-secondary-fixed text-on-secondary-fixed'
const ABU = 'bg-surface-container-high text-on-surface-variant'
const MERAH = 'bg-error-container text-on-error-container'

export function label(p, sekarang) {
  const refund = p.refunds.at(-1)
  if (refund)
    return {
      REQUESTED: { teks: 'Refund diproses', warna: BIRU },
      APPROVED: { teks: 'Refund disetujui', warna: HIJAU },
      REJECTED: { teks: 'Refund ditolak', warna: MERAH },
    }[refund.status]
  if (p.status === 'CANCELLED') return { teks: 'Dibatalkan', warna: MERAH }
  const k = kelompok(p, sekarang)
  if (k === 'BATAL') return { teks: 'Waktu bayar habis', warna: ABU }
  if (k === 'MENUNGGU') return { teks: 'Menunggu pembayaran', warna: BIRU }
  if (p.status === 'CHECKED_IN')
    return { teks: k === 'AKTIF' ? 'Sudah check-in' : 'Perjalanan selesai', warna: HIJAU }
  if (k === 'SELESAI') return { teks: 'Jadwal sudah lewat', warna: ABU }
  if (p.schedule.status === 'CANCELLED') return { teks: 'Kapal batal berangkat', warna: MERAH }
  if (p.schedule.status === 'DELAYED') return { teks: 'Lunas, kapal ditunda', warna: BIRU }
  return { teks: 'Lunas, siap berangkat', warna: HIJAU }
}

// Harus sama dengan persenRefund di server/src/modules/booking/booking.service.js.
// Ini hanya untuk perkiraan di layar, nilai akhirnya tetap dihitung server
export function persenRefund(p, sekarang) {
  if (p.schedule.status === 'CANCELLED') return 100
  if (p.schedule.status === 'DEPARTED') return 0
  const sisaJam = (waktu(p.schedule.departureAt) - sekarang) / 3600000
  if (sisaJam >= 24) return 100
  return sisaJam >= 12 ? 50 : 0
}

export function sisaBayar(p, sekarang) {
  const detik = Math.max(0, Math.ceil((waktu(p.expiredAt) - sekarang) / 1000))
  const dua = (n) => String(n).padStart(2, '0')
  return `${dua(Math.floor(detik / 60))}:${dua(detik % 60)}`
}

export function durasi({ departureAt, arrivalAt }) {
  const menit = Math.round((waktu(arrivalAt) - waktu(departureAt)) / 60000)
  const teks = [menit >= 60 && `${Math.floor(menit / 60)} jam`, menit % 60 && `${menit % 60} menit`]
  return teks.filter(Boolean).join(' ')
}

// Jelatik memakai kamar tidur, kapal lain memakai kursi
export const sebutanTempat = (p) => (/jelatik/i.test(p.schedule.ship.name) ? 'Kamar' : 'Kursi')
