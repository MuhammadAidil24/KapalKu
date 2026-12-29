import { ref } from 'vue'
import { getPorts, getRoutes } from '@/services/scheduleService'

// Lintasan untuk halaman Cari Tiket dan footer. Diambil dari database sekali saja,
// lalu dipakai bersama oleh semua halaman
export const lintasan = ref([])
let permintaan = null

async function ambil() {
  const [p, r] = await Promise.all([getPorts(), getRoutes()])
  const nama = (id) => p.data.data.find((x) => x.id === id)?.name.replace('Pelabuhan ', '')

  // Beberapa kapal bisa punya lintasan yang sama, jadi cukup tampil sekali
  const unik = new Map()
  for (const { originPortId, destPortId } of r.data.data) {
    const id = `${originPortId}-${destPortId}`
    const l = unik.get(id) || {
      id,
      asal: nama(originPortId),
      tujuan: nama(destPortId),
      kapal: 0,
      to: { name: 'schedule-result', query: { origin: originPortId, destination: destPortId } },
    }
    l.kapal++
    unik.set(id, l)
  }
  lintasan.value = [...unik.values()].slice(0, 5)
}

export function muatLintasan() {
  // Kalau gagal, bagian lintasan cukup disembunyikan dan dicoba lagi di halaman berikutnya
  permintaan ??= ambil().catch(() => (permintaan = null))
}
