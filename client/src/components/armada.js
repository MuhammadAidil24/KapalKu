import { angka, rupiah } from '@/utils/format'

// Tampilan tiap kapal. Foto ada di client/public/armada. Kapal tanpa foto memakai ilustrasi
// GambarKapal.vue sesuai bentuk dan warnanya. Data lainnya dari GET /api/armada
const TAMPILAN = {
  'KM Jelatik': {
    ikon: 'directions_boat',
    foto: '/armada/km-jelatik.webp',
    bentuk: 'KAYU',
    warna: '#0d4f9e',
  },
  Nagaline: {
    ikon: 'speed',
    foto: '/armada/nagaline.webp',
    bentuk: 'CEPAT',
    warna: '#c8202f',
  },
  'Meranti Express': {
    ikon: 'anchor',
    foto: '/armada/meranti-express.webp',
    bentuk: 'TINGKAT',
    warna: '#1e2f5c',
  },
  Verando: {
    ikon: 'waves',
    foto: '/armada/verando.webp',
    bentuk: 'RINGKAS',
    warna: '#ea580c',
  },
}

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const singkat = (tempat) => tempat.replace('Pelabuhan ', '')
const lama = (menit) => `${Math.floor(menit / 60)} jam${menit % 60 ? ` ${menit % 60} menit` : ''}`

function ceritaRute(r) {
  if (!r.transitVehicle) return `Langsung dari ${r.origin} ke ${r.destination} tanpa transit.`
  const kendaraan = r.transitVehicle === 'BUS' ? 'bus' : 'mobil'
  const awal = r.transitFrom
    ? `Naik kapal dari ${r.origin} ke ${singkat(r.transitFrom)}, lanjut ${kendaraan}`
    : `Naik ${kendaraan} dari ${r.origin}`
  return r.transitTo
    ? `${awal} ke ${singkat(r.transitTo)}, lalu kapal ke ${r.destination}.`
    : `${awal} sampai ${r.destination}.`
}

// Mengubah satu kapal dari API jadi isi kartu. Rinciannya memakai arah berangkat (rute pertama)
export function isiKartu(k) {
  const tempat = `${angka(k.seatCapacity)} ${k.cabin ? 'kamar' : 'kursi'}`
  const kartu = {
    id: k.id,
    nama: k.name,
    ikon: 'directions_boat',
    bentuk: k.cabin ? 'KAYU' : 'CEPAT',
    ...TAMPILAN[k.name],
    tempat,
    rincian: [
      [k.cabin ? 'bed' : 'event_seat', tempat],
      k.cabin ? ['layers', `${k.decks} lantai`] : ['grid_view', `${k.seatsPerRow} kursi per baris`],
      ['package_2', `Barang ${angka(k.cargoCapacityKg)} kg`],
    ],
  }
  const [r] = k.routes
  if (!r) return kartu

  const kendaraan = r.transitVehicle === 'BUS' ? 'bus' : 'mobil'
  const tanda =
    r.days.length === 7 ? `${r.times.length} jadwal sehari` : `${r.days.length} hari seminggu`
  return {
    ...kartu,
    label: r.transitVehicle ? `Transit naik ${kendaraan}` : 'Langsung tanpa transit',
    langsung: !r.transitVehicle,
    tanda,
    lintasan: `${r.origin} ${k.routes.length > 1 ? '↔' : '→'} ${r.destination}`,
    harga: rupiah(Math.min(...k.routes.map((x) => x.price))),
    isi: ceritaRute(r),
    catatan: `Dari ${r.origin}: ${r.times.join(', ')} WIB`,
    rincian: [
      ...kartu.rincian,
      ['timer', `${r.minMinutes === r.maxMinutes ? 'Sekitar' : 'Mulai'} ${lama(r.minMinutes)}`],
      [
        r.transitVehicle === 'BUS'
          ? 'directions_bus'
          : r.transitVehicle
            ? 'directions_car'
            : 'trending_flat',
        r.transitVehicle ? `Transit ${kendaraan}` : 'Tanpa transit',
      ],
      [
        'calendar_month',
        r.days.length === 7 ? 'Setiap hari' : r.days.map((d) => HARI[d]).join(', '),
      ],
    ],
  }
}
