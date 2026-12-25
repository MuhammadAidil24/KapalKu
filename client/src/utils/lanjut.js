// Halaman yang mau dibuka sebelum disuruh login, dari ?lanjut=
// Hanya menerima alamat di dalam website ini, supaya tidak bisa dipakai mengarahkan ke situs lain
export const tujuanSetelahLogin = (lanjut) =>
  typeof lanjut === 'string' && /^\/(?![/\\])/.test(lanjut) ? lanjut : { name: 'search-schedule' }
