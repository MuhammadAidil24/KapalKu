// Format tampilan. Semua jam ditampilkan dalam WIB
const WIB = 'Asia/Jakarta'

const format = (opsi) => {
  const f = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, ...opsi })
  return (iso) => f.format(new Date(iso))
}

export const hariLengkap = format({
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export const jam = (iso) =>
  new Date(iso).toLocaleTimeString('en-GB', { timeZone: WIB, hour: '2-digit', minute: '2-digit' })

// Tanggal YYYY-MM-DD, enak untuk dibandingkan
export const kunciTanggal = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: WIB })

export const angka = (n) => n.toLocaleString('id-ID')
export const rupiah = (n) => `Rp ${angka(n)}`

export const hariSingkat = format({ day: 'numeric', month: 'short', year: 'numeric' })
