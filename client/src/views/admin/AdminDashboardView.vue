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
              aria-current="page"
              class="flex items-center gap-space-sm px-space-sm py-2.5 rounded-lg transition-colors bg-secondary text-on-secondary font-semibold shadow-sm"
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
            <div
              class="flex flex-col xl:flex-row xl:items-center justify-between gap-space-md"
            >
              <div class="flex flex-col">
                <div class="flex items-center gap-2">
                  <span
                    class="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold"
                    >Ringkasan Operasional Hari Ini</span
                  >
                  <span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  <span
                    class="font-label-sm text-label-sm text-on-surface-variant font-medium"
                    >Rabu, 23 Oktober 2024 • Sesi Pagi 07:45 WIB</span
                  >
                </div>
                <h1
                  class="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight mt-1"
                  >Pusat Kendali Port Ops & Manifest Tiket</h1
                >
                <p
                  class="font-body-sm text-body-sm text-on-surface-variant mt-0.5"
                  >Monitoring pergerakan armada lintas pulau Riau – Riau Daratan
                  via Base Hub Pelabuhan Sungai Duku.</p
                >
              </div>
              <div class="flex flex-wrap items-center gap-space-xs">
                <button
                  class="flex items-center gap-2 px-space-md py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-lg text-label-lg transition-all shadow-sm"
                >
                  <span
                    class="material-symbols-outlined text-[18px] text-secondary"
                    >print</span
                  >
                  <span>Cetak Rekap Manifest</span>
                </button>
                <button
                  class="flex items-center gap-2 px-space-md py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-lg text-label-lg transition-all shadow-sm"
                >
                  <span
                    class="material-symbols-outlined text-[18px] text-secondary"
                    >add_circle</span
                  >
                  <span>Tambah Jadwal Baru</span>
                </button>
                <button
                  class="flex items-center gap-2 px-space-md py-2.5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all shadow-sm"
                >
                  <span class="material-symbols-outlined text-[18px]"
                    >verified</span
                  >
                  <span>Verifikasi Pembayaran (14)</span>
                </button>
              </div>
            </div>
            <div
              class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md"
            >
              <div
                class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-start justify-between">
                  <div class="flex flex-col">
                    <span
                      class="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold"
                      >Total Pendapatan Tiket</span
                    >
                    <span
                      class="font-headline-md text-headline-md font-extrabold text-on-surface mt-1"
                      >Rp 184.250.000</span
                    >
                  </div>
                  <div
                    class="w-10 h-10 rounded-lg bg-secondary-fixed/40 flex items-center justify-center text-secondary"
                  >
                    <span class="material-symbols-outlined text-[22px]"
                      >payments</span
                    >
                  </div>
                </div>
                <div class="mt-4 pt-3 flex items-center justify-between">
                  <div
                    class="flex items-center gap-1.5 text-tertiary-container font-label-sm text-label-sm font-bold"
                  >
                    <span class="material-symbols-outlined text-[16px]"
                      >trending_up</span
                    >
                    <span>+14.8% vs kemarin</span>
                  </div>
                  <span
                    class="font-body-sm text-body-sm text-on-surface-variant"
                    >Target Rp 210 Jt</span
                  >
                </div>
              </div>
              <div
                class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-start justify-between">
                  <div class="flex flex-col">
                    <span
                      class="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold"
                      >Manifest Penumpang Terdaftar</span
                    >
                    <span
                      class="font-headline-md text-headline-md font-extrabold text-on-surface mt-1"
                      >1.428
                      <span
                        class="font-headline-sm text-headline-sm font-medium text-on-surface-variant"
                        >Orang</span
                      ></span
                    >
                  </div>
                  <div
                    class="w-10 h-10 rounded-lg bg-surface-container-highest/60 flex items-center justify-center text-primary-container"
                  >
                    <span class="material-symbols-outlined text-[22px]"
                      >group</span
                    >
                  </div>
                </div>
                <div class="mt-4 pt-3 flex items-center justify-between">
                  <div
                    class="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm font-semibold"
                  >
                    <span class="material-symbols-outlined text-[16px]"
                      >airplane_ticket</span
                    >
                    <span>890 Dewasa • 538 Anak</span>
                  </div>
                  <span
                    class="font-body-sm text-body-sm text-on-surface-variant"
                    >Kapasitas 1.700</span
                  >
                </div>
              </div>
              <div
                class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-start justify-between">
                  <div class="flex flex-col">
                    <span
                      class="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold"
                      >Tingkat Okupansi Armada</span
                    >
                    <span
                      class="font-headline-md text-headline-md font-extrabold text-on-surface mt-1"
                      >86.4%</span
                    >
                  </div>
                  <div
                    class="w-10 h-10 rounded-lg bg-tertiary-fixed/30 flex items-center justify-center text-tertiary-container"
                  >
                    <span class="material-symbols-outlined text-[22px]"
                      >directions_boat</span
                    >
                  </div>
                </div>
                <div class="mt-4 pt-3 flex flex-col gap-1.5">
                  <div
                    class="w-full bg-surface-container h-2 rounded-full overflow-hidden"
                  >
                    <div
                      class="bg-secondary h-full rounded-full"
                      style="width: 86.4%"
                    ></div>
                  </div>
                  <div
                    class="flex items-center justify-between font-label-sm text-label-sm text-on-surface-variant"
                  >
                    <span>Optimal (>80%)</span>
                    <span class="font-bold text-on-surface"
                      >4 Armada Aktif</span
                    >
                  </div>
                </div>
              </div>
              <div
                class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden flex flex-col justify-between"
              >
                <div class="flex items-start justify-between">
                  <div class="flex flex-col">
                    <span
                      class="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold"
                      >Menunggu Verifikasi Loket</span
                    >
                    <span
                      class="font-headline-md text-headline-md font-extrabold text-error mt-1"
                      >14
                      <span
                        class="font-headline-sm text-headline-sm font-medium text-on-surface-variant"
                        >Faktur</span
                      ></span
                    >
                  </div>
                  <div
                    class="w-10 h-10 rounded-lg bg-error-container/40 flex items-center justify-center text-error"
                  >
                    <span class="material-symbols-outlined text-[22px]"
                      >pending_actions</span
                    >
                  </div>
                </div>
                <div class="mt-4 pt-3 flex items-center justify-between">
                  <span
                    class="font-label-sm text-label-sm bg-error-container text-on-error-container px-2 py-0.5 rounded font-bold"
                    >11 QRIS • 3 Tunai</span
                  >
                  <a
                    class="font-label-sm text-label-sm text-secondary font-bold hover:underline flex items-center gap-0.5"
                    href="#"
                  >
                    <span>Proses Cepat</span>
                    <span class="material-symbols-outlined text-[14px]"
                      >arrow_forward</span
                    >
                  </a>
                </div>
              </div>
            </div>
            <div
              class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start"
            >
              <div
                class="lg:col-span-8 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md"
              >
                <div
                  class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs"
                >
                  <div>
                    <span
                      class="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider"
                      >Analitik Volume Penumpang</span
                    >
                    <h2
                      class="font-headline-sm text-headline-sm font-bold text-on-surface"
                      >Tren Pemesanan & Penyeberangan Mingguan</h2
                    >
                  </div>
                  <div
                    class="flex items-center gap-2 bg-surface-container-low px-2 py-1.5 rounded-lg"
                  >
                    <div class="flex items-center gap-1.5">
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-primary-container"
                      ></span>
                      <span
                        class="font-label-sm text-label-sm text-on-surface font-semibold"
                        >Sungai Duku</span
                      >
                    </div>
                    <div class="flex items-center gap-1.5">
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-secondary"
                      ></span>
                      <span
                        class="font-label-sm text-label-sm text-on-surface font-semibold"
                        >Tanjung Buton</span
                      >
                    </div>
                    <div class="flex items-center gap-1.5">
                      <span
                        class="w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim"
                      ></span>
                      <span
                        class="font-label-sm text-label-sm text-on-surface font-semibold"
                        >Selatpanjang</span
                      >
                    </div>
                  </div>
                </div>
                <div class="w-full pt-4">
                  <svg
                    class="w-full h-auto overflow-visible select-none"
                    viewBox="0 0 740 260"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <line
                      stroke="#d3e4fe"
                      stroke-dasharray="4 4"
                      stroke-width="1"
                      x1="40"
                      x2="720"
                      y1="20"
                      y2="20"
                    ></line>
                    <text
                      fill="#74777e"
                      font-family="Plus Jakarta Sans"
                      font-size="10"
                      text-anchor="end"
                      x="30"
                      y="24"
                    >
                      1800
                    </text>
                    <line
                      stroke="#d3e4fe"
                      stroke-dasharray="4 4"
                      stroke-width="1"
                      x1="40"
                      x2="720"
                      y1="75"
                      y2="75"
                    ></line>
                    <text
                      fill="#74777e"
                      font-family="Plus Jakarta Sans"
                      font-size="10"
                      text-anchor="end"
                      x="30"
                      y="79"
                    >
                      1350
                    </text>
                    <line
                      stroke="#d3e4fe"
                      stroke-dasharray="4 4"
                      stroke-width="1"
                      x1="40"
                      x2="720"
                      y1="130"
                      y2="130"
                    ></line>
                    <text
                      fill="#74777e"
                      font-family="Plus Jakarta Sans"
                      font-size="10"
                      text-anchor="end"
                      x="30"
                      y="134"
                    >
                      900
                    </text>
                    <line
                      stroke="#d3e4fe"
                      stroke-dasharray="4 4"
                      stroke-width="1"
                      x1="40"
                      x2="720"
                      y1="185"
                      y2="185"
                    ></line>
                    <text
                      fill="#74777e"
                      font-family="Plus Jakarta Sans"
                      font-size="10"
                      text-anchor="end"
                      x="30"
                      y="189"
                    >
                      450
                    </text>
                    <line
                      stroke="#c3c6ce"
                      stroke-width="1.5"
                      x1="40"
                      x2="720"
                      y1="230"
                      y2="230"
                    ></line>
                    <!-- Day 1: Sen -->
                    <g transform="translate(70, 0)">
                      <rect
                        fill="#0f2942"
                        height="160"
                        rx="3"
                        width="16"
                        x="0"
                        y="70"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="125"
                        rx="3"
                        width="16"
                        x="20"
                        y="105"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="90"
                        rx="3"
                        width="16"
                        x="40"
                        y="140"
                      ></rect>
                      <text
                        fill="#43474d"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="600"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Sen
                      </text>
                    </g>
                    <!-- Day 2: Sel -->
                    <g transform="translate(165, 0)">
                      <rect
                        fill="#0f2942"
                        height="170"
                        rx="3"
                        width="16"
                        x="0"
                        y="60"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="140"
                        rx="3"
                        width="16"
                        x="20"
                        y="90"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="100"
                        rx="3"
                        width="16"
                        x="40"
                        y="130"
                      ></rect>
                      <text
                        fill="#43474d"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="600"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Sel
                      </text>
                    </g>
                    <!-- Day 3: Rab (Today) -->
                    <g transform="translate(260, 0)">
                      <rect
                        fill="#eff4ff"
                        height="225"
                        opacity="0.8"
                        rx="6"
                        width="72"
                        x="-8"
                        y="10"
                      ></rect>
                      <rect
                        fill="#0f2942"
                        height="195"
                        rx="3"
                        width="16"
                        x="0"
                        y="35"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="165"
                        rx="3"
                        width="16"
                        x="20"
                        y="65"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="130"
                        rx="3"
                        width="16"
                        x="40"
                        y="100"
                      ></rect>
                      <text
                        fill="#006398"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="700"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Rab (Hari Ini)
                      </text>
                    </g>
                    <!-- Day 4: Kam -->
                    <g transform="translate(355, 0)">
                      <rect
                        fill="#0f2942"
                        height="150"
                        rx="3"
                        width="16"
                        x="0"
                        y="80"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="120"
                        rx="3"
                        width="16"
                        x="20"
                        y="110"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="80"
                        rx="3"
                        width="16"
                        x="40"
                        y="150"
                      ></rect>
                      <text
                        fill="#43474d"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="600"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Kam
                      </text>
                    </g>
                    <!-- Day 5: Jum -->
                    <g transform="translate(450, 0)">
                      <rect
                        fill="#0f2942"
                        height="185"
                        rx="3"
                        width="16"
                        x="0"
                        y="45"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="160"
                        rx="3"
                        width="16"
                        x="20"
                        y="70"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="115"
                        rx="3"
                        width="16"
                        x="40"
                        y="115"
                      ></rect>
                      <text
                        fill="#43474d"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="600"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Jum
                      </text>
                    </g>
                    <!-- Day 6: Sab -->
                    <g transform="translate(545, 0)">
                      <rect
                        fill="#0f2942"
                        height="205"
                        rx="3"
                        width="16"
                        x="0"
                        y="25"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="180"
                        rx="3"
                        width="16"
                        x="20"
                        y="50"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="140"
                        rx="3"
                        width="16"
                        x="40"
                        y="90"
                      ></rect>
                      <text
                        fill="#43474d"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="600"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Sab
                      </text>
                    </g>
                    <!-- Day 7: Min -->
                    <g transform="translate(640, 0)">
                      <rect
                        fill="#0f2942"
                        height="200"
                        rx="3"
                        width="16"
                        x="0"
                        y="30"
                      ></rect>
                      <rect
                        fill="#006398"
                        height="175"
                        rx="3"
                        width="16"
                        x="20"
                        y="55"
                      ></rect>
                      <rect
                        fill="#6bd8cb"
                        height="135"
                        rx="3"
                        width="16"
                        x="40"
                        y="95"
                      ></rect>
                      <text
                        fill="#43474d"
                        font-family="Plus Jakarta Sans"
                        font-size="11"
                        font-weight="600"
                        text-anchor="middle"
                        x="28"
                        y="248"
                      >
                        Min
                      </text>
                    </g>
                  </svg>
                </div>
                <div
                  class="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs bg-surface-container-low p-space-sm rounded-lg"
                >
                  <div class="flex items-center gap-2">
                    <div
                      class="w-2 h-8 rounded-full bg-primary-container"
                    ></div>
                    <div class="flex flex-col">
                      <span
                        class="font-label-sm text-label-sm text-on-surface-variant"
                        >Sungai Duku (PKU)</span
                      >
                      <span
                        class="font-label-md text-label-md font-bold text-on-surface"
                        >5.820 Pax / Mgg</span
                      >
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <div class="w-2 h-8 rounded-full bg-secondary"></div>
                    <div class="flex flex-col">
                      <span
                        class="font-label-sm text-label-sm text-on-surface-variant"
                        >Tanjung Buton (SIAK)</span
                      >
                      <span
                        class="font-label-md text-label-md font-bold text-on-surface"
                        >3.940 Pax / Mgg</span
                      >
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <div
                      class="w-2 h-8 rounded-full bg-tertiary-fixed-dim"
                    ></div>
                    <div class="flex flex-col">
                      <span
                        class="font-label-sm text-label-sm text-on-surface-variant"
                        >Selatpanjang (MER)</span
                      >
                      <span
                        class="font-label-md text-label-md font-bold text-on-surface"
                        >2.410 Pax / Mgg</span
                      >
                    </div>
                  </div>
                </div>
              </div>
              <div
                class="lg:col-span-4 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span
                      class="material-symbols-outlined text-secondary text-[22px]"
                      >radar</span
                    >
                    <h2
                      class="font-headline-sm text-headline-sm font-bold text-on-surface"
                      >Feed Pelabuhan</h2
                    >
                  </div>
                  <span
                    class="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded font-bold uppercase"
                    >Live Ops</span
                  >
                </div>
                <div
                  class="bg-surface-container-low rounded-lg p-space-sm flex flex-col gap-2"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-1.5 text-secondary">
                      <span class="material-symbols-outlined text-[18px]"
                        >cloud</span
                      >
                      <span class="font-label-md text-label-md font-bold"
                        >Laporan Maritim BMKG</span
                      >
                    </div>
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant"
                      >Update 07:00 WIB</span
                    >
                  </div>
                  <div
                    class="flex items-center justify-between text-on-surface font-body-sm text-body-sm"
                  >
                    <span>Ketinggian Ombak:</span>
                    <span class="font-bold text-tertiary-container"
                      >0.6m • Tenang / Aman</span
                    >
                  </div>
                  <div
                    class="flex items-center justify-between text-on-surface font-body-sm text-body-sm"
                  >
                    <span>Kecepatan Angin:</span>
                    <span class="font-bold">8 knot Barat Daya</span>
                  </div>
                  <div
                    class="flex items-center justify-between text-on-surface font-body-sm text-body-sm"
                  >
                    <span>Jarak Pandang:</span>
                    <span class="font-bold">9.5 km (Optimal)</span>
                  </div>
                </div>
                <div class="flex flex-col gap-space-sm">
                  <span
                    class="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-bold"
                    >Aktivitas Gerbang Dermaga</span
                  >
                  <div class="flex items-start gap-2.5">
                    <div
                      class="w-7 h-7 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed shrink-0 mt-0.5"
                    >
                      <span class="material-symbols-outlined text-[16px]"
                        >sensors</span
                      >
                    </div>
                    <div class="flex flex-col min-w-0">
                      <span
                        class="font-label-md text-label-md font-bold text-on-surface"
                        >Gate Barrier Dermaga A Terbuka</span
                      >
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant truncate"
                        >Check-in manifest KM Jelatik (238/250 kursi
                        masuk)</span
                      >
                      <span
                        class="font-label-sm text-label-sm text-on-surface-variant"
                        >2 menit yang lalu</span
                      >
                    </div>
                  </div>
                  <div class="flex items-start gap-2.5">
                    <div
                      class="w-7 h-7 rounded-full bg-error-container flex items-center justify-center text-on-error-container shrink-0 mt-0.5"
                    >
                      <span class="material-symbols-outlined text-[16px]"
                        >warning</span
                      >
                    </div>
                    <div class="flex flex-col min-w-0">
                      <span
                        class="font-label-md text-label-md font-bold text-error"
                        >Peringatan Kuota Tiket VIP</span
                      >
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant truncate"
                        >Meranti Express sisa 4 tiket kelas Eksekutif</span
                      >
                      <span
                        class="font-label-sm text-label-sm text-on-surface-variant"
                        >8 menit yang lalu</span
                      >
                    </div>
                  </div>
                  <div class="flex items-start gap-2.5">
                    <div
                      class="w-7 h-7 rounded-full bg-surface-container-highest flex items-center justify-center text-on-primary-fixed-variant shrink-0 mt-0.5"
                    >
                      <span class="material-symbols-outlined text-[16px]"
                        >anchor</span
                      >
                    </div>
                    <div class="flex flex-col min-w-0">
                      <span
                        class="font-label-md text-label-md font-bold text-on-surface"
                        >Verando Siap Docking</span
                      >
                      <span
                        class="font-body-sm text-body-sm text-on-surface-variant truncate"
                        >Teknisi memeriksa genset auxiliary & pelampung</span
                      >
                      <span
                        class="font-label-sm text-label-sm text-on-surface-variant"
                        >25 menit yang lalu</span
                      >
                    </div>
                  </div>
                </div>
                <div class="pt-2">
                  <div
                    class="bg-primary-container text-on-primary p-space-sm rounded-lg flex items-center justify-between"
                  >
                    <div class="flex items-center gap-2">
                      <span
                        class="material-symbols-outlined text-secondary-fixed text-[20px]"
                        >support_agent</span
                      >
                      <div class="flex flex-col">
                        <span class="font-label-md text-label-md font-semibold"
                          >Radio Dermaga VHF</span
                        >
                        <span
                          class="font-label-sm text-label-sm text-on-primary-container"
                          >Ch. 16 Standby Aktif</span
                        >
                      </div>
                    </div>
                    <span
                      class="w-2.5 h-2.5 rounded-full bg-tertiary-fixed animate-pulse"
                    ></span>
                  </div>
                </div>
              </div>
            </div>
            <div class="flex flex-col gap-space-sm">
              <div class="flex items-center justify-between">
                <div>
                  <span
                    class="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider"
                    >Kesiapan Armada Laut</span
                  >
                  <h2
                    class="font-headline-sm text-headline-sm font-bold text-on-surface"
                    >Status 4 Armada Utama Pelabuhan Sungai Duku</h2
                  >
                </div>
                <span
                  class="font-label-sm text-label-sm text-on-surface-variant"
                  >Sinkronisasi AIS Realtime</span
                >
              </div>
              <div
                class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md"
              >
                <div
                  class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between"
                >
                  <div class="flex flex-col gap-space-xs">
                    <div class="flex items-start justify-between">
                      <div class="flex items-center gap-2">
                        <div
                          class="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary"
                        >
                          <span class="material-symbols-outlined text-[20px]"
                            >directions_boat</span
                          >
                        </div>
                        <div class="flex flex-col">
                          <span
                            class="font-headline-sm text-headline-sm font-bold text-on-surface leading-tight"
                            >KM Jelatik</span
                          >
                          <span
                            class="font-label-sm text-label-sm text-on-surface-variant"
                            >Ferry Kayu Tradisional Modern</span
                          >
                        </div>
                      </div>
                    </div>
                    <div
                      class="mt-2 flex items-center gap-1.5 font-label-md text-label-md font-semibold text-secondary"
                    >
                      <span class="truncate">Sungai Duku</span>
                      <span class="material-symbols-outlined text-[16px]"
                        >arrow_forward</span
                      >
                      <span class="truncate">Selatpanjang</span>
                    </div>
                    <div
                      class="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1.5 mt-1"
                    >
                      <div
                        class="flex items-center justify-between text-body-sm font-body-sm"
                      >
                        <span class="text-on-surface-variant">Okupansi:</span>
                        <span class="font-bold text-on-surface"
                          >94% (238 / 250 Pax)</span
                        >
                      </div>
                      <div
                        class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 94%"
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 pt-3 flex items-center justify-between">
                    <span
                      class="font-label-sm text-label-sm bg-surface-container-high text-primary px-2 py-1 rounded font-bold"
                      >Dermaga A</span
                    >
                    <span
                      class="font-label-sm text-label-sm text-error font-bold flex items-center gap-1"
                    >
                      <span class="material-symbols-outlined text-[16px]"
                        >schedule</span
                      >
                      <span>08:30 WIB</span>
                    </span>
                  </div>
                </div>
                <div
                  class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between"
                >
                  <div class="flex flex-col gap-space-xs">
                    <div class="flex items-start justify-between">
                      <div class="flex items-center gap-2">
                        <div
                          class="w-8 h-8 rounded-lg bg-secondary-fixed/50 flex items-center justify-center text-secondary"
                        >
                          <span class="material-symbols-outlined text-[20px]"
                            >speed</span
                          >
                        </div>
                        <div class="flex flex-col">
                          <span
                            class="font-headline-sm text-headline-sm font-bold text-on-surface leading-tight"
                            >Nagaline</span
                          >
                          <span
                            class="font-label-sm text-label-sm text-on-surface-variant"
                            >Kapal Cepat Speedboat VIP</span
                          >
                        </div>
                      </div>
                    </div>
                    <div
                      class="mt-2 flex items-center gap-1.5 font-label-md text-label-md font-semibold text-secondary"
                    >
                      <span class="truncate">Sungai Duku</span>
                      <span class="material-symbols-outlined text-[16px]"
                        >arrow_forward</span
                      >
                      <span class="truncate">Tanjung Buton</span>
                    </div>
                    <div
                      class="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1.5 mt-1"
                    >
                      <div
                        class="flex items-center justify-between text-body-sm font-body-sm"
                      >
                        <span class="text-on-surface-variant">Okupansi:</span>
                        <span class="font-bold text-on-surface"
                          >88% (106 / 120 Pax)</span
                        >
                      </div>
                      <div
                        class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 88%"
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 pt-3 flex items-center justify-between">
                    <span
                      class="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-1 rounded font-bold flex items-center gap-1"
                    >
                      <span
                        class="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-ping"
                      ></span>
                      <span>Sedang Berlayar</span>
                    </span>
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant font-bold"
                      >ETA: 11:15 WIB</span
                    >
                  </div>
                </div>
                <div
                  class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between"
                >
                  <div class="flex flex-col gap-space-xs">
                    <div class="flex items-start justify-between">
                      <div class="flex items-center gap-2">
                        <div
                          class="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary-container"
                        >
                          <span class="material-symbols-outlined text-[20px]"
                            >sailing</span
                          >
                        </div>
                        <div class="flex flex-col">
                          <span
                            class="font-headline-sm text-headline-sm font-bold text-on-surface leading-tight"
                            >Meranti Express</span
                          >
                          <span
                            class="font-label-sm text-label-sm text-on-surface-variant"
                            >Ferry Express Multidrop</span
                          >
                        </div>
                      </div>
                    </div>
                    <div
                      class="mt-2 flex items-center gap-1.5 font-label-md text-label-md font-semibold text-secondary"
                    >
                      <span class="truncate">Sungai Duku</span>
                      <span class="material-symbols-outlined text-[16px]"
                        >arrow_forward</span
                      >
                      <span class="truncate">Buton • Selatpanjang</span>
                    </div>
                    <div
                      class="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1.5 mt-1"
                    >
                      <div
                        class="flex items-center justify-between text-body-sm font-body-sm"
                      >
                        <span class="text-on-surface-variant">Okupansi:</span>
                        <span class="font-bold text-on-surface"
                          >78% (156 / 200 Pax)</span
                        >
                      </div>
                      <div
                        class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden"
                      >
                        <div
                          class="bg-secondary h-full rounded-full"
                          style="width: 78%"
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 pt-3 flex items-center justify-between">
                    <span
                      class="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed px-2 py-1 rounded font-bold"
                      >Boarding Dermaga B</span
                    >
                    <span
                      class="font-label-sm text-label-sm text-on-surface font-bold flex items-center gap-1"
                    >
                      <span class="material-symbols-outlined text-[16px]"
                        >schedule</span
                      >
                      <span>13:00 WIB</span>
                    </span>
                  </div>
                </div>
                <div
                  class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between"
                >
                  <div class="flex flex-col gap-space-xs">
                    <div class="flex items-start justify-between">
                      <div class="flex items-center gap-2">
                        <div
                          class="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-outline"
                        >
                          <span class="material-symbols-outlined text-[20px]"
                            >build</span
                          >
                        </div>
                        <div class="flex flex-col">
                          <span
                            class="font-headline-sm text-headline-sm font-bold text-on-surface leading-tight"
                            >Verando</span
                          >
                          <span
                            class="font-label-sm text-label-sm text-on-surface-variant"
                            >Speedboat Reguler</span
                          >
                        </div>
                      </div>
                    </div>
                    <div
                      class="mt-2 flex items-center gap-1.5 font-label-md text-label-md font-semibold text-secondary"
                    >
                      <span class="truncate">Tanjung Buton</span>
                      <span class="material-symbols-outlined text-[16px]"
                        >arrow_forward</span
                      >
                      <span class="truncate">Selatpanjang</span>
                    </div>
                    <div
                      class="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1.5 mt-1"
                    >
                      <div
                        class="flex items-center justify-between text-body-sm font-body-sm"
                      >
                        <span class="text-on-surface-variant">Okupansi:</span>
                        <span class="font-bold text-on-surface"
                          >65% (52 / 80 Pax)</span
                        >
                      </div>
                      <div
                        class="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden"
                      >
                        <div
                          class="bg-secondary-container h-full rounded-full"
                          style="width: 65%"
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div class="mt-4 pt-3 flex items-center justify-between">
                    <span
                      class="font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant px-2 py-1 rounded font-bold"
                      >Perawatan / Sore</span
                    >
                    <span
                      class="font-label-sm text-label-sm text-on-surface-variant font-bold"
                      >Siap 15:45 WIB</span
                    >
                  </div>
                </div>
              </div>
            </div>
            <div
              class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md"
            >
              <div
                class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm"
              >
                <div class="flex flex-col">
                  <span
                    class="font-label-sm text-label-sm text-secondary font-bold uppercase tracking-wider"
                    >Antrian & Verifikasi Pemesanan</span
                  >
                  <h2
                    class="font-headline-sm text-headline-sm font-bold text-on-surface"
                    >Transaksi Pemesanan Tiket Terkini</h2
                  >
                </div>
                <div class="flex items-center gap-2">
                  <div class="relative">
                    <input
                      class="pl-8 pr-3 py-1.5 bg-surface-container-low rounded-lg text-body-sm font-body-sm text-on-surface outline-none focus:ring-2 focus:ring-secondary w-64"
                      placeholder="Cari Kode Booking / Penumpang..."
                      type="text"
                    />
                    <span
                      class="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-2 top-2"
                      >search</span
                    >
                  </div>
                  <button
                    class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center gap-1"
                  >
                    <span class="material-symbols-outlined text-[16px]"
                      >tune</span
                    >
                    <span>Filter</span>
                  </button>
                </div>
              </div>
              <div class="overflow-x-auto">
                <table class="w-full text-left font-body-md text-body-md">
                  <thead>
                    <tr
                      class="bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider"
                    >
                      <th class="py-3 px-4 rounded-l-lg">Kode Booking</th>
                      <th class="py-3 px-4">Nama Penumpang</th>
                      <th class="py-3 px-4">Rute Pelayaran</th>
                      <th class="py-3 px-4">Armada Kapal</th>
                      <th class="py-3 px-4">Metode Bayar</th>
                      <th class="py-3 px-4">Total Bayar</th>
                      <th class="py-3 px-4">Status</th>
                      <th class="py-3 px-4 text-right rounded-r-lg"
                        >Aksi Loket</th
                      >
                    </tr>
                  </thead>
                  <tbody class="divide-y-0">
                    <tr
                      class="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td
                        class="py-3.5 px-4 font-label-md text-label-md font-bold text-secondary"
                      >
                        KPK-20241023-0842
                      </td>
                      <td class="py-3.5 px-4 font-semibold text-on-surface">
                        Ahmad Fadillah (2 Pax)
                      </td>
                      <td
                        class="py-3.5 px-4 text-on-surface-variant font-body-sm text-body-sm"
                      >
                        Sungai Duku → Selatpanjang
                      </td>
                      <td class="py-3.5 px-4 text-on-surface font-medium">
                        KM Jelatik
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-on-surface font-bold"
                          >QRIS Dinamis</span
                        >
                      </td>
                      <td class="py-3.5 px-4 font-bold text-on-surface">
                        Rp 320.000
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="inline-flex items-center gap-1 font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-tertiary-container"
                          ></span>
                          Terbayar
                        </span>
                      </td>
                      <td class="py-3.5 px-4 text-right">
                        <button
                          class="px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-sm text-label-sm font-semibold transition-all"
                        >
                          Cetak Boarding
                        </button>
                      </td>
                    </tr>
                    <tr
                      class="hover:bg-surface-container-low/60 transition-colors bg-surface-container-low/30"
                    >
                      <td
                        class="py-3.5 px-4 font-label-md text-label-md font-bold text-secondary"
                      >
                        KPK-20241023-0841
                      </td>
                      <td class="py-3.5 px-4 font-semibold text-on-surface">
                        Siti Nurhaliza (1 Pax)
                      </td>
                      <td
                        class="py-3.5 px-4 text-on-surface-variant font-body-sm text-body-sm"
                      >
                        Sungai Duku → Tanjung Buton
                      </td>
                      <td class="py-3.5 px-4 text-on-surface font-medium">
                        Nagaline
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-on-surface font-bold"
                          >BSI Virtual Account</span
                        >
                      </td>
                      <td class="py-3.5 px-4 font-bold text-on-surface">
                        Rp 140.000
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="inline-flex items-center gap-1 font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-tertiary-container"
                          ></span>
                          Terbayar
                        </span>
                      </td>
                      <td class="py-3.5 px-4 text-right">
                        <button
                          class="px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-sm text-label-sm font-semibold transition-all"
                        >
                          Cetak Boarding
                        </button>
                      </td>
                    </tr>
                    <tr
                      class="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td
                        class="py-3.5 px-4 font-label-md text-label-md font-bold text-secondary"
                      >
                        KPK-20241023-0839
                      </td>
                      <td class="py-3.5 px-4 font-semibold text-on-surface">
                        Drs. H. M. Syukri (4 Pax VIP)
                      </td>
                      <td
                        class="py-3.5 px-4 text-on-surface-variant font-body-sm text-body-sm"
                      >
                        Sungai Duku → Selatpanjang
                      </td>
                      <td class="py-3.5 px-4 text-on-surface font-medium">
                        Meranti Express
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="font-label-sm text-label-sm px-2 py-0.5 rounded bg-error-container text-on-error-container font-bold"
                          >Tunai Loket</span
                        >
                      </td>
                      <td class="py-3.5 px-4 font-bold text-on-surface">
                        Rp 920.000
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="inline-flex items-center gap-1 font-label-sm text-label-sm bg-error-container text-on-error-container px-2 py-0.5 rounded-full font-bold animate-pulse"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-error"
                          ></span>
                          Menunggu
                        </span>
                      </td>
                      <td class="py-3.5 px-4 text-right">
                        <button
                          class="px-2.5 py-1 rounded bg-primary text-on-primary hover:bg-primary-container font-label-sm text-label-sm font-semibold transition-all"
                        >
                          Verifikasi Kasir
                        </button>
                      </td>
                    </tr>
                    <tr
                      class="hover:bg-surface-container-low/60 transition-colors bg-surface-container-low/30"
                    >
                      <td
                        class="py-3.5 px-4 font-label-md text-label-md font-bold text-secondary"
                      >
                        KPK-20241023-0835
                      </td>
                      <td class="py-3.5 px-4 font-semibold text-on-surface">
                        Budi Hartono (3 Pax)
                      </td>
                      <td
                        class="py-3.5 px-4 text-on-surface-variant font-body-sm text-body-sm"
                      >
                        Tanjung Buton → Selatpanjang
                      </td>
                      <td class="py-3.5 px-4 text-on-surface font-medium">
                        Verando
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-on-surface font-bold"
                          >Mandiri VA</span
                        >
                      </td>
                      <td class="py-3.5 px-4 font-bold text-on-surface">
                        Rp 360.000
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="inline-flex items-center gap-1 font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-tertiary-container"
                          ></span>
                          Terbayar
                        </span>
                      </td>
                      <td class="py-3.5 px-4 text-right">
                        <button
                          class="px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-sm text-label-sm font-semibold transition-all"
                        >
                          Cetak Boarding
                        </button>
                      </td>
                    </tr>
                    <tr
                      class="hover:bg-surface-container-low/60 transition-colors"
                    >
                      <td
                        class="py-3.5 px-4 font-label-md text-label-md font-bold text-secondary"
                      >
                        KPK-20241023-0830
                      </td>
                      <td class="py-3.5 px-4 font-semibold text-on-surface">
                        Rina Anggraini (1 Pax)
                      </td>
                      <td
                        class="py-3.5 px-4 text-on-surface-variant font-body-sm text-body-sm"
                      >
                        Sungai Duku → Selatpanjang
                      </td>
                      <td class="py-3.5 px-4 text-on-surface font-medium">
                        KM Jelatik
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-on-surface font-bold"
                          >QRIS Dinamis</span
                        >
                      </td>
                      <td class="py-3.5 px-4 font-bold text-on-surface">
                        Rp 160.000
                      </td>
                      <td class="py-3.5 px-4">
                        <span
                          class="inline-flex items-center gap-1 font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold"
                        >
                          <span
                            class="w-1.5 h-1.5 rounded-full bg-tertiary-container"
                          ></span>
                          Terbayar
                        </span>
                      </td>
                      <td class="py-3.5 px-4 text-right">
                        <button
                          class="px-2.5 py-1 rounded bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-sm text-label-sm font-semibold transition-all"
                        >
                          Cetak Boarding
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div
                class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs pt-space-xs"
              >
                <span class="font-body-sm text-body-sm text-on-surface-variant"
                  >Menampilkan 5 dari 142 transaksi hari ini</span
                >
                <div class="flex items-center gap-1">
                  <button
                    class="px-3 py-1 rounded bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label-sm text-label-sm disabled:opacity-50"
                    >Sebelumnya</button
                  >
                  <button
                    class="px-3 py-1 rounded bg-primary text-on-primary font-label-sm text-label-sm font-bold"
                    >1</button
                  >
                  <button
                    class="px-3 py-1 rounded bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm"
                    >2</button
                  >
                  <button
                    class="px-3 py-1 rounded bg-surface-container text-on-surface hover:bg-surface-container-high font-label-sm text-label-sm"
                    >3</button
                  >
                  <button
                    class="px-3 py-1 rounded bg-surface-container text-on-surface-variant hover:bg-surface-container-high font-label-sm text-label-sm"
                    >Berikutnya</button
                  >
                </div>
              </div>
            </div>
          </div></main
        ></div
      >
    </div>
  </div>
</template>

<style src="./kapalku-admin.css"></style>
