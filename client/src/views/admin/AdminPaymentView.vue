<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const paymentPage = ref(null)
const ticketStatus = reactive({})
const cashTickets = ref([])
let toastTimer
let cashTicketKey = 0

const find = (id) => paymentPage.value.querySelector('#' + id)
const select = (selector) => paymentPage.value.querySelector(selector)
const selectAll = (selector) => paymentPage.value.querySelectorAll(selector)

function fillDemoNik() {
  find('posNik').value = '1471082201940001'
}

let currentActiveProofId = ''

function filterByTab(status, buttonElement) {
  // Update button styling
  if (buttonElement) {
    selectAll('#filterTabs .tab-btn').forEach((btn) => {
      btn.classList.remove('bg-primary', 'text-on-primary')
      btn.classList.add('text-on-surface-variant')
    })
    buttonElement.classList.add('bg-primary', 'text-on-primary')
    buttonElement.classList.remove('text-on-surface-variant')
  }

  // Filter table rows
  const rows = selectAll('#tableBody tr')
  rows.forEach((row) => {
    const rowStatus = row.getAttribute('data-status')
    if (status === 'all' || rowStatus === status) {
      row.style.display = ''
    } else {
      row.style.display = 'none'
    }
  })
}

function filterVessel(vesselName) {
  const rows = selectAll('#tableBody tr')
  rows.forEach((row) => {
    const vessel = row.getAttribute('data-vessel')
    if (vesselName === 'all' || vessel === vesselName) {
      row.style.display = ''
    } else {
      row.style.display = 'none'
    }
  })
}

function showToast(title, msg, isError = false) {
  const toast = find('toast')
  const toastTitle = find('toastTitle')
  const toastMsg = find('toastMessage')
  const toastIcon = find('toastIcon')

  toastTitle.textContent = title
  toastMsg.textContent = msg
  toastIcon.textContent = isError ? 'error' : 'check_circle'
  toastIcon.className = isError
    ? 'material-symbols-outlined text-error text-[24px]'
    : 'material-symbols-outlined text-tertiary-fixed text-[24px]'

  toast.classList.remove('hidden')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden')
  }, 3800)
}

function approveTicket(bookingId) {
  ticketStatus[bookingId] = 'success'
  showToast(
    'Transaksi Terverifikasi',
    `${bookingId} berhasil divalidasi. Manifest Ditjen Hubla diperbarui.`,
  )
}

function rejectTicket(bookingId) {
  if (
    confirm(
      `Konfirmasi tolak transaksi ${bookingId}? Status akan diubah menjadi Batal/Ditolak.`,
    )
  ) {
    ticketStatus[bookingId] = 'expired'
    showToast(
      'Transaksi Ditolak',
      `Notifikasi telah dikirimkan ke pemesan tiket ${bookingId}.`,
      true,
    )
  }
}

function previewProof(bookingId, name, amount, method, ref) {
  currentActiveProofId = bookingId
  find('modalBookingId').textContent = bookingId
  find('modalCustomerName').textContent = name
  find('modalAmount').textContent = amount
  find('modalMethod').textContent = method
  find('modalRef').textContent = ref

  const modal = find('proofModal')
  modal.classList.remove('hidden')
  modal.classList.add('flex')
}

function closeModal() {
  const modal = find('proofModal')
  modal.classList.add('hidden')
  modal.classList.remove('flex')
}

function approveFromModal() {
  closeModal()
  if (currentActiveProofId && !ticketStatus[currentActiveProofId])
    approveTicket(currentActiveProofId)
}

function printThermalTicket(id, name, vessel) {
  showToast(
    'Mencetak Boarding Pass...',
    `Mengirim tiket ${id} (${name} - ${vessel}) ke Thermal Printer 80mm.`,
  )
}

function showManifestDetail(id) {
  showToast(
    'Manifest Hubla Terintegrasi',
    `Manifest ${id} tervalidasi dengan data Dukcapil pusat.`,
  )
}

// Quick POS calculation logic
function calculateFare() {
  const selectedShip = select('input[name="pos_ship"]:checked')
  const selectedCategory = select('input[name="pos_category"]:checked').value

  let baseFare = parseInt(selectedShip.getAttribute('data-fare')) || 120000

  if (selectedCategory === 'anak') {
    baseFare = Math.round(baseFare * 0.5)
  } else if (selectedCategory === 'kendaraan') {
    baseFare = baseFare + 165000 // Tarif motor resmi pelabuhan
  }

  const formatted = 'Rp ' + baseFare.toLocaleString('id-ID')
  find('posTotalDisplay').textContent = formatted
  calculateChange()
}

function calculateChange() {
  const totalStr = find('posTotalDisplay').textContent.replace(/[^\d]/g, '')
  const total = parseInt(totalStr) || 0
  const paid = parseInt(find('cashPaid').value) || 0
  const change = paid - total

  const changeEl = find('cashChange')
  if (change < 0) {
    changeEl.textContent =
      'Kurang Rp ' + Math.abs(change).toLocaleString('id-ID')
    changeEl.className =
      'w-full bg-error-container text-on-error-container font-mono py-1.5 px-2.5 rounded-lg font-bold'
  } else {
    changeEl.textContent = 'Rp ' + change.toLocaleString('id-ID')
    changeEl.className =
      'w-full bg-surface-container-high text-primary font-mono py-1.5 px-2.5 rounded-lg font-bold'
  }
}

function handlePosSubmit() {
  const nik = find('posNik').value.trim()
  const name = find('posName').value.trim()
  const ship = select('input[name="pos_ship"]:checked').value
  const route = find('posRoute').value
  const total = find('posTotalDisplay').textContent

  if (!nik || nik.length < 16) {
    alert(
      'NIK Penumpang wajib 16 digit sesuai ketentuan Ditjen Perhubungan Laut!',
    )
    return
  }

  if (!name) {
    alert('Mohon masukkan nama penumpang!')
    return
  }

  // Insert new row directly to table (simulating real POS transaction)
  const newBookingId = 'KPK-2025-089' + Math.floor(Math.random() * 9 + 2)
  cashTickets.value.unshift({
    key: cashTicketKey++,
    bookingId: newBookingId,
    name,
    nik,
    ship,
    route,
    total,
  })

  showToast(
    'Tiket Loket Berhasil Diterbitkan!',
    `Mencetak Boarding Pass thermal ${newBookingId} untuk ${name}.`,
  )

  // Reset Form Input
  find('posName').value = ''
  find('posNik').value = ''
}

// Quick Search Filter Input Listener
function filterBySearch(e) {
  const val = e.target.value.toLowerCase()
  const rows = selectAll('#tableBody tr')
  rows.forEach((row) => {
    const text = row.innerText.toLowerCase()
    row.style.display = text.includes(val) ? '' : 'none'
  })
}

onMounted(calculateFare)
onBeforeUnmount(() => clearTimeout(toastTimer))
</script>

<template>
  <div class="kapalku-admin">
    <div
      class="bg-background font-body-md text-on-surface antialiased"
      ref="paymentPage"
    >
      <aside
        class="fixed left-0 top-0 h-full w-72 bg-primary-container text-on-primary z-50 flex flex-col justify-between shadow-[0_1px_12px_rgba(0,20,40,0.25)]"
        ><div class="flex flex-col"
          ><div
            class="h-16 px-space-lg flex items-center justify-between bg-primary/40"
            ><div class="flex items-center gap-space-sm"
              ><div
                class="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center text-on-secondary shadow-sm"
                ><span class="material-symbols-outlined text-[22px]"
                  >directions_boat</span
                ></div
              ><div class="flex flex-col"
                ><span
                  class="font-headline-sm text-headline-sm font-bold text-on-primary tracking-tight leading-none"
                  >KapalKu</span
                ><span
                  class="font-label-sm text-label-sm text-on-primary-container tracking-wider uppercase mt-0.5"
                  >Admin Port Ops</span
                ></div
              ></div
            ><span
              class="font-label-sm text-label-sm bg-secondary-container/20 text-secondary-fixed px-space-xs py-0.5 rounded"
              >v2.4</span
            ></div
          ><div class="px-space-md py-space-sm"
            ><div
              class="p-space-sm bg-surface-container-highest/10 rounded-lg flex items-center gap-space-sm mb-space-sm"
              ><span
                class="material-symbols-outlined text-secondary-fixed-dim text-[18px]"
                >anchor</span
              ><div class="flex flex-col min-w-0 flex-1"
                ><span
                  class="font-label-sm text-label-sm text-on-primary-container uppercase"
                  >Base Hub Pelabuhan</span
                ><span
                  class="font-label-md text-label-md text-on-primary font-semibold truncate"
                  >Sungai Duku (PKU)</span
                ></div
              ><div
                class="w-2 h-2 rounded-full bg-tertiary-fixed animate-pulse"
              ></div></div></div
          ><nav
            class="flex flex-col gap-1 px-space-md py-space-xs"
            data-active-classes="bg-secondary text-on-secondary font-semibold shadow-sm"
            ><span
              class="font-label-sm text-label-sm text-on-primary-container px-space-sm py-space-xs uppercase tracking-wider"
              >Manajemen Pelabuhan</span
            ><a
              class="flex items-center gap-space-sm px-space-sm py-2.5 rounded-lg text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors font-label-lg text-label-lg"
              data-path="dashboard-utama"
              href="#"
              ><span class="material-symbols-outlined text-[20px]"
                >dashboard</span
              ><span>Dashboard Utama</span></a
            ><a
              aria-current="page"
              class="flex items-center justify-between px-space-sm py-2.5 rounded-lg transition-colors bg-secondary text-on-secondary font-semibold shadow-sm"
              data-path="verifikasi-pembayaran"
              href="#"
              ><div class="flex items-center gap-space-sm"
                ><span class="material-symbols-outlined text-[20px]"
                  >receipt_long</span
                ><span>Payment View</span></div
              ><span
                class="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container font-bold px-1.5 py-0.5 rounded-full"
                >3 Baru</span
              ></a
            ><a
              class="flex items-center gap-space-sm px-space-sm py-2.5 rounded-lg text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors font-label-lg text-label-lg"
              data-path="kelola-jadwal"
              href="#"
              ><span class="material-symbols-outlined text-[20px]"
                >calendar_month</span
              ><span>Schedule View</span></a
            ><span
              class="font-label-sm text-label-sm text-on-primary-container px-space-sm pt-space-md pb-space-xs uppercase tracking-wider"
              >Armada Siap Layar</span
            ><div
              class="flex flex-col gap-0.5 px-space-xs text-on-primary-container"
              ><div
                class="flex items-center justify-between px-space-sm py-1.5 rounded hover:bg-primary/40 font-body-sm text-body-sm"
                ><span class="truncate">KM Jelatik</span
                ><span class="font-label-sm text-label-sm text-tertiary-fixed"
                  >Dermaga 1</span
                ></div
              ><div
                class="flex items-center justify-between px-space-sm py-1.5 rounded hover:bg-primary/40 font-body-sm text-body-sm"
                ><span class="truncate">Nagaline</span
                ><span class="font-label-sm text-label-sm text-tertiary-fixed"
                  >Dermaga 2</span
                ></div
              ><div
                class="flex items-center justify-between px-space-sm py-1.5 rounded hover:bg-primary/40 font-body-sm text-body-sm"
                ><span class="truncate">Meranti Express</span
                ><span
                  class="font-label-sm text-label-sm text-secondary-fixed-dim"
                  >Docking</span
                ></div
              ><div
                class="flex items-center justify-between px-space-sm py-1.5 rounded hover:bg-primary/40 font-body-sm text-body-sm"
                ><span class="truncate">Verando</span
                ><span class="font-label-sm text-label-sm text-tertiary-fixed"
                  >Siap Muat</span
                ></div
              ></div
            ></nav
          ></div
        ><div class="p-space-md bg-primary/40 flex flex-col gap-space-sm"
          ><a
            class="flex items-center justify-between px-space-sm py-2 rounded-lg bg-surface-container-highest/10 hover:bg-surface-container-highest/20 text-on-primary transition-colors font-label-md text-label-md"
            data-path="portal-publik"
            href="#"
            ><div class="flex items-center gap-space-sm"
              ><span
                class="material-symbols-outlined text-[18px] text-secondary-fixed"
                >open_in_new</span
              ><span>Portal Publik KapalKu</span></div
            ><span
              class="material-symbols-outlined text-[16px] text-on-primary-container"
              >arrow_forward</span
            ></a
          ><div class="flex items-center gap-space-sm pt-space-xs"
            ><div
              class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"
              ><span
                class="material-symbols-outlined text-on-primary text-[18px]"
                >person</span
              ></div
            ><div class="flex flex-col min-w-0 flex-1"
              ><span
                class="font-label-md text-label-md text-on-primary font-semibold truncate"
                >Capt. Ardiansyah</span
              ><span
                class="font-body-sm text-body-sm text-on-primary-container truncate"
                >Supervisi Dermaga</span
              ></div
            ><span
              class="material-symbols-outlined text-on-primary-container hover:text-on-primary cursor-pointer text-[18px]"
              >logout</span
            ></div
          ></div
        ></aside
      ><div class="pl-72"
        ><header
          class="fixed top-0 left-72 right-0 h-16 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 px-space-lg flex items-center justify-between"
          ><div class="flex items-center gap-space-md"
            ><div
              class="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1.5 rounded-full shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
              ><span
                class="w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim inline-block animate-ping"
              ></span
              ><span
                class="material-symbols-outlined text-secondary text-[18px]"
                >water</span
              ><span
                class="font-label-md text-label-md text-on-surface font-semibold"
                >Pelabuhan Sungai Duku</span
              ><span
                class="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed px-space-xs py-0.5 rounded font-bold"
                >Pasang Surut Normal (3.4m)</span
              ></div
            ><div
              class="hidden xl:flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm"
              ><span class="material-symbols-outlined text-[16px]"
                >schedule</span
              ><span>Operasional: 06:00 - 18:30 WIB</span></div
            ></div
          ><div class="flex items-center gap-space-md"
            ><div
              class="relative flex items-center justify-center w-10 h-10 rounded-lg hover:bg-surface-container-high cursor-pointer transition-colors text-on-surface-variant"
              ><span class="material-symbols-outlined text-[22px]"
                >notifications</span
              ><span
                class="absolute top-2 right-2 w-2 h-2 rounded-full bg-error ring-2 ring-surface"
              ></span></div
            ><div class="h-6 w-px bg-outline-variant"></div
            ><div class="flex items-center gap-space-sm"
              ><div class="flex flex-col text-right"
                ><span
                  class="font-label-md text-label-md font-semibold text-on-surface leading-tight"
                  >Loket Utama Sungai Duku</span
                ><span
                  class="font-label-sm text-label-sm text-tertiary-container font-semibold"
                  >Shift Pagi Active</span
                ></div
              ><div
                class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"
                ><span
                  class="material-symbols-outlined text-on-primary text-[18px]"
                  >person</span
                ></div
              ></div
            ></div
          ></header
        ><main
          class="relative pt-16 w-full px-space-lg py-space-lg bg-background"
          ><div class="flex flex-col w-full gap-space-lg">
            <!-- Top Bar: Operational Context & Quick Search / Live Status -->
            <div
              class="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm"
            >
              <div class="flex flex-col gap-1">
                <div class="flex items-center gap-2">
                  <span
                    class="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded font-bold uppercase tracking-wider"
                    >Shift 01 - Pagi</span
                  >
                  <span
                    class="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim"
                  ></span>
                  <span
                    class="font-label-sm text-label-sm text-on-surface-variant font-semibold"
                    >Integrasi SISPRO Hubla Aktif</span
                  >
                  <span
                    class="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim"
                  ></span>
                  <span
                    class="font-label-sm text-label-sm text-on-surface-variant"
                    >Gate Pelabuhan: Buka</span
                  >
                </div>
                <h1
                  class="font-headline-lg text-headline-lg text-primary font-bold tracking-tight"
                  >Verifikasi Pembayaran & Loket Dermaga</h1
                >
                <p class="font-body-md text-body-md text-on-surface-variant"
                  >Rekonsiliasi transaksi transfer perbankan, VA, QRIS serta
                  penerbitan tiket cepat loket fisik Sungai Duku.</p
                >
              </div>
              <div
                class="flex flex-wrap items-center gap-space-sm w-full xl:w-auto"
              >
                <div class="relative flex-1 sm:w-72">
                  <span
                    class="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-[20px]"
                    >search</span
                  >
                  <input
                    class="w-full pl-10 pr-4 py-2 bg-surface-container-low text-on-surface rounded-lg font-body-md text-body-md outline-none focus:ring-2 focus:ring-secondary transition-all"
                    id="quickSearchInput"
                    @input="filterBySearch"
                    placeholder="Cari Kode Booking / NIK / Nama..."
                    type="text"
                  />
                </div>
                <button
                  class="flex items-center gap-1.5 px-space-md py-2 bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold rounded-lg hover:bg-surface-container-highest transition-colors"
                >
                  <span class="material-symbols-outlined text-[18px]"
                    >sync</span
                  >
                  <span>Sinkron Bank</span>
                </button>
                <button
                  class="flex items-center gap-1.5 px-space-md py-2 bg-primary text-on-primary font-label-md text-label-md font-semibold rounded-lg hover:bg-primary-container transition-colors shadow-sm"
                >
                  <span class="material-symbols-outlined text-[18px]"
                    >point_of_sale</span
                  >
                  <span>Tutup Buku Kas</span>
                </button>
              </div>
            </div>
            <!-- Financial & Cashier Metrics Grid -->
            <div
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md"
            >
              <!-- Card 1: Kas Tunai Loket -->
              <div
                class="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-center justify-between mb-2">
                  <span
                    class="font-label-sm text-label-sm uppercase font-bold text-on-surface-variant tracking-wider"
                    >Kas Tunai Fisik (Drawer)</span
                  >
                  <div
                    class="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >payments</span
                    >
                  </div>
                </div>
                <div>
                  <div
                    class="font-headline-xl text-headline-xl font-bold text-primary tracking-tight"
                    >Rp 42.600.000</div
                  >
                  <div
                    class="flex items-center gap-1 mt-1 text-on-surface-variant font-body-sm text-body-sm"
                  >
                    <span
                      class="text-tertiary-container font-semibold flex items-center"
                      ><span class="material-symbols-outlined text-[16px]"
                        >arrow_upward</span
                      >
                      108 Tiket</span
                    >
                    <span>• Setoran fisik loket dermaga</span>
                  </div>
                </div>
                <div
                  class="mt-3 pt-3 bg-surface-container-low/50 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm"
                >
                  <span>Brankas Loket A & B</span>
                  <span class="font-semibold text-secondary"
                    >Valid Sesuai Manifest</span
                  >
                </div>
              </div>
              <!-- Card 2: Pembayaran Digital Masuk -->
              <div
                class="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-center justify-between mb-2">
                  <span
                    class="font-label-sm text-label-sm uppercase font-bold text-on-surface-variant tracking-wider"
                    >Digital Gateway (Online)</span
                  >
                  <div
                    class="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >account_balance</span
                    >
                  </div>
                </div>
                <div>
                  <div
                    class="font-headline-xl text-headline-xl font-bold text-primary tracking-tight"
                    >Rp 141.650.000</div
                  >
                  <div
                    class="flex items-center gap-1 mt-1 text-on-surface-variant font-body-sm text-body-sm"
                  >
                    <span
                      class="text-tertiary-container font-semibold flex items-center"
                      ><span class="material-symbols-outlined text-[16px]"
                        >trending_up</span
                      >
                      374 Tiket</span
                    >
                    <span>• QRIS, Mandiri, BRI, BNI, BCA</span>
                  </div>
                </div>
                <div
                  class="mt-3 pt-3 bg-surface-container-low/50 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm"
                >
                  <span>Auto-Settlement H+0</span>
                  <span class="font-semibold text-tertiary-container"
                    >Lancar (99.8%)</span
                  >
                </div>
              </div>
              <!-- Card 3: Verifikasi Manual -->
              <div
                class="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-center justify-between mb-2">
                  <span
                    class="font-label-sm text-label-sm uppercase font-bold text-on-surface-variant tracking-wider"
                    >Verifikasi Manual</span
                  >
                  <div
                    class="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center animate-pulse"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >pending_actions</span
                    >
                  </div>
                </div>
                <div>
                  <div class="flex items-baseline gap-2">
                    <span
                      class="font-headline-xl text-headline-xl font-bold text-error tracking-tight"
                      >6</span
                    >
                    <span
                      class="font-headline-sm text-headline-sm font-semibold text-error"
                      >Tiket Antre</span
                    >
                  </div>
                  <div
                    class="flex items-center gap-1 mt-1 text-on-surface-variant font-body-sm text-body-sm"
                  >
                    <span>Perlu pencocokan mutasi rekening bank</span>
                  </div>
                </div>
                <div
                  class="mt-3 pt-3 bg-error-container/40 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-on-error-container font-label-sm text-label-sm"
                >
                  <span>SLA Maks. 10 Menit</span>
                  <span
                    class="font-bold underline cursor-pointer"
                    @click="filterByTab('pending')"
                    >Periksa Sekarang →</span
                  >
                </div>
              </div>
              <!-- Card 4: Total Tiket Berhasil -->
              <div
                class="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-center justify-between mb-2">
                  <span
                    class="font-label-sm text-label-sm uppercase font-bold text-on-surface-variant tracking-wider"
                    >Boarding Pass Terbit</span
                  >
                  <div
                    class="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >confirmation_number</span
                    >
                  </div>
                </div>
                <div>
                  <div class="flex items-baseline gap-2">
                    <span
                      class="font-headline-xl text-headline-xl font-bold text-primary tracking-tight"
                      >482</span
                    >
                    <span
                      class="font-label-lg text-label-lg text-on-surface-variant font-semibold"
                      >Penumpang</span
                    >
                  </div>
                  <div
                    class="flex items-center gap-1 mt-1 text-on-surface-variant font-body-sm text-body-sm"
                  >
                    <span>91% Kapasitas 4 Kapal Pagi</span>
                  </div>
                </div>
                <div
                  class="mt-3 pt-3 bg-surface-container-low/50 -mx-space-lg -mb-space-lg px-space-lg py-2 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm"
                >
                  <span>Manifest Resmi Ditjen Hubla</span>
                  <span class="font-semibold text-tertiary-container"
                    >Tervalidasi</span
                  >
                </div>
              </div>
            </div>
            <!-- Main Split Layout: Verifikasi Table (Left/Wider) + Quick POS Cashier Desk (Right) -->
            <div
              class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start"
            >
              <!-- LEFT PANEL: Interactive Table & Filters (Cols 1 to 8) -->
              <div class="lg:col-span-8 flex flex-col gap-space-md">
                <!-- Filter Tabs Container -->
                <div
                  class="bg-surface-container-lowest p-2 rounded-xl shadow-sm flex flex-wrap items-center justify-between gap-2"
                >
                  <div
                    class="flex flex-wrap items-center gap-1"
                    id="filterTabs"
                  >
                    <button
                      class="tab-btn px-3 py-1.5 rounded-lg font-label-md text-label-md font-semibold bg-primary text-on-primary shadow-sm transition-all"
                      @click="filterByTab('all', $event.currentTarget)"
                    >
                      Semua Transaksi <span class="ml-1 opacity-80">(494)</span>
                    </button>
                    <button
                      class="tab-btn px-3 py-1.5 rounded-lg font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container-high transition-all flex items-center gap-1.5"
                      @click="filterByTab('pending', $event.currentTarget)"
                    >
                      Menunggu Verifikasi
                      <span
                        class="bg-error text-on-error text-label-sm font-bold px-1.5 py-0.2 rounded-full"
                        >6</span
                      >
                    </button>
                    <button
                      class="tab-btn px-3 py-1.5 rounded-lg font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container-high transition-all"
                      @click="filterByTab('success', $event.currentTarget)"
                    >
                      Terverifikasi (Lunas)
                    </button>
                    <button
                      class="tab-btn px-3 py-1.5 rounded-lg font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container-high transition-all"
                      @click="filterByTab('cash', $event.currentTarget)"
                    >
                      Tunai Loket Dermaga
                    </button>
                    <button
                      class="tab-btn px-3 py-1.5 rounded-lg font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container-high transition-all"
                      @click="filterByTab('expired', $event.currentTarget)"
                    >
                      Gagal / Kedaluwarsa
                    </button>
                  </div>
                  <div class="flex items-center gap-2 px-2">
                    <span
                      class="font-body-sm text-body-sm text-on-surface-variant"
                      >Vessel Filter:</span
                    >
                    <select
                      class="bg-surface-container-low text-on-surface font-label-sm text-label-sm rounded-lg px-2.5 py-1.5 outline-none font-semibold"
                      id="vesselSelectFilter"
                      @change="filterVessel($event.target.value)"
                    >
                      <option value="all">Semua Armada Kapal</option>
                      <option value="KM Jelatik">KM Jelatik (07:30)</option>
                      <option value="Nagaline">Nagaline (09:00)</option>
                      <option value="Meranti Express"
                        >Meranti Express (11:30)</option
                      >
                      <option value="Verando">Verando (13:30)</option>
                    </select>
                  </div>
                </div>
                <!-- Verification Table Card -->
                <div
                  class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col"
                >
                  <div class="overflow-x-auto">
                    <table
                      class="w-full text-left border-collapse"
                      id="transactionTable"
                    >
                      <thead>
                        <tr
                          class="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider"
                        >
                          <th class="py-3 px-4 font-bold"
                            >Booking / Manifest</th
                          >
                          <th class="py-3 px-4 font-bold">Waktu & Penumpang</th>
                          <th class="py-3 px-4 font-bold">Armada & Rute</th>
                          <th class="py-3 px-4 font-bold"
                            >Metode / Ref Mutasi</th
                          >
                          <th class="py-3 px-4 font-bold text-right"
                            >Tarif Resmi</th
                          >
                          <th class="py-3 px-4 font-bold text-center"
                            >Status</th
                          >
                          <th class="py-3 px-4 font-bold text-center"
                            >Aksi Loket</th
                          >
                        </tr>
                      </thead>
                      <tbody
                        class="divide-y-0 divide-transparent font-body-sm text-body-sm"
                        id="tableBody"
                      >
                        <tr
                          v-for="ticket in cashTickets"
                          :key="ticket.key"
                          class="hover:bg-surface-container-low/40 transition-colors group bg-surface-container-low/30"
                          data-status="cash"
                          :data-vessel="ticket.ship"
                        >
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-primary"
                                >{{ ticket.bookingId }}</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant font-mono"
                                >MNF: 1401/{{
                                  ticket.ship.substring(0, 3).toUpperCase()
                                }}/NEW</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-tertiary-container font-semibold mt-1"
                                >Dermaga Utama (Go-Show)</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-on-surface"
                                >{{ ticket.name }}</span
                              >
                              <span
                                class="text-on-surface-variant font-mono text-[11px]"
                                >NIK: {{ ticket.nik }}</span
                              >
                              <span
                                class="text-on-surface-variant text-[11px] mt-0.5"
                                >Baru Saja • Loket 01</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-secondary"
                                >{{ ticket.ship }}</span
                              >
                              <span
                                class="text-on-surface text-[12px] font-medium"
                                >{{
                                  ticket.route === 'PKU-TJB'
                                    ? 'Sungai Duku → Tj. Buton'
                                    : 'Sungai Duku → Selatpanjang'
                                }}</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant"
                                >Go-Show Dermaga</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <div
                                class="flex items-center gap-1 font-semibold text-on-surface"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px] text-tertiary-container"
                                  >payments</span
                                >
                                <span>Tunai Kasir POS</span>
                              </div>
                              <span
                                class="font-mono text-on-surface-variant text-[11px]"
                                >PETUGAS: KASIR-01</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-tertiary-container mt-0.5"
                                >Lunas Diterima</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top text-right">
                            <span
                              class="font-label-md text-label-md font-bold text-primary"
                              >{{ ticket.total }}</span
                            >
                            <span
                              class="block font-label-sm text-label-sm text-on-surface-variant"
                              >Tarif Resmi Hubla</span
                            >
                          </td>
                          <td class="py-3.5 px-4 align-top text-center">
                            <span
                              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold"
                            >
                              <span
                                class="w-1.5 h-1.5 rounded-full bg-secondary"
                              ></span>
                              Tunai Kasir
                            </span>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex items-center justify-center gap-1">
                              <button
                                @click="
                                  printThermalTicket(
                                    ticket.bookingId,
                                    ticket.name,
                                    ticket.ship,
                                  )
                                "
                                title="Cetak Ulang Tiket"
                                class="px-2.5 py-1 bg-secondary text-on-secondary hover:bg-primary font-label-sm text-label-sm font-semibold rounded-lg flex items-center gap-1 transition-colors"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px]"
                                  >print</span
                                >
                                Cetak
                              </button>
                            </div>
                          </td>
                        </tr>
                        <!-- Row 1: PENDING MANUAL VERIFICATION -->
                        <tr
                          class="hover:bg-surface-container-low/40 transition-colors group"
                          :class="{
                            'opacity-50':
                              ticketStatus['KPK-2025-0891'] === 'expired',
                          }"
                          :data-status="
                            ticketStatus['KPK-2025-0891'] || 'pending'
                          "
                          data-vessel="Nagaline"
                        >
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-primary"
                                >KPK-2025-0891</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant font-mono"
                                >MNF: 1401/NGL/090</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-secondary font-semibold mt-1"
                                >Dermaga 2 (Pintu A)</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-on-surface"
                                >Zulham Efendi</span
                              >
                              <span
                                class="text-on-surface-variant font-mono text-[11px]"
                                >NIK: 1471081905880003</span
                              >
                              <span
                                class="text-on-surface-variant text-[11px] mt-0.5"
                                >Hari Ini • 08:24 WIB</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-secondary"
                                >Nagaline</span
                              >
                              <span
                                class="text-on-surface text-[12px] font-medium"
                                >Sungai Duku → Selatpanjang</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant"
                                >Dewasa • Deck Eksekutif</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <div
                                class="flex items-center gap-1 font-semibold text-on-surface"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px] text-secondary"
                                  >account_balance</span
                                >
                                <span>Bank Mandiri VA</span>
                              </div>
                              <span
                                class="font-mono text-on-surface-variant text-[11px]"
                                >REF: 8903-8821-4902</span
                              >
                              <a
                                class="font-label-sm text-label-sm text-secondary underline hover:text-on-secondary-container mt-1 inline-flex items-center gap-0.5"
                                href="#"
                                @click.prevent="
                                  previewProof(
                                    'KPK-2025-0891',
                                    'Zulham Efendi',
                                    'Rp 210.000',
                                    'Mandiri Transfer',
                                    'REF-8903-8821-4902',
                                  )
                                "
                              >
                                <span
                                  class="material-symbols-outlined text-[14px]"
                                  >attachment</span
                                >
                                Bukti Struk JPG
                              </a>
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top text-right">
                            <span
                              class="font-label-md text-label-md font-bold text-primary"
                              >Rp 210.000</span
                            >
                            <span
                              class="block font-label-sm text-label-sm text-on-surface-variant"
                              >Tarif Pokok + Pas</span
                            >
                          </td>
                          <td class="py-3.5 px-4 align-top text-center"
                            ><template
                              v-if="ticketStatus['KPK-2025-0891'] === 'success'"
                            >
                              <span
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                              >
                                <span
                                  class="w-1.5 h-1.5 rounded-full bg-secondary"
                                ></span>
                                Lunas (E-Pass)
                              </span> </template
                            ><template
                              v-else-if="
                                ticketStatus['KPK-2025-0891'] === 'expired'
                              "
                            >
                              <span
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                              >
                                Ditolak Kasir
                              </span> </template
                            ><template v-else>
                              <span
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                              >
                                <span
                                  class="w-1.5 h-1.5 rounded-full bg-error animate-ping"
                                ></span>
                                Menunggu Verifikasi
                              </span>
                            </template></td
                          >
                          <td class="py-3.5 px-4 align-top"
                            ><template
                              v-if="ticketStatus['KPK-2025-0891'] === 'success'"
                            >
                              <div
                                class="flex items-center justify-center gap-1"
                              >
                                <button
                                  @click="
                                    printThermalTicket(
                                      'KPK-2025-0891',
                                      'Penumpang',
                                      'Nagaline',
                                    )
                                  "
                                  title="Cetak Boarding Pass Fisik"
                                  class="px-2 py-1 bg-surface-container-high text-on-surface hover:bg-surface-container-highest rounded-lg font-label-sm text-label-sm flex items-center gap-1 font-semibold transition-colors"
                                >
                                  <span
                                    class="material-symbols-outlined text-[16px]"
                                    >print</span
                                  >
                                  Boarding Pass
                                </button>
                              </div> </template
                            ><template
                              v-else-if="
                                ticketStatus['KPK-2025-0891'] === 'expired'
                              "
                              ><span
                                class="font-label-sm text-label-sm text-outline"
                                >Dibatalkan</span
                              ></template
                            ><template v-else>
                              <div
                                class="flex items-center justify-center gap-1"
                              >
                                <button
                                  class="p-1.5 bg-secondary text-on-secondary hover:bg-primary rounded-lg transition-colors shadow-sm"
                                  @click="approveTicket('KPK-2025-0891')"
                                  title="Verifikasi & Cetak Boarding Pass"
                                >
                                  <span
                                    class="material-symbols-outlined text-[18px]"
                                    >verified</span
                                  >
                                </button>
                                <button
                                  class="p-1.5 bg-surface-container-high text-error hover:bg-error-container rounded-lg transition-colors"
                                  @click="rejectTicket('KPK-2025-0891')"
                                  title="Tolak / Bukti Palsu"
                                >
                                  <span
                                    class="material-symbols-outlined text-[18px]"
                                    >cancel</span
                                  >
                                </button>
                              </div>
                            </template></td
                          >
                        </tr>
                        <!-- Row 2: OFFLINE CASH DESK (LUNAS) -->
                        <tr
                          class="hover:bg-surface-container-low/40 transition-colors group bg-surface-container-low/20"
                          data-status="cash"
                          data-vessel="KM Jelatik"
                        >
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-primary"
                                >KPK-2025-0890</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant font-mono"
                                >MNF: 1401/JLT/073</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-tertiary-container font-semibold mt-1"
                                >Dermaga 1 (Boarding)</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-on-surface"
                                >Hj. Siti Rohana</span
                              >
                              <span
                                class="text-on-surface-variant font-mono text-[11px]"
                                >NIK: 1403015409670001</span
                              >
                              <span
                                class="text-on-surface-variant text-[11px] mt-0.5"
                                >Hari Ini • 08:18 WIB (Loket 01)</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-secondary"
                                >KM Jelatik</span
                              >
                              <span
                                class="text-on-surface text-[12px] font-medium"
                                >Sungai Duku → Tanjung Buton</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant"
                                >Dewasa • Reguler Deck</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <div
                                class="flex items-center gap-1 font-semibold text-on-surface"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px] text-tertiary-container"
                                  >payments</span
                                >
                                <span>Tunai Loket 01</span>
                              </div>
                              <span
                                class="font-mono text-on-surface-variant text-[11px]"
                                >PETUGAS: KASIR-04</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-tertiary-container mt-0.5"
                                >Uang Pas Diterima</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top text-right">
                            <span
                              class="font-label-md text-label-md font-bold text-primary"
                              >Rp 120.000</span
                            >
                            <span
                              class="block font-label-sm text-label-sm text-on-surface-variant"
                              >Tarif Resmi Hubla</span
                            >
                          </td>
                          <td class="py-3.5 px-4 align-top text-center">
                            <span
                              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold"
                            >
                              <span
                                class="w-1.5 h-1.5 rounded-full bg-secondary"
                              ></span>
                              Tunai Kasir
                            </span>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex items-center justify-center gap-1">
                              <button
                                class="px-2.5 py-1 bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-label-sm text-label-sm font-semibold rounded-lg flex items-center gap-1 transition-colors"
                                @click="
                                  printThermalTicket(
                                    'KPK-2025-0890',
                                    'Hj. Siti Rohana',
                                    'KM Jelatik',
                                  )
                                "
                                title="Cetak Ulang Struk Thermal"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px]"
                                  >print</span
                                >
                                Cetak
                              </button>
                            </div>
                          </td>
                        </tr>
                        <!-- Row 3: QRIS DIGITAL AUTO-VERIFIED -->
                        <tr
                          class="hover:bg-surface-container-low/40 transition-colors group"
                          data-status="success"
                          data-vessel="Meranti Express"
                        >
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-primary"
                                >KPK-2025-0889</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant font-mono"
                                >MNF: 1401/MRT/115</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-secondary font-semibold mt-1"
                                >Dermaga 3</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-on-surface"
                                >Ferry Kurniawan (2 Pax)</span
                              >
                              <span
                                class="text-on-surface-variant font-mono text-[11px]"
                                >NIK: 1471011202950004</span
                              >
                              <span
                                class="text-on-surface-variant text-[11px] mt-0.5"
                                >Hari Ini • 08:12 WIB</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-secondary"
                                >Meranti Express</span
                              >
                              <span
                                class="text-on-surface text-[12px] font-medium"
                                >Sungai Duku → Selatpanjang</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant"
                                >2 Dewasa • Fast Boat VIP</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <div
                                class="flex items-center gap-1 font-semibold text-on-surface"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px] text-secondary"
                                  >qr_code_2</span
                                >
                                <span>QRIS Dinamis</span>
                              </div>
                              <span
                                class="font-mono text-on-surface-variant text-[11px]"
                                >NMID: ID102003928172</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-tertiary-container mt-0.5"
                                >Auto-Reconciled</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top text-right">
                            <span
                              class="font-label-md text-label-md font-bold text-primary"
                              >Rp 480.000</span
                            >
                            <span
                              class="block font-label-sm text-label-sm text-on-surface-variant"
                              >2x @Rp 240.000</span
                            >
                          </td>
                          <td class="py-3.5 px-4 align-top text-center">
                            <span
                              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                            >
                              <span
                                class="w-1.5 h-1.5 rounded-full bg-secondary"
                              ></span>
                              Lunas (E-Pass)
                            </span>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex items-center justify-center gap-1">
                              <button
                                class="p-1.5 bg-surface-container-high text-on-surface hover:bg-surface-container-highest rounded-lg transition-colors"
                                @click="
                                  printThermalTicket(
                                    'KPK-2025-0889',
                                    'Ferry Kurniawan',
                                    'Meranti Express',
                                  )
                                "
                                title="Cetak Boarding Pass Fisik"
                              >
                                <span
                                  class="material-symbols-outlined text-[18px]"
                                  >receipt</span
                                >
                              </button>
                              <button
                                class="p-1.5 bg-surface-container-high text-on-surface hover:bg-surface-container-highest rounded-lg transition-colors"
                                @click="showManifestDetail('KPK-2025-0889')"
                                title="Detail Manifest Penumpang"
                              >
                                <span
                                  class="material-symbols-outlined text-[18px]"
                                  >badge</span
                                >
                              </button>
                            </div>
                          </td>
                        </tr>
                        <!-- Row 4: PENDING MANUAL VERIFICATION (TRANSFER BRI) -->
                        <tr
                          class="hover:bg-surface-container-low/40 transition-colors group"
                          :class="{
                            'opacity-50':
                              ticketStatus['KPK-2025-0888'] === 'expired',
                          }"
                          :data-status="
                            ticketStatus['KPK-2025-0888'] || 'pending'
                          "
                          data-vessel="Verando"
                        >
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-primary"
                                >KPK-2025-0888</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant font-mono"
                                >MNF: 1401/VRD/133</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-secondary font-semibold mt-1"
                                >Dermaga 2</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-on-surface"
                                >Agus Setiawan (Kargo Sepeda Motor)</span
                              >
                              <span
                                class="text-on-surface-variant font-mono text-[11px]"
                                >NIK: 1403092207830002</span
                              >
                              <span
                                class="text-on-surface-variant text-[11px] mt-0.5"
                                >Hari Ini • 08:05 WIB</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-secondary"
                                >Verando</span
                              >
                              <span
                                class="text-on-surface text-[12px] font-medium"
                                >Sungai Duku → Tanjung Buton</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-on-surface-variant"
                                >1 Motor Bebek + 1 Pengendara</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <div
                                class="flex items-center gap-1 font-semibold text-on-surface"
                              >
                                <span
                                  class="material-symbols-outlined text-[16px] text-secondary"
                                  >account_balance</span
                                >
                                <span>Bank BRI VA</span>
                              </div>
                              <span
                                class="font-mono text-on-surface-variant text-[11px]"
                                >REF: 0019-9948-2831</span
                              >
                              <a
                                class="font-label-sm text-label-sm text-secondary underline hover:text-on-secondary-container mt-1 inline-flex items-center gap-0.5"
                                href="#"
                                @click.prevent="
                                  previewProof(
                                    'KPK-2025-0888',
                                    'Agus Setiawan',
                                    'Rp 295.000',
                                    'BRI Transfer',
                                    'REF-0019-9948-2831',
                                  )
                                "
                              >
                                <span
                                  class="material-symbols-outlined text-[14px]"
                                  >attachment</span
                                >
                                Cek Mutasi Slip
                              </a>
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top text-right">
                            <span
                              class="font-label-md text-label-md font-bold text-primary"
                              >Rp 295.000</span
                            >
                            <span
                              class="block font-label-sm text-label-sm text-on-surface-variant"
                              >Kendaraan Gol. II</span
                            >
                          </td>
                          <td class="py-3.5 px-4 align-top text-center"
                            ><template
                              v-if="ticketStatus['KPK-2025-0888'] === 'success'"
                            >
                              <span
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                              >
                                <span
                                  class="w-1.5 h-1.5 rounded-full bg-secondary"
                                ></span>
                                Lunas (E-Pass)
                              </span> </template
                            ><template
                              v-else-if="
                                ticketStatus['KPK-2025-0888'] === 'expired'
                              "
                            >
                              <span
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                              >
                                Ditolak Kasir
                              </span> </template
                            ><template v-else>
                              <span
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                              >
                                <span
                                  class="w-1.5 h-1.5 rounded-full bg-error animate-ping"
                                ></span>
                                Menunggu Verifikasi
                              </span>
                            </template></td
                          >
                          <td class="py-3.5 px-4 align-top"
                            ><template
                              v-if="ticketStatus['KPK-2025-0888'] === 'success'"
                            >
                              <div
                                class="flex items-center justify-center gap-1"
                              >
                                <button
                                  @click="
                                    printThermalTicket(
                                      'KPK-2025-0888',
                                      'Penumpang',
                                      'Nagaline',
                                    )
                                  "
                                  title="Cetak Boarding Pass Fisik"
                                  class="px-2 py-1 bg-surface-container-high text-on-surface hover:bg-surface-container-highest rounded-lg font-label-sm text-label-sm flex items-center gap-1 font-semibold transition-colors"
                                >
                                  <span
                                    class="material-symbols-outlined text-[16px]"
                                    >print</span
                                  >
                                  Boarding Pass
                                </button>
                              </div> </template
                            ><template
                              v-else-if="
                                ticketStatus['KPK-2025-0888'] === 'expired'
                              "
                              ><span
                                class="font-label-sm text-label-sm text-outline"
                                >Dibatalkan</span
                              ></template
                            ><template v-else>
                              <div
                                class="flex items-center justify-center gap-1"
                              >
                                <button
                                  class="p-1.5 bg-secondary text-on-secondary hover:bg-primary rounded-lg transition-colors shadow-sm"
                                  @click="approveTicket('KPK-2025-0888')"
                                  title="Verifikasi & Cetak Boarding Pass"
                                >
                                  <span
                                    class="material-symbols-outlined text-[18px]"
                                    >verified</span
                                  >
                                </button>
                                <button
                                  class="p-1.5 bg-surface-container-high text-error hover:bg-error-container rounded-lg transition-colors"
                                  @click="rejectTicket('KPK-2025-0888')"
                                  title="Tolak / Hubungi Penumpang"
                                >
                                  <span
                                    class="material-symbols-outlined text-[18px]"
                                    >cancel</span
                                  >
                                </button>
                              </div>
                            </template></td
                          >
                        </tr>
                        <!-- Row 5: EXPIRED / BATAL -->
                        <tr
                          class="hover:bg-surface-container-low/40 transition-colors group opacity-60"
                          data-status="expired"
                          data-vessel="Nagaline"
                        >
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-bold text-outline"
                                >KPK-2025-0881</span
                              >
                              <span
                                class="font-label-sm text-label-sm text-outline font-mono"
                                >MNF: 1401/NGL/080</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-outline"
                                >Rahmat Hidayat</span
                              >
                              <span class="text-outline font-mono text-[11px]"
                                >NIK: 1471040801910005</span
                              >
                              <span class="text-outline text-[11px] mt-0.5"
                                >Batas Bayar: 07:45 WIB</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-md text-label-md font-semibold text-outline"
                                >Nagaline</span
                              >
                              <span class="text-outline text-[12px]"
                                >Sungai Duku → Selatpanjang</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top">
                            <div class="flex flex-col">
                              <span
                                class="font-label-sm text-label-sm text-outline"
                                >BCA Virtual Account</span
                              >
                              <span class="font-mono text-outline text-[11px]"
                                >EXP: Waktu Habis</span
                              >
                            </div>
                          </td>
                          <td class="py-3.5 px-4 align-top text-right">
                            <span
                              class="font-label-md text-label-md font-semibold text-outline"
                              >Rp 210.000</span
                            >
                            <span
                              class="block font-label-sm text-label-sm text-outline"
                              >Gagal Sistem</span
                            >
                          </td>
                          <td class="py-3.5 px-4 align-top text-center">
                            <span
                              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm font-semibold"
                            >
                              Kedaluwarsa
                            </span>
                          </td>
                          <td class="py-3.5 px-4 align-top text-center">
                            <button
                              class="p-1.5 text-outline cursor-not-allowed"
                              disabled=""
                            >
                              <span
                                class="material-symbols-outlined text-[18px]"
                                >lock</span
                              >
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <!-- Table Footer / Pagination -->
                  <div
                    class="p-space-md bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-2 text-on-surface-variant font-label-sm text-label-sm"
                  >
                    <span
                      >Menampilkan <strong>5</strong> dari
                      <strong>494</strong> transaksi hari ini</span
                    >
                    <div class="flex items-center gap-1">
                      <button
                        class="px-2 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container-high"
                        >Sebelumnya</button
                      >
                      <span
                        class="px-3 py-1 font-bold text-on-surface bg-surface-container-high rounded"
                        >1</span
                      >
                      <button
                        class="px-2 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container-high"
                        >2</button
                      >
                      <button
                        class="px-2 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container-high"
                        >3</button
                      >
                      <button
                        class="px-2 py-1 rounded bg-surface-container-lowest text-on-surface hover:bg-surface-container-high"
                        >Selanjutnya</button
                      >
                    </div>
                  </div>
                </div>
                <!-- Dock Activity & Vessel Departure Strip -->
                <div
                  class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <span
                        class="material-symbols-outlined text-secondary text-[20px]"
                        >directions_boat</span
                      >
                      <span
                        class="font-headline-sm text-headline-sm text-primary font-bold"
                        >Status Keberangkatan & Kapasitas Manifest</span
                      >
                    </div>
                    <span
                      class="font-label-sm text-label-sm text-tertiary-container font-semibold"
                      >Pelabuhan Sungai Duku • Riau</span
                    >
                  </div>
                  <div
                    class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-sm"
                  >
                    <!-- KM Jelatik -->
                    <div
                      class="p-2.5 rounded-lg bg-surface-container-low flex flex-col gap-1"
                    >
                      <div class="flex items-center justify-between">
                        <span
                          class="font-label-md text-label-md font-bold text-primary"
                          >KM Jelatik</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-secondary text-on-secondary px-1.5 py-0.2 rounded font-bold"
                          >07:30 WIB</span
                        >
                      </div>
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Tujuan: Tj. Buton</span
                      >
                      <div
                        class="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mt-1"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 95%"
                        ></div>
                      </div>
                      <div
                        class="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant"
                      >
                        <span>Muatan: 142/150 Pax</span>
                        <span class="text-error font-bold"
                          >Boarding Gate Ditutup</span
                        >
                      </div>
                    </div>
                    <!-- Nagaline -->
                    <div
                      class="p-2.5 rounded-lg bg-surface-container-low flex flex-col gap-1"
                    >
                      <div class="flex items-center justify-between">
                        <span
                          class="font-label-md text-label-md font-bold text-primary"
                          >Nagaline</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-1.5 py-0.2 rounded font-bold"
                          >09:00 WIB</span
                        >
                      </div>
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Tujuan: Selatpanjang</span
                      >
                      <div
                        class="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mt-1"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 82%"
                        ></div>
                      </div>
                      <div
                        class="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant"
                      >
                        <span>Muatan: 164/200 Pax</span>
                        <span class="text-tertiary-container font-semibold"
                          >Siap Muat</span
                        >
                      </div>
                    </div>
                    <!-- Meranti Express -->
                    <div
                      class="p-2.5 rounded-lg bg-surface-container-low flex flex-col gap-1"
                    >
                      <div class="flex items-center justify-between">
                        <span
                          class="font-label-md text-label-md font-bold text-primary"
                          >Meranti Express</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-surface-container-highest text-primary px-1.5 py-0.2 rounded font-bold"
                          >11:30 WIB</span
                        >
                      </div>
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Tujuan: Selatpanjang</span
                      >
                      <div
                        class="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mt-1"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 65%"
                        ></div>
                      </div>
                      <div
                        class="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant"
                      >
                        <span>Muatan: 110/170 Pax</span>
                        <span class="text-secondary font-semibold"
                          >Tiket Terbuka</span
                        >
                      </div>
                    </div>
                    <!-- Verando -->
                    <div
                      class="p-2.5 rounded-lg bg-surface-container-low flex flex-col gap-1"
                    >
                      <div class="flex items-center justify-between">
                        <span
                          class="font-label-md text-label-md font-bold text-primary"
                          >Verando</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-surface-container-highest text-primary px-1.5 py-0.2 rounded font-bold"
                          >13:30 WIB</span
                        >
                      </div>
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Tujuan: Tj. Buton</span
                      >
                      <div
                        class="w-full bg-surface-container-high h-2 rounded-full overflow-hidden mt-1"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 44%"
                        ></div>
                      </div>
                      <div
                        class="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant"
                      >
                        <span>Muatan: 66/150 Pax</span>
                        <span class="text-secondary font-semibold"
                          >Tiket Terbuka</span
                        >
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <!-- RIGHT PANEL: Point of Sale (POS) Offline Cashier Loket (Cols 9 to 12) -->
              <div class="lg:col-span-4 flex flex-col gap-space-md">
                <div
                  class="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col gap-space-md relative overflow-hidden"
                >
                  <!-- POS Header -->
                  <div
                    class="flex items-center justify-between pb-space-sm bg-surface-container-low -mx-space-lg -mt-space-lg p-space-md"
                  >
                    <div class="flex items-center gap-2">
                      <div
                        class="w-8 h-8 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shadow-sm"
                      >
                        <span class="material-symbols-outlined text-[18px]"
                          >receipt_long</span
                        >
                      </div>
                      <div>
                        <h2
                          class="font-headline-sm text-headline-sm font-bold text-primary leading-tight"
                          >Loket Tiket Offline</h2
                        >
                        <span
                          class="font-label-sm text-label-sm text-on-surface-variant"
                          >POS Cetak Langsung Thermal Dermaga</span
                        >
                      </div>
                    </div>
                    <span
                      class="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded font-bold"
                      >KASIR READY</span
                    >
                  </div>
                  <!-- Tariff Notice (Pure Official Fare Policy) -->
                  <div
                    class="p-2.5 rounded-lg bg-surface-container-low text-on-surface flex items-start gap-2"
                  >
                    <span
                      class="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5"
                      >verified_user</span
                    >
                    <p
                      class="font-body-sm text-body-sm text-on-surface-variant"
                    >
                      <strong class="text-primary font-semibold"
                        >Kebijakan Tarif Resmi Dishub & Hubla:</strong
                      >
                      Tiket murni tanpa kode promo/diskon. Sudah termasuk Iuran
                      Wajib Jasa Raharja (IWJR) dan Pas Masuk Pelabuhan.
                    </p>
                  </div>
                  <!-- Quick Form -->
                  <form
                    class="flex flex-col gap-space-sm"
                    id="posForm"
                    @submit.prevent="handlePosSubmit"
                  >
                    <!-- Select Ship -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase"
                        >1. Pilih Armada Kapal</label
                      >
                      <div
                        class="grid grid-cols-2 gap-1.5"
                        id="vesselRadioGroup"
                      >
                        <label
                          class="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high cursor-pointer flex flex-col has-[:checked]:bg-primary has-[:checked]:text-on-primary transition-all"
                        >
                          <input
                            checked=""
                            class="sr-only"
                            data-fare="120000"
                            name="pos_ship"
                            @change="calculateFare()"
                            type="radio"
                            value="KM Jelatik"
                          />
                          <span class="font-label-md text-label-md font-bold"
                            >KM Jelatik</span
                          >
                          <span class="font-label-sm text-label-sm opacity-80"
                            >07:30 WIB • Rp 120k</span
                          >
                        </label>
                        <label
                          class="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high cursor-pointer flex flex-col has-[:checked]:bg-primary has-[:checked]:text-on-primary transition-all"
                        >
                          <input
                            class="sr-only"
                            data-fare="210000"
                            name="pos_ship"
                            @change="calculateFare()"
                            type="radio"
                            value="Nagaline"
                          />
                          <span class="font-label-md text-label-md font-bold"
                            >Nagaline</span
                          >
                          <span class="font-label-sm text-label-sm opacity-80"
                            >09:00 WIB • Rp 210k</span
                          >
                        </label>
                        <label
                          class="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high cursor-pointer flex flex-col has-[:checked]:bg-primary has-[:checked]:text-on-primary transition-all"
                        >
                          <input
                            class="sr-only"
                            data-fare="240000"
                            name="pos_ship"
                            @change="calculateFare()"
                            type="radio"
                            value="Meranti Express"
                          />
                          <span class="font-label-md text-label-md font-bold"
                            >Meranti Exp.</span
                          >
                          <span class="font-label-sm text-label-sm opacity-80"
                            >11:30 WIB • Rp 240k</span
                          >
                        </label>
                        <label
                          class="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high cursor-pointer flex flex-col has-[:checked]:bg-primary has-[:checked]:text-on-primary transition-all"
                        >
                          <input
                            class="sr-only"
                            data-fare="130000"
                            name="pos_ship"
                            @change="calculateFare()"
                            type="radio"
                            value="Verando"
                          />
                          <span class="font-label-md text-label-md font-bold"
                            >Verando</span
                          >
                          <span class="font-label-sm text-label-sm opacity-80"
                            >13:30 WIB • Rp 130k</span
                          >
                        </label>
                      </div>
                    </div>
                    <!-- Select Route -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase"
                        >2. Rute Pelayaran</label
                      >
                      <select
                        class="w-full bg-surface-container-low text-on-surface p-2 rounded-lg font-body-md text-body-md outline-none focus:ring-2 focus:ring-secondary font-medium"
                        id="posRoute"
                      >
                        <option value="PKU-TJB"
                          >Sungai Duku (PKU) → Tj. Buton (Siak)</option
                        >
                        <option value="PKU-SLP"
                          >Sungai Duku (PKU) → Selatpanjang (Meranti)</option
                        >
                      </select>
                    </div>
                    <!-- Ticket Category -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase"
                        >3. Kategori Tarif</label
                      >
                      <div class="grid grid-cols-3 gap-1.5">
                        <label
                          class="p-2 text-center rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container-high has-[:checked]:bg-secondary has-[:checked]:text-on-secondary transition-all"
                        >
                          <input
                            checked=""
                            class="sr-only"
                            name="pos_category"
                            @change="calculateFare()"
                            type="radio"
                            value="dewasa"
                          />
                          <span
                            class="font-label-sm text-label-sm font-bold block"
                            >Dewasa</span
                          >
                          <span class="text-[11px] opacity-80">Tarif 100%</span>
                        </label>
                        <label
                          class="p-2 text-center rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container-high has-[:checked]:bg-secondary has-[:checked]:text-on-secondary transition-all"
                        >
                          <input
                            class="sr-only"
                            name="pos_category"
                            @change="calculateFare()"
                            type="radio"
                            value="anak"
                          />
                          <span
                            class="font-label-sm text-label-sm font-bold block"
                            >Anak/Balita</span
                          >
                          <span class="text-[11px] opacity-80"
                            >Diskon Usia</span
                          >
                        </label>
                        <label
                          class="p-2 text-center rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container-high has-[:checked]:bg-secondary has-[:checked]:text-on-secondary transition-all"
                        >
                          <input
                            class="sr-only"
                            name="pos_category"
                            @change="calculateFare()"
                            type="radio"
                            value="kendaraan"
                          />
                          <span
                            class="font-label-sm text-label-sm font-bold block"
                            >Motor / R2</span
                          >
                          <span class="text-[11px] opacity-80">+ Tonnage</span>
                        </label>
                      </div>
                    </div>
                    <!-- Manifest Mandatory Inputs -->
                    <div class="flex flex-col gap-2 pt-1">
                      <div class="flex flex-col gap-1">
                        <label
                          class="font-label-sm text-label-sm font-bold text-on-surface uppercase flex items-center justify-between"
                        >
                          <span>4. NIK Penumpang (KTP / KK)</span>
                          <span class="text-error font-semibold text-[10px]"
                            >*Wajib Ditjen Hubla</span
                          >
                        </label>
                        <div class="relative">
                          <input
                            class="w-full bg-surface-container-low text-on-surface font-mono text-body-md py-2 px-3 rounded-lg outline-none focus:ring-2 focus:ring-secondary tracking-wider"
                            id="posNik"
                            maxlength="16"
                            placeholder="Contoh: 1471012908850002"
                            required=""
                            type="text"
                          />
                          <button
                            class="absolute right-2 top-2 font-label-sm text-label-sm text-secondary font-bold"
                            @click="fillDemoNik()"
                            type="button"
                            >Auto Demo</button
                          >
                        </div>
                      </div>
                      <div class="flex flex-col gap-1">
                        <label
                          class="font-label-sm text-label-sm font-bold text-on-surface uppercase"
                          >Nama Lengkap Penumpang</label
                        >
                        <input
                          class="w-full bg-surface-container-low text-on-surface font-body-md text-body-md py-2 px-3 rounded-lg outline-none focus:ring-2 focus:ring-secondary"
                          id="posName"
                          placeholder="Sesuai Kartu Identitas Resmi"
                          required=""
                          type="text"
                        />
                      </div>
                    </div>
                    <!-- Total Calculation Display -->
                    <div
                      class="p-space-md rounded-xl bg-primary text-on-primary flex flex-col gap-1 mt-2"
                    >
                      <div
                        class="flex items-center justify-between text-on-primary-container font-label-sm text-label-sm"
                      >
                        <span>Total Tagihan Resmi (Netto)</span>
                        <span>1 Pax Manifest</span>
                      </div>
                      <div class="flex items-baseline justify-between">
                        <span
                          class="font-display-hero-mobile text-display-hero-mobile font-bold tracking-tight"
                          id="posTotalDisplay"
                          >Rp 120.000</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-tertiary-container text-tertiary-fixed font-semibold px-2 py-0.5 rounded"
                          >PAS MASUK + IWJR</span
                        >
                      </div>
                    </div>
                    <!-- Cash Tendered Input -->
                    <div class="grid grid-cols-2 gap-2 mt-1">
                      <div class="flex flex-col gap-1">
                        <label
                          class="font-label-sm text-label-sm font-bold text-on-surface"
                          >Uang Tunai Kasir</label
                        >
                        <input
                          class="w-full bg-surface-container-low text-on-surface font-mono py-1.5 px-2.5 rounded-lg outline-none focus:ring-2 focus:ring-secondary font-semibold"
                          id="cashPaid"
                          @input="calculateChange()"
                          placeholder="Rp Nominal"
                          type="number"
                          value="150000"
                        />
                      </div>
                      <div class="flex flex-col gap-1">
                        <label
                          class="font-label-sm text-label-sm font-bold text-on-surface"
                          >Kembalian</label
                        >
                        <div
                          class="w-full bg-surface-container-high text-primary font-mono py-1.5 px-2.5 rounded-lg font-bold"
                          id="cashChange"
                          >Rp 30.000</div
                        >
                      </div>
                    </div>
                    <!-- Print & Issue CTA -->
                    <button
                      class="mt-2 w-full py-3 bg-secondary hover:bg-on-secondary-container text-on-secondary font-headline-sm text-headline-sm font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                      type="submit"
                    >
                      <span class="material-symbols-outlined text-[22px]"
                        >print</span
                      >
                      <span>Bayar & Cetak Boarding Pass</span>
                    </button>
                  </form>
                </div>
                <!-- Quick Port Hardware & Gate Status -->
                <div
                  class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-2"
                >
                  <span
                    class="font-label-sm text-label-sm font-bold uppercase tracking-wider text-on-surface-variant"
                    >Status Perangkat Loket Dermaga</span
                  >
                  <div class="flex items-center justify-between text-body-sm">
                    <div class="flex items-center gap-2 text-on-surface">
                      <span
                        class="material-symbols-outlined text-tertiary-container text-[18px]"
                        >print</span
                      >
                      <span>Thermal Printer 80mm</span>
                    </div>
                    <span
                      class="font-label-sm text-label-sm text-tertiary-container font-semibold"
                      >Terkoneksi (USB-02)</span
                    >
                  </div>
                  <div class="flex items-center justify-between text-body-sm">
                    <div class="flex items-center gap-2 text-on-surface">
                      <span
                        class="material-symbols-outlined text-tertiary-container text-[18px]"
                        >qr_code_scanner</span
                      >
                      <span>Barcode Turnstile Gate</span>
                    </div>
                    <span
                      class="font-label-sm text-label-sm text-tertiary-container font-semibold"
                      >Online (Dermaga 1 & 2)</span
                    >
                  </div>
                  <div class="flex items-center justify-between text-body-sm">
                    <div class="flex items-center gap-2 text-on-surface">
                      <span
                        class="material-symbols-outlined text-secondary text-[18px]"
                        >cloud_done</span
                      >
                      <span>Server Manifest Ditjen Hubla</span>
                    </div>
                    <span
                      class="font-label-sm text-label-sm text-secondary font-semibold"
                      >Sinkron 2 Menit Lalu</span
                    >
                  </div>
                </div>
              </div>
            </div>
            <!-- MODAL: Verification Proof & Settlement Detail -->
            <div
              class="fixed inset-0 z-50 hidden items-center justify-center bg-primary/60 backdrop-blur-sm p-4"
              id="proofModal"
            >
              <div
                class="bg-surface-container-lowest max-w-lg w-full rounded-2xl shadow-xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
              >
                <div
                  class="bg-primary p-space-md text-on-primary flex items-center justify-between"
                >
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-secondary-fixed"
                      >receipt_long</span
                    >
                    <div>
                      <h3
                        class="font-headline-sm text-headline-sm font-bold"
                        id="modalBookingId"
                        >KPK-2025-0891</h3
                      >
                      <span
                        class="font-label-sm text-label-sm text-on-primary-container"
                        >Audit Verifikasi Pembayaran Bank</span
                      >
                    </div>
                  </div>
                  <button
                    class="text-on-primary-container hover:text-on-primary p-1"
                    @click="closeModal()"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >close</span
                    >
                  </button>
                </div>
                <div class="p-space-lg flex flex-col gap-space-md">
                  <div
                    class="grid grid-cols-2 gap-space-sm bg-surface-container-low p-space-sm rounded-lg font-body-sm text-body-sm"
                  >
                    <div>
                      <span
                        class="text-on-surface-variant block font-label-sm text-label-sm"
                        >Nama Penumpang</span
                      >
                      <strong
                        class="text-on-surface font-semibold"
                        id="modalCustomerName"
                        >Zulham Efendi</strong
                      >
                    </div>
                    <div>
                      <span
                        class="text-on-surface-variant block font-label-sm text-label-sm"
                        >Nominal Validasi</span
                      >
                      <strong class="text-primary font-bold" id="modalAmount"
                        >Rp 210.000</strong
                      >
                    </div>
                    <div>
                      <span
                        class="text-on-surface-variant block font-label-sm text-label-sm"
                        >Metode Pembayaran</span
                      >
                      <span
                        class="text-on-surface font-semibold"
                        id="modalMethod"
                        >Mandiri Transfer</span
                      >
                    </div>
                    <div>
                      <span
                        class="text-on-surface-variant block font-label-sm text-label-sm"
                        >Nomor Referensi Mutasi</span
                      >
                      <span
                        class="font-mono text-on-surface font-bold"
                        id="modalRef"
                        >REF-8903-8821-4902</span
                      >
                    </div>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span
                      class="font-label-sm text-label-sm font-bold text-on-surface uppercase"
                      >Pratinjau Slip / Bukti Unggahan Penumpang:</span
                    >
                    <div
                      class="relative w-full h-44 rounded-xl overflow-hidden bg-surface-container-high flex flex-col items-center justify-center p-3 text-center"
                    >
                      <span
                        class="material-symbols-outlined text-secondary text-[40px] mb-1"
                        >receipt</span
                      >
                      <span
                        class="font-label-md text-label-md font-bold text-primary"
                        >SLIP MUTASI BANK MANDIRI (VALID)</span
                      >
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Tujuan: PT ASDP / Pelabuhan Sungai Duku • Rp 210.000 •
                        Jam: 08:22 WIB</span
                      >
                      <span
                        class="font-mono text-label-sm text-label-sm text-tertiary-container mt-1 bg-surface-container-lowest px-2 py-0.5 rounded shadow-sm"
                        >Kecocokan Mutasi Rekening: 100% Sesuai</span
                      >
                    </div>
                  </div>
                  <div class="flex items-center justify-end gap-2 pt-2">
                    <button
                      class="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md font-semibold hover:bg-surface-container-highest transition-colors"
                      @click="closeModal()"
                    >
                      Tutup
                    </button>
                    <button
                      class="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label-md text-label-md font-bold hover:bg-primary transition-colors flex items-center gap-1.5 shadow-sm"
                      @click="approveFromModal()"
                    >
                      <span class="material-symbols-outlined text-[18px]"
                        >verified</span
                      >
                      <span>Verifikasi & Terbitkan Tiket</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <!-- TOAST NOTIFICATION CONTAINER -->
            <div
              class="fixed bottom-6 right-6 z-50 hidden bg-primary text-on-primary px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border-l-4 border-tertiary-fixed transition-all"
              id="toast"
            >
              <span
                class="material-symbols-outlined text-tertiary-fixed text-[24px]"
                id="toastIcon"
                >check_circle</span
              >
              <div class="flex flex-col">
                <span
                  class="font-label-md text-label-md font-bold"
                  id="toastTitle"
                  >Berhasil Diverifikasi</span
                >
                <span
                  class="font-body-sm text-body-sm text-on-primary-container"
                  id="toastMessage"
                  >Boarding Pass Thermal siap dicetak.</span
                >
              </div>
            </div>
          </div>
        </main></div
      >
    </div>
  </div>
</template>

<style src="./kapalku-admin.css"></style>
