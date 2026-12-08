<script setup>
import { ref } from 'vue'

const modalOpen = ref(false)
const quota = ref(250)
const vesselCapacities = {
  'KM Jelatik': 250,
  Nagaline: 180,
  'Meranti Express': 200,
  Verando: 150,
}

function updateQuota(event) {
  quota.value = vesselCapacities[event.target.value] || 200
}
</script>

<template>
  <div class="kapalku-admin">
    <div class="bg-background font-body-md text-on-surface antialiased">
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
              class="flex items-center justify-between px-space-sm py-2.5 rounded-lg text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors font-label-lg text-label-lg"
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
              aria-current="page"
              class="flex items-center gap-space-sm px-space-sm py-2.5 rounded-lg transition-colors bg-secondary text-on-secondary font-semibold shadow-sm"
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
          ><div class="flex flex-col w-full space-y-gutter">
            <!-- Operational Alert & Weather Stream Header -->
            <div
              class="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch"
            >
              <!-- Weather & Tide Monitor Widget (BMKG Sungai Duku) -->
              <div
                class="lg:col-span-8 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden"
              >
                <div
                  class="flex flex-wrap items-center justify-between gap-space-md z-10"
                >
                  <div class="flex items-center gap-space-sm">
                    <div
                      class="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary"
                    >
                      <span class="material-symbols-outlined text-[24px]"
                        >cloudy_snowing</span
                      >
                    </div>
                    <div class="flex flex-col">
                      <span
                        class="font-label-sm text-label-sm text-outline uppercase tracking-wider"
                        >Telemetri Stasiun Maritim BMKG</span
                      >
                      <h2
                        class="font-headline-md text-headline-md text-on-surface"
                        >Pelabuhan Sungai Duku & Perairan Siak</h2
                      >
                    </div>
                  </div>
                  <div
                    class="flex items-center gap-2 bg-surface-container-low px-space-sm py-1.5 rounded-full"
                  >
                    <span
                      class="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse"
                    ></span>
                    <span
                      class="font-label-sm text-label-sm text-on-surface font-semibold"
                      >Kondisi Perairan: AMAN LAYAR (Gelombang 0.2 - 0.5m)</span
                    >
                  </div>
                </div>
                <div
                  class="grid grid-cols-2 md:grid-cols-4 gap-space-md mt-space-md z-10"
                >
                  <div
                    class="bg-surface-container-low p-space-sm rounded-lg flex flex-col"
                  >
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1"
                    >
                      <span class="material-symbols-outlined text-[14px]"
                        >air</span
                      >
                      Kecepatan Angin
                    </span>
                    <span
                      class="font-headline-sm text-headline-sm text-primary font-bold mt-1"
                      >9 Knot</span
                    >
                    <span
                      class="font-body-sm text-body-sm text-on-surface-variant"
                      >Arah Barat Daya</span
                    >
                  </div>
                  <div
                    class="bg-surface-container-low p-space-sm rounded-lg flex flex-col"
                  >
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1"
                    >
                      <span class="material-symbols-outlined text-[14px]"
                        >visibility</span
                      >
                      Jarak Pandang
                    </span>
                    <span
                      class="font-headline-sm text-headline-sm text-primary font-bold mt-1"
                      >8.5 KM</span
                    >
                    <span
                      class="font-body-sm text-body-sm text-on-surface-variant"
                      >Optimal (Kabut Nihil)</span
                    >
                  </div>
                  <div
                    class="bg-surface-container-low p-space-sm rounded-lg flex flex-col"
                  >
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1"
                    >
                      <span class="material-symbols-outlined text-[14px]"
                        >tsunami</span
                      >
                      Pasang Maksimum
                    </span>
                    <span
                      class="font-headline-sm text-headline-sm text-secondary font-bold mt-1"
                      >3.6 M</span
                    >
                    <span
                      class="font-body-sm text-body-sm text-on-surface-variant"
                      >Est. 14:20 WIB</span
                    >
                  </div>
                  <div
                    class="bg-surface-container-low p-space-sm rounded-lg flex flex-col"
                  >
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1"
                    >
                      <span class="material-symbols-outlined text-[14px]"
                        >waves</span
                      >
                      Arus Dermaga
                    </span>
                    <span
                      class="font-headline-sm text-headline-sm text-on-surface font-bold mt-1"
                      >0.4 m/s</span
                    >
                    <span
                      class="font-body-sm text-body-sm text-tertiary-container font-semibold"
                      >Tenang Terkendali</span
                    >
                  </div>
                </div>
                <!-- Watermark Maritime Icon -->
                <span
                  class="material-symbols-outlined absolute -right-6 -bottom-6 text-[140px] text-surface-container-high/40 pointer-events-none select-none"
                  >anchor</span
                >
              </div>
              <!-- Quick Action / Operational Dispatch Card -->
              <div
                class="lg:col-span-4 bg-primary-container text-on-primary p-space-lg rounded-xl shadow-md flex flex-col justify-between"
              >
                <div class="flex flex-col gap-space-xs">
                  <div class="flex items-center justify-between">
                    <span
                      class="font-label-sm text-label-sm text-secondary-fixed uppercase tracking-widest"
                      >Master Manifest Jadwal</span
                    >
                    <span
                      class="px-2 py-0.5 rounded bg-surface-container-highest/10 text-on-primary font-label-sm text-label-sm"
                      >Live Shift</span
                    >
                  </div>
                  <h3
                    class="font-headline-md text-headline-md text-on-primary font-bold mt-1"
                    >Otoritas Pelayaran Sungai Duku</h3
                  >
                  <p class="font-body-sm text-body-sm text-on-primary-container"
                    >Total 12 trip terjadwal hari ini menghubungkan Pekanbaru,
                    Buton, dan Kepulauan Meranti.</p
                  >
                </div>
                <div class="pt-space-md flex flex-col gap-space-sm">
                  <button
                    class="w-full h-12 bg-secondary-container hover:bg-secondary text-on-secondary-container hover:text-on-secondary transition-all rounded-lg font-label-lg text-label-lg font-bold flex items-center justify-center gap-space-xs shadow-sm"
                    id="openScheduleModalBtn"
                    @click="modalOpen = true"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >add_circle</span
                    >
                    <span>Tambah Jadwal Pelayaran Baru</span>
                  </button>
                  <div
                    class="flex items-center justify-between text-on-primary-container font-body-sm text-body-sm px-1"
                  >
                    <span>Sinkronisasi KSOP Terakhir:</span>
                    <span class="text-on-primary font-semibold">10:45 WIB</span>
                  </div>
                </div>
              </div>
            </div>
            <!-- Armada Overview Bar (4 Active Vessels) -->
            <div class="flex flex-col space-y-space-sm">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-space-xs">
                  <span
                    class="material-symbols-outlined text-secondary text-[22px]"
                    >directions_boat</span
                  >
                  <h3
                    class="font-headline-sm text-headline-sm text-on-surface font-bold"
                    >Ringkasan Armada Aktif Pelabuhan</h3
                  >
                </div>
                <span
                  class="font-label-sm text-label-sm text-on-surface-variant font-medium"
                  >4 Unit Armada Berlisensi Syahbandar</span
                >
              </div>
              <div
                class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md"
              >
                <!-- Vessel 1: KM Jelatik -->
                <div
                  class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div class="flex items-start justify-between">
                      <span
                        class="font-label-sm text-label-sm bg-surface-container text-secondary font-bold px-2 py-0.5 rounded"
                        >Dermaga 1 (Duku)</span
                      >
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim"
                        title="Siap Layar"
                      ></span>
                    </div>
                    <div class="mt-space-sm">
                      <h4
                        class="font-headline-sm text-headline-sm text-on-surface font-bold"
                        >KM Jelatik</h4
                      >
                      <p
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Kapal Kayu Tradisional Modern</p
                      >
                    </div>
                  </div>
                  <div
                    class="mt-space-md pt-space-sm bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-1"
                  >
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant"
                        >Kapasitas Maksimal:</span
                      >
                      <span class="font-bold text-on-surface">250 Pax</span>
                    </div>
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant">Trayek Utama:</span>
                      <span class="font-semibold text-secondary"
                        >Sungai Duku → Selatpanjang</span
                      >
                    </div>
                  </div>
                </div>
                <!-- Vessel 2: Nagaline -->
                <div
                  class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div class="flex items-start justify-between">
                      <span
                        class="font-label-sm text-label-sm bg-surface-container text-secondary font-bold px-2 py-0.5 rounded"
                        >Dermaga 2 (Duku)</span
                      >
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-secondary-container"
                        title="Boarding"
                      ></span>
                    </div>
                    <div class="mt-space-sm">
                      <h4
                        class="font-headline-sm text-headline-sm text-on-surface font-bold"
                        >Nagaline</h4
                      >
                      <p
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Fast Speedboat Aluminium</p
                      >
                    </div>
                  </div>
                  <div
                    class="mt-space-md pt-space-sm bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-1"
                  >
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant"
                        >Kapasitas Maksimal:</span
                      >
                      <span class="font-bold text-on-surface">180 Pax</span>
                    </div>
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant">Trayek Utama:</span>
                      <span class="font-semibold text-secondary"
                        >Sungai Duku → Tg. Buton</span
                      >
                    </div>
                  </div>
                </div>
                <!-- Vessel 3: Meranti Express -->
                <div
                  class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div class="flex items-start justify-between">
                      <span
                        class="font-label-sm text-label-sm bg-surface-container text-outline font-bold px-2 py-0.5 rounded"
                        >Dermaga 1 (Duku)</span
                      >
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-secondary-container"
                        title="Siap Muat"
                      ></span>
                    </div>
                    <div class="mt-space-sm">
                      <h4
                        class="font-headline-sm text-headline-sm text-on-surface font-bold"
                        >Meranti Express</h4
                      >
                      <p
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Ferry Cepat Penumpang</p
                      >
                    </div>
                  </div>
                  <div
                    class="mt-space-md pt-space-sm bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-1"
                  >
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant"
                        >Kapasitas Maksimal:</span
                      >
                      <span class="font-bold text-on-surface">200 Pax</span>
                    </div>
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant">Trayek Utama:</span>
                      <span class="font-semibold text-secondary"
                        >Sungai Duku → Buton & SLP</span
                      >
                    </div>
                  </div>
                </div>
                <!-- Vessel 4: Verando -->
                <div
                  class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    <div class="flex items-start justify-between">
                      <span
                        class="font-label-sm text-label-sm bg-surface-container text-on-surface-variant font-bold px-2 py-0.5 rounded"
                        >Hub Buton Pier</span
                      >
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim"
                        title="Standby Siap Layar"
                      ></span>
                    </div>
                    <div class="mt-space-sm">
                      <h4
                        class="font-headline-sm text-headline-sm text-on-surface font-bold"
                        >Verando</h4
                      >
                      <p
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Speedboat Penghubung Selat</p
                      >
                    </div>
                  </div>
                  <div
                    class="mt-space-md pt-space-sm bg-surface-container-low p-space-sm rounded-lg flex flex-col gap-1"
                  >
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant"
                        >Kapasitas Maksimal:</span
                      >
                      <span class="font-bold text-on-surface">150 Pax</span>
                    </div>
                    <div
                      class="flex justify-between font-label-sm text-label-sm"
                    >
                      <span class="text-on-surface-variant">Trayek Utama:</span>
                      <span class="font-semibold text-secondary"
                        >Tanjung Buton → Selatpanjang</span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- Weekly Matrix Strip -->
            <div
              class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-sm"
            >
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span
                    class="material-symbols-outlined text-[18px] text-secondary"
                    >calendar_view_week</span
                  >
                  <span
                    class="font-label-md text-label-md text-on-surface font-bold"
                    >Jadwal Mingguan Pelayaran (Sungai Duku - Kep.
                    Meranti)</span
                  >
                </div>
                <div
                  class="flex items-center gap-space-xs text-on-surface-variant font-label-sm text-label-sm"
                >
                  <span class="w-2 h-2 rounded-full bg-secondary"></span> Hari
                  Operasional Aktif
                </div>
              </div>
              <div class="grid grid-cols-7 gap-2">
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-surface-container-low text-on-surface-variant"
                >
                  <span class="font-label-sm text-label-sm font-semibold"
                    >SEN</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >14</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-secondary font-medium"
                    >8 Trip</span
                  >
                </div>
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-primary text-on-primary shadow-sm"
                >
                  <span
                    class="font-label-sm text-label-sm text-secondary-fixed font-semibold"
                    >SEL (Hari Ini)</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >15</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-tertiary-fixed font-medium"
                    >12 Trip</span
                  >
                </div>
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-surface-container-low text-on-surface"
                >
                  <span class="font-label-sm text-label-sm font-semibold"
                    >RAB</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >16</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-secondary font-medium"
                    >10 Trip</span
                  >
                </div>
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-surface-container-low text-on-surface"
                >
                  <span class="font-label-sm text-label-sm font-semibold"
                    >KAM</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >17</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-secondary font-medium"
                    >9 Trip</span
                  >
                </div>
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-surface-container-low text-on-surface"
                >
                  <span class="font-label-sm text-label-sm font-semibold"
                    >JUM</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >18</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-secondary font-medium"
                    >11 Trip</span
                  >
                </div>
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-surface-container-low text-on-surface"
                >
                  <span class="font-label-sm text-label-sm font-semibold"
                    >SAB</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >19</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-secondary font-medium"
                    >14 Trip</span
                  >
                </div>
                <div
                  class="flex flex-col items-center p-2 rounded-lg bg-surface-container-low text-on-surface"
                >
                  <span class="font-label-sm text-label-sm font-semibold"
                    >MIN</span
                  >
                  <span class="font-headline-sm text-headline-sm font-bold"
                    >20</span
                  >
                  <span
                    class="font-label-sm text-label-sm text-secondary font-medium"
                    >14 Trip</span
                  >
                </div>
              </div>
            </div>
            <!-- Filter & Action Controls -->
            <div
              class="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-space-md"
            >
              <div class="flex flex-wrap items-center gap-space-sm flex-1">
                <!-- Date Picker Input -->
                <div
                  class="flex items-center gap-2 bg-surface-container-low px-space-sm py-2 rounded-lg text-on-surface font-body-sm text-body-sm flex-1 min-w-[200px]"
                >
                  <span
                    class="material-symbols-outlined text-[18px] text-on-surface-variant"
                    >calendar_today</span
                  >
                  <input
                    class="bg-transparent text-on-surface font-semibold focus:outline-none w-full text-body-sm cursor-pointer"
                    type="date"
                    value="2025-05-20"
                  />
                </div>
                <!-- Armada Filter -->
                <div
                  class="relative flex items-center bg-surface-container-low px-space-sm py-2 rounded-lg text-on-surface font-body-sm text-body-sm min-w-[170px]"
                >
                  <span
                    class="material-symbols-outlined text-[18px] text-on-surface-variant mr-2"
                    >directions_boat</span
                  >
                  <select
                    class="bg-transparent text-on-surface font-semibold focus:outline-none w-full cursor-pointer appearance-none pr-4"
                  >
                    <option value="all">Semua Armada Kapal</option>
                    <option value="jelatik">KM Jelatik</option>
                    <option value="nagaline">Nagaline</option>
                    <option value="meranti">Meranti Express</option>
                    <option value="verando">Verando</option>
                  </select>
                  <span
                    class="material-symbols-outlined text-[16px] text-on-surface-variant absolute right-2 pointer-events-none"
                    >expand_more</span
                  >
                </div>
                <!-- Dock Filter -->
                <div
                  class="relative flex items-center bg-surface-container-low px-space-sm py-2 rounded-lg text-on-surface font-body-sm text-body-sm min-w-[160px]"
                >
                  <span
                    class="material-symbols-outlined text-[18px] text-on-surface-variant mr-2"
                    >meeting_room</span
                  >
                  <select
                    class="bg-transparent text-on-surface font-semibold focus:outline-none w-full cursor-pointer appearance-none pr-4"
                  >
                    <option value="all">Semua Dermaga</option>
                    <option value="d1">Dermaga A (Duku)</option>
                    <option value="d2">Dermaga B (Duku)</option>
                    <option value="tb">Pier Tanjung Buton</option>
                    <option value="slp">Pier Selatpanjang</option>
                  </select>
                  <span
                    class="material-symbols-outlined text-[16px] text-on-surface-variant absolute right-2 pointer-events-none"
                    >expand_more</span
                  >
                </div>
                <!-- Port Terminal Filter -->
                <div
                  class="relative flex items-center bg-surface-container-low px-space-sm py-2 rounded-lg text-on-surface font-body-sm text-body-sm min-w-[170px]"
                >
                  <span
                    class="material-symbols-outlined text-[18px] text-on-surface-variant mr-2"
                    >near_me</span
                  >
                  <select
                    class="bg-transparent text-on-surface font-semibold focus:outline-none w-full cursor-pointer appearance-none pr-4"
                  >
                    <option value="all">Semua Rute Asal/Tujuan</option>
                    <option value="pku-slp">Sungai Duku → Selatpanjang</option>
                    <option value="pku-btn">Sungai Duku → Tg. Buton</option>
                    <option value="btn-slp">Tg. Buton → Selatpanjang</option>
                  </select>
                  <span
                    class="material-symbols-outlined text-[16px] text-on-surface-variant absolute right-2 pointer-events-none"
                    >expand_more</span
                  >
                </div>
              </div>
              <!-- Quick Search Field -->
              <div
                class="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-2 rounded-lg text-on-surface font-body-sm text-body-sm min-w-[220px]"
              >
                <span
                  class="material-symbols-outlined text-[18px] text-on-surface-variant"
                  >search</span
                >
                <input
                  class="bg-transparent text-on-surface focus:outline-none w-full text-body-sm"
                  placeholder="Cari Trip ID, Nakhoda..."
                  type="text"
                />
              </div>
            </div>
            <!-- Master Schedule Table -->
            <div
              class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col"
            >
              <div
                class="px-space-lg py-space-md flex flex-wrap items-center justify-between gap-space-sm bg-surface-container-low"
              >
                <div class="flex items-center gap-space-xs">
                  <span
                    class="material-symbols-outlined text-secondary text-[22px]"
                    >departure_board</span
                  >
                  <h3
                    class="font-headline-sm text-headline-sm text-on-surface font-bold"
                    >Daftar Jadwal & Keberangkatan Pelayaran</h3
                  >
                  <span
                    class="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed font-bold px-2 py-0.5 rounded-full ml-2"
                    >Total 6 Trip Terpilih</span
                  >
                </div>
                <div
                  class="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm"
                >
                  <span
                    >Menampilkan Pelayaran Tanggal:
                    <strong>Selasa, 15 Mei 2025</strong></span
                  >
                </div>
              </div>
              <div class="overflow-x-auto w-full">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr
                      class="bg-surface-container-high/60 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider"
                    >
                      <th class="py-3 px-4">ID Trip & Tanggal</th>
                      <th class="py-3 px-4">Armada Kapal</th>
                      <th class="py-3 px-4">Rute Asal → Tujuan</th>
                      <th class="py-3 px-4">Dermaga</th>
                      <th class="py-3 px-4">Jadwal (WIB)</th>
                      <th class="py-3 px-4">Okupansi Penumpang</th>
                      <th class="py-3 px-4">Tarif Resmi</th>
                      <th class="py-3 px-4">Status</th>
                      <th class="py-3 px-4 text-right">Aksi Pelayaran</th>
                    </tr>
                  </thead>
                  <tbody class="font-body-md text-body-md divide-y-0">
                    <!-- Row 1: KM Jelatik -->
                    <tr
                      class="hover:bg-surface-container-low/70 transition-colors"
                    >
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-primary"
                            >TRP-JLK-081</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >15 Mei 2025</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex items-center gap-3">
                          <img
                            class="w-10 h-10 rounded-lg object-cover bg-surface-container"
                            data-alt="Traditional passenger wooden ferry boat KM Jelatik docked at calm river port Sungai Duku Pekanbaru, clear daylight, realistic documentary style."
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuChm4BovJRgxEca_WHdr5NGnoRqtYufw58qfzSgyQBwOqzICo44LBcQOb4wnhqdhCUmQE3j6moxcwS0Z5iVI6OaMaoPCLdXuaY1SG6_k3YE4RlVsdxbWQO67Kr-NcbQRKyN4N89FWDAKCmCUdEtG7fETMuvJq-e7BZAsWxjpYtDrDZZ0hS4lVNdHbv1Kit8BkkPitYtOEahaMA5e7Hc5hZKnN6GQpbTdw1Sfb5XEMk"
                          />
                          <div class="flex flex-col">
                            <span
                              class="font-label-md text-label-md font-bold text-on-surface"
                              >KM Jelatik</span
                            >
                            <span
                              class="font-body-sm text-body-sm text-on-surface-variant"
                              >Reguler Laut</span
                            >
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface"
                            >Sungai Duku (PKU)</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-secondary flex items-center gap-1"
                          >
                            <span class="material-symbols-outlined text-[14px]"
                              >arrow_downward</span
                            >
                            Selatpanjang (SLP)
                          </span>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-secondary font-bold px-2 py-1 rounded inline-block"
                          >Dermaga A</span
                        >
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >14:00 WIB</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >ETA: 20:30 WIB</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4 min-w-[170px]">
                        <div class="flex flex-col gap-1">
                          <div
                            class="flex justify-between font-label-sm text-label-sm font-semibold"
                          >
                            <span class="text-on-surface">215 / 250 Kursi</span>
                            <span class="text-secondary font-bold">86%</span>
                          </div>
                          <div
                            class="w-full bg-surface-container rounded-full h-2 overflow-hidden"
                          >
                            <div
                              class="bg-secondary h-2 rounded-full"
                              style="width: 86%"
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >Rp 165.000</span
                          >
                          <span class="font-body-sm text-body-sm text-outline"
                            >Ekonomi Deck</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-tertiary-container font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-tertiary-fixed-dim"
                          ></span>
                          On Schedule
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                            title="Edit Rincian Jadwal"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >edit_calendar</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-secondary transition-colors"
                            title="Tutup Penjualan Tiket"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >lock_open</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-tertiary-container transition-colors"
                            title="Pembaruan Status Cuaca"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >update</span
                            >
                          </button>
                        </div>
                      </td>
                    </tr>
                    <!-- Row 2: Nagaline -->
                    <tr
                      class="hover:bg-surface-container-low/70 transition-colors bg-surface-container-lowest"
                    >
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-primary"
                            >TRP-NGL-044</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >15 Mei 2025</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex items-center gap-3">
                          <img
                            class="w-10 h-10 rounded-lg object-cover bg-surface-container"
                            data-alt="High-speed modern commercial passenger boat Nagaline departing dock on tropical Indonesian calm river, high resolution, vivid colors."
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCogA68bMgr_xb0Kgqs6oj3zHBj2wPI9rs7O-kDd9N7WlHeefy1Q49Ip_wqvQxKydbh7tS-yX9i_DejfmoD2_iHN5VGXehpVOOd5Fmq2X3HyOzYc3T6qevi49o-can2umqg5IPhRYnsHmW2jeP6mXHeOyeWAkQOk0TF7w3VMxtqwyKayVErdTIwCoHMU6Ej5RctLEfeo4zkZS19ngzFzdyD6tSBmy-J38orVD1fJ7o"
                          />
                          <div class="flex flex-col">
                            <span
                              class="font-label-md text-label-md font-bold text-on-surface"
                              >Nagaline</span
                            >
                            <span
                              class="font-body-sm text-body-sm text-on-surface-variant"
                              >Fast Speedboat</span
                            >
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface"
                            >Sungai Duku (PKU)</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-secondary flex items-center gap-1"
                          >
                            <span class="material-symbols-outlined text-[14px]"
                              >arrow_downward</span
                            >
                            Tanjung Buton (TJB)
                          </span>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-secondary font-bold px-2 py-1 rounded inline-block"
                          >Dermaga B</span
                        >
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >09:30 WIB</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >ETA: 12:45 WIB</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4 min-w-[170px]">
                        <div class="flex flex-col gap-1">
                          <div
                            class="flex justify-between font-label-sm text-label-sm font-semibold"
                          >
                            <span class="text-on-surface">180 / 180 Kursi</span>
                            <span class="text-on-surface-variant font-bold"
                              >100% Penuh</span
                            >
                          </div>
                          <div
                            class="w-full bg-surface-container rounded-full h-2 overflow-hidden"
                          >
                            <div
                              class="bg-secondary h-2 rounded-full"
                              style="width: 100%"
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >Rp 210.000</span
                          >
                          <span class="font-body-sm text-body-sm text-outline"
                            >Executive Seat</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 animate-pulse"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-secondary"
                          ></span>
                          Boarding (Gate 2)
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                            title="Edit Rincian Jadwal"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >edit_calendar</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-secondary font-bold transition-colors"
                            title="Tiket Telah Ditutup"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >lock</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-tertiary-container transition-colors"
                            title="Pembaruan Status Cuaca"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >update</span
                            >
                          </button>
                        </div>
                      </td>
                    </tr>
                    <!-- Row 3: Meranti Express -->
                    <tr
                      class="hover:bg-surface-container-low/70 transition-colors"
                    >
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-primary"
                            >TRP-MRN-102</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >15 Mei 2025</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex items-center gap-3">
                          <img
                            class="w-10 h-10 rounded-lg object-cover bg-surface-container"
                            data-alt="Ferry ship Meranti Express cruising smoothly on Siak River estuary with green shorelines in background, sharp focus, clean marine aesthetic."
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBPDNp_2PJHGmMsFm-baw3pUk_BTKwbF6DyK7KryPFIne-yhfgDjBy4B0wIPq6SAg8d9Ry4MwIGksGIPgIVhQ5VIxhO_E4xiNjOJ9RLKUwKBP4oTH33BsQVfZnp2RMVt3RGG7_bLeNSKfccYM7gTTTw124qFZiWcxhLJdBZ59XFXEv38GWGQxA9oqo26b2InnlbF9peztnzGZmA7YclN2jhb9n6LaOLRz_VJQ5GZIc"
                          />
                          <div class="flex flex-col">
                            <span
                              class="font-label-md text-label-md font-bold text-on-surface"
                              >Meranti Express</span
                            >
                            <span
                              class="font-body-sm text-body-sm text-on-surface-variant"
                              >Ferry Cepat</span
                            >
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface"
                            >Sungai Duku (PKU)</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-secondary flex items-center gap-1"
                          >
                            <span class="material-symbols-outlined text-[14px]"
                              >arrow_downward</span
                            >
                            Buton → Selatpanjang
                          </span>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-secondary font-bold px-2 py-1 rounded inline-block"
                          >Dermaga A</span
                        >
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >07:00 WIB</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >ETA: 13:15 WIB</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4 min-w-[170px]">
                        <div class="flex flex-col gap-1">
                          <div
                            class="flex justify-between font-label-sm text-label-sm font-semibold"
                          >
                            <span class="text-on-surface">192 / 200 Kursi</span>
                            <span class="text-secondary font-bold">96%</span>
                          </div>
                          <div
                            class="w-full bg-surface-container rounded-full h-2 overflow-hidden"
                          >
                            <div
                              class="bg-secondary h-2 rounded-full"
                              style="width: 96%"
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >Rp 235.000</span
                          >
                          <span class="font-body-sm text-body-sm text-outline"
                            >Kabin AC Utama</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-secondary font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-secondary"
                          ></span>
                          Sedang Berlayar
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                            title="Edit Rincian Jadwal"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >edit_calendar</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-secondary transition-colors"
                            title="Tutup Penjualan Tiket"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >lock</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-tertiary-container transition-colors"
                            title="Pembaruan Status Cuaca"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >update</span
                            >
                          </button>
                        </div>
                      </td>
                    </tr>
                    <!-- Row 4: Verando (Tertunda Cuaca) -->
                    <tr
                      class="hover:bg-surface-container-low/70 transition-colors bg-error-container/10"
                    >
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-primary"
                            >TRP-VRD-019</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >15 Mei 2025</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex items-center gap-3">
                          <img
                            class="w-10 h-10 rounded-lg object-cover bg-surface-container"
                            data-alt="Sleek white passenger boat Verando moored at timber wharf during cloudy overcast sky, detailed hull reflections, professional marine photography."
                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCMfaWy2HkNusEbCoA5xhdcPAgIZ3JUAM8DgTj016NzYyGZs8lwJogM1cRdj-u58gqtnOdVBu8ivU6Yb-URIQtu4Z0GApHkhdz1885blv0ePIzLwIjsZW8F2i3wUo4rR4Vw0Os05Va_ieYhlhu3Y29Wj9muYhpAfYsGJi-bHykSgT7CiwwZ5fdpH1zk5x_LaU1w6MTSEPfaONBNfFZhtzrRlig3zZYkPVUdR_UAdcY"
                          />
                          <div class="flex flex-col">
                            <span
                              class="font-label-md text-label-md font-bold text-on-surface"
                              >Verando</span
                            >
                            <span
                              class="font-body-sm text-body-sm text-on-surface-variant"
                              >Shuttle Speedboat</span
                            >
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface"
                            >Tanjung Buton (TJB)</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-secondary flex items-center gap-1"
                          >
                            <span class="material-symbols-outlined text-[14px]"
                              >arrow_downward</span
                            >
                            Selatpanjang (SLP)
                          </span>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-on-surface font-bold px-2 py-1 rounded inline-block"
                          >Pier 2 Buton</span
                        >
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-error"
                            >11:15 WIB (Delay)</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >ETA: 13:00 WIB</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4 min-w-[170px]">
                        <div class="flex flex-col gap-1">
                          <div
                            class="flex justify-between font-label-sm text-label-sm font-semibold"
                          >
                            <span class="text-on-surface">118 / 150 Kursi</span>
                            <span class="text-outline font-bold">78%</span>
                          </div>
                          <div
                            class="w-full bg-surface-container rounded-full h-2 overflow-hidden"
                          >
                            <div
                              class="bg-outline h-2 rounded-full"
                              style="width: 78%"
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface"
                            >Rp 120.000</span
                          >
                          <span class="font-body-sm text-body-sm text-outline"
                            >Standar Reguler</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-error-container text-on-error-container font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-error"
                          ></span>
                          Tertunda Cuaca
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
                            title="Edit Rincian Jadwal"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >edit_calendar</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:text-secondary transition-colors"
                            title="Buka/Tutup Tiket"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >lock_open</span
                            >
                          </button>
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-error font-bold transition-colors"
                            title="Pembaruan Status Cuaca"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >cloud_sync</span
                            >
                          </button>
                        </div>
                      </td>
                    </tr>
                    <!-- Row 5: KM Jelatik (Trip Selesai) -->
                    <tr
                      class="hover:bg-surface-container-low/70 transition-colors opacity-75"
                    >
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-bold text-on-surface-variant"
                            >TRP-JLK-080</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >14 Mei 2025</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex items-center gap-3">
                          <div
                            class="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-outline"
                          >
                            <span class="material-symbols-outlined text-[20px]"
                              >directions_boat</span
                            >
                          </div>
                          <div class="flex flex-col">
                            <span
                              class="font-label-md text-label-md font-bold text-on-surface"
                              >KM Jelatik</span
                            >
                            <span
                              class="font-body-sm text-body-sm text-on-surface-variant"
                              >Trip Inbound</span
                            >
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface"
                            >Selatpanjang (SLP)</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-outline flex items-center gap-1"
                          >
                            <span class="material-symbols-outlined text-[14px]"
                              >arrow_downward</span
                            >
                            Sungai Duku (PKU)
                          </span>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-on-surface-variant font-bold px-2 py-1 rounded inline-block"
                          >Dermaga A</span
                        >
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface-variant"
                            >08:00 WIB</span
                          >
                          <span
                            class="font-body-sm text-body-sm text-on-surface-variant"
                            >Tiba: 14:10 WIB</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4 min-w-[170px]">
                        <div class="flex flex-col gap-1">
                          <div
                            class="flex justify-between font-label-sm text-label-sm text-on-surface-variant"
                          >
                            <span>248 / 250 Kursi</span>
                            <span>99%</span>
                          </div>
                          <div
                            class="w-full bg-surface-container rounded-full h-2 overflow-hidden"
                          >
                            <div
                              class="bg-outline-variant h-2 rounded-full"
                              style="width: 99%"
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <div class="flex flex-col">
                          <span
                            class="font-label-md text-label-md font-semibold text-on-surface"
                            >Rp 165.000</span
                          >
                          <span class="font-body-sm text-body-sm text-outline"
                            >Ekonomi Deck</span
                          >
                        </div>
                      </td>
                      <td class="py-3 px-4">
                        <span
                          class="font-label-sm text-label-sm bg-surface-container text-on-surface-variant font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-outline"
                          ></span>
                          Trip Selesai
                        </span>
                      </td>
                      <td class="py-3 px-4 text-right">
                        <div class="flex items-center justify-end gap-1">
                          <button
                            class="w-8 h-8 rounded hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition-colors"
                            title="Arsip Manifest"
                          >
                            <span class="material-symbols-outlined text-[18px]"
                              >receipt_long</span
                            >
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <!-- Table Pagination Footer -->
              <div
                class="p-space-md bg-surface-container-low flex flex-wrap items-center justify-between gap-space-sm"
              >
                <span class="font-body-sm text-body-sm text-on-surface-variant"
                  >Menampilkan 1-5 dari total 12 pelayaran terdaftar</span
                >
                <div class="flex items-center gap-2">
                  <button
                    class="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors"
                  >
                    <span class="material-symbols-outlined text-[16px]"
                      >chevron_left</span
                    >
                  </button>
                  <button
                    class="w-8 h-8 rounded bg-secondary text-on-secondary font-label-sm text-label-sm font-bold flex items-center justify-center shadow-sm"
                    >1</button
                  >
                  <button
                    class="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm font-bold flex items-center justify-center transition-colors"
                    >2</button
                  >
                  <button
                    class="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high text-on-surface font-label-sm text-label-sm font-bold flex items-center justify-center transition-colors"
                    >3</button
                  >
                  <button
                    class="w-8 h-8 rounded bg-surface-container hover:bg-surface-container-high text-on-surface flex items-center justify-center transition-colors"
                  >
                    <span class="material-symbols-outlined text-[16px]"
                      >chevron_right</span
                    >
                  </button>
                </div>
              </div>
            </div>
            <!-- Operational Protocol & Hub Map Reference Section -->
            <div
              class="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch"
            >
              <!-- Dermaga Status & Dock Allocation Board -->
              <div
                class="lg:col-span-6 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between"
              >
                <div class="flex flex-col gap-space-xs">
                  <div class="flex items-center justify-between">
                    <span
                      class="font-label-sm text-label-sm text-outline uppercase tracking-wider"
                      >Alokasi Tambat Dermaga</span
                    >
                    <span
                      class="font-label-sm text-label-sm text-secondary font-semibold"
                      >Real-Time Sensor Dermaga</span
                    >
                  </div>
                  <h4
                    class="font-headline-sm text-headline-sm text-on-surface font-bold"
                    >Status Dermaga Pelabuhan Sungai Duku</h4
                  >
                </div>
                <div
                  class="grid grid-cols-1 sm:grid-cols-2 gap-space-md mt-space-md"
                >
                  <!-- Dermaga A -->
                  <div
                    class="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between"
                  >
                    <div>
                      <div class="flex items-center justify-between">
                        <span
                          class="font-headline-sm text-headline-sm font-bold text-on-surface"
                          >Dermaga A</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-surface-container-highest text-secondary font-bold px-2 py-0.5 rounded"
                          >Aktif Muat</span
                        >
                      </div>
                      <p
                        class="font-body-sm text-body-sm text-on-surface-variant mt-1"
                        >Khusus Kapal Penumpang Menengah / KM Jelatik</p
                      >
                    </div>
                    <div class="mt-space-md pt-space-xs flex flex-col gap-1">
                      <div
                        class="flex justify-between font-label-sm text-label-sm"
                      >
                        <span class="text-on-surface-variant"
                          >Kedalaman Air:</span
                        >
                        <span class="font-bold text-on-surface">4.2 Meter</span>
                      </div>
                      <div
                        class="flex justify-between font-label-sm text-label-sm"
                      >
                        <span class="text-on-surface-variant"
                          >Armada Bersandar:</span
                        >
                        <span class="font-bold text-secondary">KM Jelatik</span>
                      </div>
                    </div>
                  </div>
                  <!-- Dermaga B -->
                  <div
                    class="p-space-md rounded-xl bg-surface-container-low flex flex-col justify-between"
                  >
                    <div>
                      <div class="flex items-center justify-between">
                        <span
                          class="font-headline-sm text-headline-sm font-bold text-on-surface"
                          >Dermaga B</span
                        >
                        <span
                          class="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed font-bold px-2 py-0.5 rounded"
                          >Boarding Cepat</span
                        >
                      </div>
                      <p
                        class="font-body-sm text-body-sm text-on-surface-variant mt-1"
                        >Ponton Apung Cepat / Fast Speedboat Hub</p
                      >
                    </div>
                    <div class="mt-space-md pt-space-xs flex flex-col gap-1">
                      <div
                        class="flex justify-between font-label-sm text-label-sm"
                      >
                        <span class="text-on-surface-variant"
                          >Kedalaman Air:</span
                        >
                        <span class="font-bold text-on-surface">3.8 Meter</span>
                      </div>
                      <div
                        class="flex justify-between font-label-sm text-label-sm"
                      >
                        <span class="text-on-surface-variant"
                          >Armada Bersandar:</span
                        >
                        <span class="font-bold text-secondary">Nagaline</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  class="mt-space-md p-space-sm rounded-lg bg-surface-container flex items-center justify-between"
                >
                  <div class="flex items-center gap-space-xs">
                    <span
                      class="material-symbols-outlined text-secondary text-[20px]"
                      >info</span
                    >
                    <span class="font-body-sm text-body-sm text-on-surface"
                      >Rotasi sandar maksimal: <strong>45 Menit</strong> sebelum
                      peluit keberangkatan.</span
                    >
                  </div>
                  <button
                    class="font-label-sm text-label-sm text-secondary font-bold hover:underline"
                    >Log Dermaga →</button
                  >
                </div>
              </div>
              <!-- Hub Transit Map Preview (Sungai Duku to Kepulauan Meranti) -->
              <div
                class="lg:col-span-6 bg-surface-container-lowest p-space-lg rounded-xl shadow-sm flex flex-col justify-between"
              >
                <div class="flex items-center justify-between mb-space-sm">
                  <div class="flex items-center gap-space-xs">
                    <span
                      class="material-symbols-outlined text-secondary text-[20px]"
                      >map</span
                    >
                    <h4
                      class="font-headline-sm text-headline-sm text-on-surface font-bold"
                      >Koridor Pelayaran Riau - Kep. Meranti</h4
                    >
                  </div>
                  <span
                    class="font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded text-outline font-semibold"
                    >Trak Alur Siak</span
                  >
                </div>
                <div
                  class="w-full h-48 bg-cover bg-center rounded-lg relative overflow-hidden shadow-inner"
                  data-location="Pelabuhan Sungai Duku Pekanbaru, Riau, Indonesia"
                  style="
                    background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuAY7UGVuEnhrWlEir9M7R4kip4L22qz2G8QiIXQRMkVBumzCwv42c21r3m9XQf6FLGLjo7sZ0AX9O-QpRfZDrmy6tvBzEdlNMw-KNnqGV6xyRHAN32-DU-sJhNppH2CF7PLtMl1oOdoj65IRde7uVuTxF9w0-SWJNuBNC9i-1GUIxDr7bXXt1GJ3MpbDnR4_pUfoq--S5OcDb16NwHzqaYAzAuyfVQCxsvBQsclmgc');
                  "
                >
                  <div
                    class="absolute inset-0 bg-primary/20 backdrop-blur-[1px] flex flex-col justify-between p-space-md"
                  >
                    <div class="flex justify-between items-start">
                      <div
                        class="bg-surface/90 backdrop-blur-md px-2.5 py-1 rounded text-primary font-label-sm text-label-sm font-bold shadow-sm"
                      >
                        Pekanbaru (Sungai Duku)
                      </div>
                      <div
                        class="bg-surface/90 backdrop-blur-md px-2.5 py-1 rounded text-secondary font-label-sm text-label-sm font-bold shadow-sm"
                      >
                        Tanjung Buton (Siak)
                      </div>
                      <div
                        class="bg-surface/90 backdrop-blur-md px-2.5 py-1 rounded text-primary font-label-sm text-label-sm font-bold shadow-sm"
                      >
                        Selatpanjang (Meranti)
                      </div>
                    </div>
                    <div
                      class="flex items-center justify-between text-on-primary bg-primary/70 backdrop-blur-md px-space-sm py-1.5 rounded font-label-sm text-label-sm"
                    >
                      <span class="flex items-center gap-1"
                        ><span
                          class="w-2 h-2 rounded-full bg-tertiary-fixed-dim"
                        ></span>
                        Alur Sungai: Aman Rambu</span
                      >
                      <span>Kecepatan Arus Sungai Siak: 1.2 knot</span>
                    </div>
                  </div>
                </div>
                <div
                  class="grid grid-cols-3 gap-space-sm mt-space-sm text-center"
                >
                  <div class="p-space-xs rounded bg-surface-container-low">
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant block"
                      >Jarak PKU - TJB</span
                    >
                    <span
                      class="font-label-md text-label-md font-bold text-on-surface"
                      >68 Mil Laut</span
                    >
                  </div>
                  <div class="p-space-xs rounded bg-surface-container-low">
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant block"
                      >Jarak TJB - SLP</span
                    >
                    <span
                      class="font-label-md text-label-md font-bold text-on-surface"
                      >22 Mil Laut</span
                    >
                  </div>
                  <div class="p-space-xs rounded bg-surface-container-low">
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant block"
                      >Total Trayek</span
                    >
                    <span
                      class="font-label-md text-label-md font-bold text-secondary"
                      >3 Titik Hub</span
                    >
                  </div>
                </div>
              </div>
            </div>
            <!-- Modal Quick Panel: Tambah & Edit Jadwal Pelayaran Baru (Interactive Dialog) -->
            <div
              class="fixed inset-0 z-50 bg-primary/40 backdrop-blur-sm items-center justify-center p-space-md"
              id="scheduleModal"
              :class="modalOpen ? 'flex' : 'hidden'"
              @click.self="modalOpen = false"
            >
              <div
                class="bg-surface-container-lowest w-full max-w-2xl rounded-2xl shadow-xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200"
              >
                <!-- Modal Header -->
                <div
                  class="p-space-lg bg-surface-container-low flex items-center justify-between"
                >
                  <div class="flex items-center gap-space-sm">
                    <div
                      class="w-10 h-10 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shadow-sm"
                    >
                      <span class="material-symbols-outlined text-[22px]"
                        >more_time</span
                      >
                    </div>
                    <div class="flex flex-col">
                      <h3
                        class="font-headline-sm text-headline-sm text-on-surface font-bold"
                        >Input Jadwal Pelayaran Baru</h3
                      >
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant"
                        >Sistem Otoritas Pelabuhan Sungai Duku</span
                      >
                    </div>
                  </div>
                  <button
                    class="w-9 h-9 rounded-lg hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                    id="closeScheduleModalBtn"
                    @click="modalOpen = false"
                  >
                    <span class="material-symbols-outlined text-[20px]"
                      >close</span
                    >
                  </button>
                </div>
                <!-- Modal Body Form -->
                <form
                  class="p-space-lg flex flex-col gap-space-md"
                  id="newScheduleForm"
                  @submit.prevent="modalOpen = false"
                >
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <!-- Armada Selection -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Armada Kapal Resmi</label
                      >
                      <div class="relative">
                        <select
                          class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary appearance-none text-body-md pr-8"
                          id="modalVesselSelect"
                          @change="updateQuota"
                        >
                          <option value="KM Jelatik"
                            >KM Jelatik (Kapasitas: 250 Pax)</option
                          >
                          <option value="Nagaline"
                            >Nagaline (Kapasitas: 180 Pax)</option
                          >
                          <option value="Meranti Express"
                            >Meranti Express (Kapasitas: 200 Pax)</option
                          >
                          <option value="Verando"
                            >Verando (Kapasitas: 150 Pax)</option
                          >
                        </select>
                        <span
                          class="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-3 top-3 pointer-events-none"
                          >expand_more</span
                        >
                      </div>
                    </div>
                    <!-- Dermaga Allocation -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Alokasi Dermaga Sandar</label
                      >
                      <div class="relative">
                        <select
                          class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary appearance-none text-body-md pr-8"
                        >
                          <option value="Dermaga A"
                            >Dermaga A (Pelabuhan Sungai Duku)</option
                          >
                          <option value="Dermaga B"
                            >Dermaga B (Pelabuhan Sungai Duku)</option
                          >
                          <option value="Pier Tanjung Buton"
                            >Pier Tanjung Buton</option
                          >
                          <option value="Pier Selatpanjang"
                            >Pier Selatpanjang</option
                          >
                        </select>
                        <span
                          class="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-3 top-3 pointer-events-none"
                          >expand_more</span
                        >
                      </div>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <!-- Origin -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Pelabuhan Asal</label
                      >
                      <select
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                      >
                        <option value="Sungai Duku (PKU)"
                          >Pelabuhan Sungai Duku (PKU)</option
                        >
                        <option value="Tanjung Buton (TJB)"
                          >Pelabuhan Tanjung Buton (TJB)</option
                        >
                        <option value="Selatpanjang (SLP)"
                          >Pelabuhan Selatpanjang (SLP)</option
                        >
                      </select>
                    </div>
                    <!-- Destination -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Pelabuhan Tujuan</label
                      >
                      <select
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                      >
                        <option value="Selatpanjang (SLP)"
                          >Pelabuhan Selatpanjang (SLP)</option
                        >
                        <option value="Tanjung Buton (TJB)"
                          >Pelabuhan Tanjung Buton (TJB)</option
                        >
                        <option value="Sungai Duku (PKU)"
                          >Pelabuhan Sungai Duku (PKU)</option
                        >
                      </select>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                    <!-- Departure Time -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Waktu Berangkat (WIB)</label
                      >
                      <input
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                        required=""
                        type="time"
                        value="08:30"
                      />
                    </div>
                    <!-- Arrival Estimate (ETA) -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Estimasi Tiba (ETA)</label
                      >
                      <input
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                        required=""
                        type="time"
                        value="14:00"
                      />
                    </div>
                    <!-- Seat Capacity Quota -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Total Kuota Kursi</label
                      >
                      <input
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                        id="modalQuotaInput"
                        v-model.number="quota"
                        required=""
                        type="number"
                      />
                    </div>
                  </div>
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                    <!-- Official Standard Fare -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Tarif Resmi Terdaftar (Rp)</label
                      >
                      <input
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                        placeholder="Contoh: 165000"
                        required=""
                        type="text"
                        value="Rp 165.000"
                      />
                    </div>
                    <!-- Initial Voyage Status -->
                    <div class="flex flex-col gap-1">
                      <label
                        class="font-label-sm text-label-sm font-bold text-on-surface uppercase tracking-wider"
                        >Status Awal Pelayaran</label
                      >
                      <select
                        class="w-full bg-surface-container-low px-space-sm py-2.5 rounded-lg text-on-surface font-semibold focus:outline-none focus:ring-2 focus:ring-secondary text-body-md"
                      >
                        <option value="On Schedule"
                          >On Schedule (Sesuai Jadwal)</option
                        >
                        <option value="Boarding">Boarding Terbuka</option>
                        <option value="Tertunda Cuaca"
                          >Tertunda Cuaca BMKG</option
                        >
                      </select>
                    </div>
                  </div>
                  <!-- Modal Footer Actions -->
                  <div
                    class="pt-space-md flex items-center justify-end gap-space-sm border-t-0"
                  >
                    <button
                      class="px-space-md py-2.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md font-semibold"
                      id="cancelScheduleModalBtn"
                      @click="modalOpen = false"
                      type="button"
                    >
                      Batalkan
                    </button>
                    <button
                      class="px-space-lg py-2.5 rounded-lg bg-secondary hover:bg-primary text-on-secondary transition-colors font-label-md text-label-md font-bold shadow-sm flex items-center gap-1.5"
                      type="submit"
                    >
                      <span class="material-symbols-outlined text-[18px]"
                        >save</span
                      >
                      <span>Simpan & Publikasikan Jadwal</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main></div
      >
    </div>
  </div>
</template>

<style src="./kapalku-admin.css"></style>
