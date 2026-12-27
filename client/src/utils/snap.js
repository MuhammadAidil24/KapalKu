// Memuat popup pembayaran Midtrans, cukup sekali selama website terbuka
let sedangMemuat

export function muatSnap({ snapUrl, clientKey }) {
  sedangMemuat ??= new Promise((berhasil, gagal) => {
    const script = document.createElement('script')
    script.src = snapUrl
    script.dataset.clientKey = clientKey
    script.onload = () => berhasil(window.snap)
    script.onerror = () => {
      script.remove()
      sedangMemuat = undefined // supaya bisa dicoba lagi
      gagal(new Error('Halaman pembayaran gagal dibuka. Cek koneksi internet, lalu coba lagi.'))
    }
    document.head.append(script)
  })
  return sedangMemuat
}
