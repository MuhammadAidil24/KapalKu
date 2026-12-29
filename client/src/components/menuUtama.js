// Menu lengkap di header
export const menuHeader = [
  { label: 'Cari Tiket & Rute', to: { name: 'search-schedule' } },
  { label: 'Jadwal Keberangkatan', to: { name: 'schedule-result' } },
  { label: 'Cek Manifest & Kargo', to: { name: 'booking-passenger' } },
  { label: 'Mitra Armada', to: { name: 'search-schedule', hash: '#armada' } },
  { label: 'Riwayat Pesanan', to: { name: 'booking-history' } },
]

// Menu petugas: hanya halaman tugasnya. Pesan tiket untuk pembeli dimulai dari Loket Tunai,
// Pesanan Loket berisi pesanan yang dibuat petugas itu sendiri (cetak, batal, refund)
export const menuPetugas = [
  { label: 'Loket Tunai', to: { name: 'loket' } },
  { label: 'Scan Check-in', to: { name: 'scan-checkin' } },
  { label: 'Pesanan Loket', to: { name: 'booking-history' } },
]

// Menu ringkas di footer
export const menuUtama = [
  { label: 'Cari Tiket', to: { name: 'search-schedule' } },
  { label: 'Jadwal Keberangkatan', to: { name: 'schedule-result' } },
  { label: 'Mitra Armada', to: { name: 'search-schedule', hash: '#armada' } },
  { label: 'Riwayat Pesanan', to: { name: 'booking-history' } },
]
