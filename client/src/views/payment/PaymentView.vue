
<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useBookingStore } from '@/stores/booking'
import * as paymentService from '@/services/paymentService'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const bookingStore = useBookingStore()

const loading = ref(false)
const error = ref(null)
const bookingCode = ref(route.params.bookingCode)
const booking = ref(null)

onMounted(() => {
  // Skip auth check untuk testing Midtrans
  // if (!authStore.isLoggedIn) {
  //   router.push('/login')
  //   return
  // }

  // Try load booking from store first
  const storedBooking = bookingStore.loadBooking()
  if (storedBooking) {
    booking.value = storedBooking
  } else {
    // Fallback to mock data for testing
    booking.value = {
      id: 1,
      code: bookingCode.value || 'KPK-20241024-88492',
      route: 'Merak → Bakauheni',
      vessel: 'KMP Portlink III',
      departureTime: '08:30 WIB',
      arrivalTime: '10:30 WIB',
      date: 'Kamis, 24 Oktober 2024',
      passengers: [
        { name: 'Budi Santoso', type: 'Dewasa' },
        { name: 'Ratna Dewi', type: 'Dewasa' }
      ],
      vehicle: 'B 1842 KPL',
      vehicleType: 'Golongan IVA',
      baseFare: 448000,
      insurance: 7000,
      portFee: 24000,
      tax: 4500,
      totalPrice: 483500
    }
  }

  loadMidtransSnap()
})

function loadMidtransSnap() {
  const script = document.createElement('script')
  script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
  script.setAttribute('data-client-key', import.meta.env.VITE_MIDTRANS_CLIENT_KEY || 'Mid-client-DvgCWY_TNH2IELQL')
  script.onload = () => console.log('Midtrans Snap loaded')
  document.head.appendChild(script)
}

async function handlePayment() {
  if (!booking.value?.id) {
    error.value = 'Data booking tidak valid'
    return
  }

  loading.value = true
  error.value = null

  try {
    const res = await paymentService.createPayment(booking.value.id)
    const snapToken = res.data.data.snapToken

    if (!window.snap) {
      throw new Error('Midtrans Snap not loaded')
    }

    window.snap.pay(snapToken, {
      onSuccess: (result) => {
        console.log('Payment success:', result)
        bookingStore.clearBooking()
        router.push('/riwayat')
      },
      onPending: (result) => {
        console.log('Payment pending:', result)
        alert('Pembayaran pending, silakan selesaikan pembayaran Anda')
      },
      onError: (result) => {
        console.error('Payment error:', result)
        error.value = 'Terjadi kesalahan saat pembayaran'
      },
      onClose: () => {
        console.log('Payment popup closed')
      }
    })
  } catch (err) {
    console.error('Create payment error:', err)
    if (err.response?.status === 401) {
      alert('Sesi berakhir, silakan login ulang')
      authStore.logout()
      router.push('/login')
    } else {
      error.value = err.response?.data?.message || 'Gagal membuat pembayaran. Silakan coba lagi.'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="legacy-page">
    <header class="fixed top-0 left-0 right-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md shadow-[0_1px_8px_rgba(15,41,66,0.06)]">
      <div class="h-20 max-w-7xl mx-auto px-6 lg:px-margin flex items-center justify-between gap-space-md">
        <div class="flex items-center gap-space-lg">
          <a class="flex items-center gap-space-sm" data-path="cari-tiket-dan-rute" href="/beranda-pencarian-tiket-kapal">
            <img
              alt="KapalKu Brand Logo"
              class="h-8 w-auto object-contain"
              src="https://lh3.googleusercontent.com/aida/AEtjO1VSjzN1dHUK24uRJRMMzI7h_muwtcDHLMng0F_s1Yd1kUxdn2VaFFFTnKK4cFdPhMR0ZDnj_ajeKf5CqGtVrCH0WmWRo1r8JsBdC-BMOT8XOSWDuwxPVs0qe3f_sFf53AhAGKBcMEgs8sSfh2pVIaz0GdS3-QWV-GWbRjeB_FF84Ta6ca_E9rgLg_qUcBsUdonRakYlRezx31biwfxKSSilkS0JWzzYBDT3ZFR9_5n8Uqk07thTWtTtEVI"
            />
            <div class="flex flex-col">
              <span class="font-headline-sm text-headline-sm text-primary tracking-tight">KapalKu</span>
              <span class="font-label-sm text-label-sm text-secondary uppercase tracking-widest">Maritime Express</span>
            </div>
          </a>

          <nav class="hidden xl:flex items-center gap-space-xs" data-active-classes="bg-surface-container-high text-primary font-label-lg rounded-lg">
            <a class="px-3 py-2 text-on-surface-variant font-label-lg text-label-lg transition-colors hover:text-on-surface hover:bg-surface-container-low rounded-lg" data-path="cari-tiket-dan-rute" href="/beranda-pencarian-tiket-kapal">Cari Tiket &amp; Rute</a>
            <a class="px-3 py-2 text-on-surface-variant font-label-lg text-label-lg transition-colors hover:text-on-surface hover:bg-surface-container-low rounded-lg" data-path="jadwal-keberangkatan" href="/hasil-pencarian-jadwal-kapal">Jadwal Keberangkatan</a>
            <a class="px-3 py-2 text-on-surface-variant font-label-lg text-label-lg transition-colors hover:text-on-surface hover:bg-surface-container-low rounded-lg" data-path="cek-manifest-dan-kargo" href="/formulir-reservasi-manifest">Cek Manifest &amp; Kargo</a>
            <a class="px-3 py-2 text-on-surface-variant font-label-lg text-label-lg transition-colors hover:text-on-surface hover:bg-surface-container-low rounded-lg" data-path="promo-dan-mitra-armada" href="/beranda-pencarian-tiket-kapal#promo">Promo &amp; Mitra Armada</a>
            <a class="px-3 py-2 text-on-surface-variant font-label-lg text-label-lg transition-colors hover:text-on-surface hover:bg-surface-container-low rounded-lg" data-path="riwayat-pesanan" href="/riwayat-pesanan-alur-pembatalan-refund">Riwayat Pesanan</a>
          </nav>
        </div>

        <div class="flex items-center gap-space-sm">
          <a class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container-high text-primary transition-colors" data-path="bantuan-pelayaran" href="/beranda-pencarian-tiket-kapal#bantuan">
            <span class="w-2 h-2 rounded-full bg-on-tertiary-container animate-pulse"></span>
            <span class="font-label-md text-label-md">Bantuan 24 Jam</span>
          </a>

          <div class="hidden sm:flex items-center px-2.5 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-label-md text-label-md gap-1">
            <span class="font-label-md text-label-md text-primary">IDR</span>
            <span class="text-outline-variant">|</span>
            <span class="font-label-md text-label-md text-secondary">ID</span>
          </div>

          <button aria-label="Notifikasi" class="relative p-2 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" type="button">
            <span class="material-symbols-outlined text-[22px]">notifications</span>
            <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error"></span>
          </button>

          <div class="flex items-center gap-space-sm pl-2">
            <img
              alt="Profile"
              class="w-8 h-8 rounded-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6IYXLCn0qyYL59jkummyuJANa9WOrKy7mZIxKFlCHjewwHOMz2Tu2eZlTYwI_PLuBoceX-VyQwL_o917V2mIX_zAprPURlBDU_ZfY4uu_HdSzUue0k6C1ZsEjnZ5RhqhktjJJUw9O45VZb0DUaWGJ8Mz3SN9GAypE7okS0PveTqL5mZJGVPmH55I66zM0Rt3KlXJSAqoRHIkmBz21RvU7l-ek00iCTIyBYwMPMRNfS4HR_g5N2BGG"
            />
            <div class="hidden lg:flex flex-col text-left">
              <div class="flex items-center gap-1">
                <span class="font-label-md text-label-md text-on-surface">Budi Santoso</span>
              </div>
              <span class="inline-block px-1.5 py-0.5 rounded bg-surface-container text-on-secondary-container font-label-sm text-label-sm">Member Gold</span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <main class="w-full pt-20 bg-background">
      <div class="flex flex-col w-full pb-20">
        <!-- Stepper Breadcrumb Header -->
        <section class="w-full bg-surface-container-low py-8 shadow-sm">
          <div class="max-w-7xl mx-auto px-6 lg:px-margin flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div class="flex flex-col gap-1">
              <div class="flex items-center gap-2 text-secondary">
                <span class="material-symbols-outlined text-[20px]">shield_lock</span>
                <span class="font-label-md text-label-md uppercase tracking-wider">Checkout Terenkripsi 256-Bit</span>
              </div>
              <h1 class="font-headline-lg text-headline-lg text-primary">Selesaikan Reservasi Pelayaran</h1>
            </div>

            <!-- Step Indicator -->
            <div class="flex items-center gap-2 sm:gap-4 bg-surface-container-lowest p-2 rounded-xl shadow-sm">
              <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-on-surface-variant">
                <span class="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center font-label-sm text-label-sm text-primary">âœ“</span>
                <span class="hidden sm:inline font-label-md text-label-md">Rute &amp; Armada</span>
              </div>
              <div class="w-6 h-0.5 bg-surface-container-high"></div>
              <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-on-surface-variant">
                <span class="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center font-label-sm text-label-sm text-primary">âœ“</span>
                <span class="hidden sm:inline font-label-md text-label-md">Data Manifest</span>
              </div>
              <div class="w-6 h-0.5 bg-secondary"></div>
              <div class="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-primary-container text-on-primary shadow-sm">
                <span class="w-6 h-6 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-label-sm text-label-sm font-bold">3</span>
                <span class="font-label-md text-label-md">Pembayaran</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Countdown Alert & Booking ID Banner -->
        <section class="max-w-7xl mx-auto px-6 lg:px-margin w-full -mt-4">
          <div class="bg-surface-container-lowest rounded-2xl shadow-md p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-error-container/60 text-error flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[28px] animate-pulse">timer</span>
              </div>
              <div class="flex flex-col">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-label-sm text-label-sm px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container">Slot Ditahan Sementara</span>
                  <span class="font-body-sm text-body-sm text-on-surface-variant">KMP Portlink III (Merak - Bakauheni)</span>
                </div>
                <p class="font-headline-sm text-headline-sm text-on-surface mt-0.5">
                  Selesaikan Pembayaran dalam:
                  <span class="text-error font-bold tracking-tight" id="payment-timer">14:48</span>
                  Menit
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 bg-surface-container-low px-4 py-2.5 rounded-xl self-start lg:self-center">
              <div class="flex flex-col">
                <span class="font-label-sm text-label-sm text-on-surface-variant uppercase">Kode Booking (PNR)</span>
                <span class="font-headline-sm text-headline-sm text-primary font-mono tracking-wider" id="booking-code">KPK-20241024-88492</span>
              </div>
              <button
                class="p-2 rounded-lg bg-surface-container-lowest text-secondary hover:text-primary transition-colors shadow-sm"
                onclick="navigator.clipboard.writeText('KPK-20241024-88492'); alert('Kode Booking disalin!');"
                title="Salin Kode Booking"
                type="button"
              >
                <span class="material-symbols-outlined text-[20px]">content_copy</span>
              </button>
            </div>
          </div>
        </section>

        <!-- 2-Column Checkout Layout -->
        <div class="max-w-7xl mx-auto px-6 lg:px-margin w-full mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <!-- LEFT COLUMN: Trust Badges & Policies -->
          <main class="lg:col-span-7 flex flex-col gap-6">
            <!-- Vessel Hero Card -->
            <div class="bg-surface-container-lowest rounded-2xl shadow-md overflow-hidden">
              <div class="relative h-64 bg-cover bg-center" 
                   style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuBFK-IDJzpS95lBUShugSzhqx0gBOOToHNJ4OFgOofCJiyLIOzCmy2I_lYqEV5pSyYl4QeDline50gMOt8nCRHoG4DgxoB5L3g1Hq8Z0CAd6qkMcWR1xtPRWxzjmFTsWCAy85EFkHm1p_dvYUPyFvCyDINQNcNFXtr9cSWQyGdPp8rI4jcFYaHUmVhhwQqiWKerVtMzcFX79MvhSSjjsUh-B11AUObE570mP8q7chsA19S8lXb86XmY')">
                <div class="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent"></div>
                <div class="absolute bottom-0 left-0 right-0 p-6 text-on-primary">
                  <div class="flex items-center gap-2 mb-2">
                    <span class="material-symbols-outlined text-[20px]">directions_boat</span>
                    <span class="font-label-sm uppercase tracking-wider">KMP Portlink III</span>
                  </div>
                  <h2 class="font-headline-lg text-headline-lg mb-2">Merak → Bakauheni</h2>
                  <p class="font-body-sm opacity-90">Dermaga Eksekutif • 2 Jam Penyeberangan Selat Sunda</p>
                </div>
              </div>
              
              <div class="p-6 flex items-center justify-around bg-surface-container-low/40">
                <div class="flex flex-col items-center">
                  <span class="material-symbols-outlined text-[32px] text-secondary mb-1">speed</span>
                  <span class="font-label-sm text-on-surface-variant">18 Knot</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="material-symbols-outlined text-[32px] text-secondary mb-1">airline_seat_recline_extra</span>
                  <span class="font-label-sm text-on-surface-variant">AC Eksekutif</span>
                </div>
                <div class="flex flex-col items-center">
                  <span class="material-symbols-outlined text-[32px] text-secondary mb-1">restaurant</span>
                  <span class="font-label-sm text-on-surface-variant">Kantin Kapal</span>
                </div>
              </div>
            </div>

            <!-- Trust Badges & Policies -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3">
                <div class="w-10 h-10 rounded-lg bg-surface-container text-secondary flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[22px]">verified_user</span>
                </div>
                <div class="flex flex-col">
                  <span class="font-label-md text-label-md text-primary">Proteksi Penyeberangan Jasa Raharja</span>
                  <span class="font-body-sm text-body-sm text-on-surface-variant">Seluruh penumpang dan kendaraan otomatis terlindungi asuransi resmi selama di lintasan laut.</span>
                </div>
              </div>

              <div class="bg-surface-container-lowest p-4 rounded-xl shadow-sm flex items-start gap-3">
                <div class="w-10 h-10 rounded-lg bg-surface-container text-secondary flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[22px]">cyclone</span>
                </div>
                <div class="flex flex-col">
                  <span class="font-label-md text-label-md text-primary">Garansi Cuaca Ekstrem BMKG</span>
                  <span class="font-body-sm text-body-sm text-on-surface-variant">Pengembalian dana 100% atau jadwal ulang tanpa biaya jika dermaga ditutup demi keselamatan.</span>
                </div>
              </div>
            </div>
          </main>

          <!-- RIGHT COLUMN: Order Summary & Instant Verification Action -->
          <aside class="lg:col-span-5 flex flex-col gap-6 sticky top-24">
            <!-- Voyage Overview Card -->
            <div class="bg-surface-container-lowest rounded-2xl shadow-md p-6 flex flex-col gap-5">
              <div class="flex items-center justify-between pb-3">
                <span class="font-label-sm text-label-sm text-secondary uppercase tracking-wider">Ringkasan Tiket Kapal</span>
                <span class="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-secondary-container font-label-sm text-label-sm font-semibold">Reguler Eksekutif</span>
              </div>

              <!-- Vessel & Crossing Details -->
              <div class="flex items-start gap-4">
                <div class="w-12 h-12 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[28px]">directions_boat</span>
                </div>

                <div class="flex flex-col">
                  <h3 class="font-headline-sm text-headline-sm text-primary">KMP Portlink III</h3>
                  <span class="font-body-sm text-body-sm text-on-surface-variant">Operator: PT ASDP Indonesia Ferry (Persero)</span>
                  <div class="flex items-center gap-1.5 mt-1 text-on-tertiary-container font-label-sm text-label-sm">
                    <span class="w-2 h-2 rounded-full bg-on-tertiary-container"></span>
                    <span>Dermaga Eksekutif Sosoro</span>
                  </div>
                </div>
              </div>

              <!-- Route Indicator Maplet -->
              <div class="bg-surface-container-low p-4 rounded-xl flex flex-col gap-3">
                <div class="flex items-center justify-between">
                  <div class="flex flex-col">
                    <span class="font-headline-sm text-headline-sm text-primary font-bold">08:30 WIB</span>
                    <span class="font-label-md text-label-md text-on-surface">Pelabuhan Merak</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant">Dermaga Eksekutif</span>
                  </div>

                  <div class="flex flex-col items-center px-2">
                    <span class="font-label-sm text-label-sm text-secondary">Â± 2 Jam Layar</span>
                    <div class="flex items-center gap-1 w-20 justify-center">
                      <span class="w-2 h-2 rounded-full bg-secondary"></span>
                      <span class="h-0.5 w-full bg-secondary"></span>
                      <span class="material-symbols-outlined text-[16px] text-secondary">navigation</span>
                    </div>
                    <span class="font-label-sm text-label-sm text-on-surface-variant">Selat Sunda</span>
                  </div>

                  <div class="flex flex-col items-end">
                    <span class="font-headline-sm text-headline-sm text-primary font-bold">10:30 WIB</span>
                    <span class="font-label-md text-label-md text-on-surface">Bakauheni</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant">Dermaga Eksekutif Anjungan</span>
                  </div>
                </div>

                <div class="pt-2 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm">
                  <span class="flex items-center gap-1">
                    <span class="material-symbols-outlined text-[16px]">calendar_today</span>
                    Kamis, 24 Oktober 2024
                  </span>
                  <span class="flex items-center gap-1">
                    <span class="material-symbols-outlined text-[16px]">verified</span>
                    Tiket Barcode Masuk Port
                  </span>
                </div>
              </div>

              <!-- Passenger & Vehicle Manifest Info -->
              <div class="flex flex-col gap-3 pt-1">
                <div class="flex items-start justify-between">
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-[20px] text-on-surface-variant">directions_car</span>
                    <div class="flex flex-col">
                      <span class="font-label-md text-label-md text-primary">Kendaraan Golongan IVA</span>
                      <span class="font-body-sm text-body-sm text-on-surface-variant">Mobil Penumpang â‰¤ 5m</span>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 rounded bg-surface-container font-mono font-bold text-label-md text-primary">B 1842 KPL</span>
                </div>

                <div class="flex items-start justify-between">
                  <div class="flex items-center gap-2">
                    <span class="material-symbols-outlined text-[20px] text-on-surface-variant">group</span>
                    <div class="flex flex-col">
                      <span class="font-label-md text-label-md text-primary">Penumpang Terdaftar (2 Jiwa)</span>
                      <span class="font-body-sm text-body-sm text-on-surface-variant">1. Budi Santoso (Dewasa)</span>
                      <span class="font-body-sm text-body-sm text-on-surface-variant">2. Ratna Dewi (Dewasa)</span>
                    </div>
                  </div>
                  <span class="font-label-sm text-label-sm text-secondary bg-surface-container-high px-2 py-0.5 rounded">Termasuk Gol. IV</span>
                </div>
              </div>

              <!-- Detailed Tariff Breakdown -->
              <div class="bg-surface-container-low/60 rounded-xl p-4 flex flex-col gap-2 mt-2">
                <span class="font-label-md text-label-md text-primary font-bold">Rincian Tarif Penyeberangan:</span>

                <div class="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Tarif Dasar Kapal Eksekutif (Gol IVA)</span>
                  <span class="text-primary font-medium">Rp 448.000</span>
                </div>
                <div class="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Iuran Wajib Asuransi Jasa Raharja</span>
                  <span class="text-primary font-medium">Rp 7.000</span>
                </div>
                <div class="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>Retribusi Jasa Dermaga &amp; Sandar Kapal</span>
                  <span class="text-primary font-medium">Rp 24.000</span>
                </div>
                <div class="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                  <span>PPN Maritim 1.1% &amp; Sistem IT Port</span>
                  <span class="text-primary font-medium">Rp 4.500</span>
                </div>

                <div class="pt-3 mt-1 flex items-center justify-between">
                  <div class="flex flex-col">
                    <span class="font-label-sm text-label-sm text-on-surface-variant uppercase">Total Tagihan Final</span>
                    <span class="font-headline-lg text-headline-lg text-primary font-bold">Rp 483.500</span>
                  </div>
                  <span class="font-label-sm text-label-sm px-2.5 py-1 rounded bg-surface-container text-on-tertiary-container font-semibold">Bebas Biaya Admin QR</span>
                </div>
              </div>

              <!-- Primary Payment CTA Button -->
              <button 
                @click="handlePayment" 
                :disabled="loading"
                class="w-full py-4 rounded-xl bg-primary text-on-primary font-headline-sm text-headline-sm hover:bg-inverse-surface shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50" 
                type="button">
                <span v-if="!loading" class="material-symbols-outlined text-[22px]">payment</span>
                <span v-if="loading" class="material-symbols-outlined text-[22px] animate-spin">progress_activity</span>
                <span>{{ loading ? 'Memproses...' : 'Bayar Sekarang' }}</span>
              </button>

              <p v-if="error" class="font-label-sm text-label-sm text-error text-center">{{ error }}</p>
              <p class="font-label-sm text-label-sm text-on-surface-variant text-center">
                Klik tombol di atas untuk membuka halaman pembayaran Midtrans dan pilih metode pembayaran Anda.
              </p>

              <!-- Visual Vessel Cardlet Snapshot -->
              <div class="relative w-full h-28 rounded-xl overflow-hidden shadow-sm">
                <div
                  class="bg-cover bg-center w-full h-full"
                  data-alt="A modern large roll-on roll-off passenger ferry KMP Portlink III navigating calm deep blue ocean waters during morning sunlight, clean nautical design, Indonesian maritime landscape in background"
                  style="background-image: url('https://lh3.googleusercontent.com/aida-public/AB6AXuBFK-IDJzpS95lBUShugSzhqx0gBOOToHNJ4OFgOofCJiyLIOzCmy2I_lYqEV5pSyYl4QeDline50gMOt8nCRHoG4DgxoB5L3g1Hq8Z0CAd6qkMcWR1xtPRWxzjmFTsWCAy85EFkHm1p_dvYUPyFvCyDINQNcNFXtr9cSWQyGdPp8rI4jcFYaHUmVhhwQqiWKerVtMzcFX79MvhSSjjsUh-B11AUObE570mP8q7chsA19S8lXb86XmY')"
                ></div>
                <div class="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent flex items-end p-3">
                  <span class="font-label-sm text-label-sm text-on-primary flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[16px] text-tertiary-fixed">directions_boat</span>
                    Armada Siap Sandar di Merak Dermaga 6 Eksekutif
                  </span>
                </div>
              </div>
            </div>

            <!-- Live Help Callout -->
            <div class="bg-surface-container-low p-4 rounded-xl flex items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-full bg-surface-container-high text-primary flex items-center justify-center">
                  <span class="material-symbols-outlined text-[20px]">help_outline</span>
                </div>
                <div class="flex flex-col">
                  <span class="font-label-md text-label-md text-primary">Kendala saat bayar?</span>
                  <span class="font-body-sm text-body-sm text-on-surface-variant">Hubungi Petugas Gate ASDP via WhatsApp</span>
                </div>
              </div>
              <button class="px-3 py-1.5 rounded-lg bg-surface-container-lowest font-label-md text-label-md text-secondary hover:text-primary transition-colors shadow-sm" onclick="alert('Membuka Bantuan CS 24 Jam via WhatsApp...');" type="button">
                Bantuan
              </button>
            </div>
          </aside>
        </div>

        <!-- Interactive Modal / Confirmation Popup Simulated Notification -->
        <div class="hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-container/60 backdrop-blur-sm" id="payment-success-modal">
          <div class="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col items-center text-center gap-4 animate-[fadeIn_0.3s_ease-out]">
            <div class="w-16 h-16 rounded-full bg-surface-container-high text-secondary flex items-center justify-center">
              <span class="material-symbols-outlined text-[36px] text-on-tertiary-container">check_circle</span>
            </div>

            <div class="flex flex-col gap-1">
              <span class="font-label-sm text-label-sm text-secondary uppercase tracking-widest">Pembayaran Diterima</span>
              <h3 class="font-headline-md text-headline-md text-primary">Tiket Elektronik Terbit!</h3>
              <p class="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Pelunasan Rp 483.500 telah berhasil diverifikasi oleh sistem loket ASDP Merak. Barcode boarding pass telah dikirimkan ke email dan nomor WhatsApp pemesan.
              </p>
            </div>

            <div class="bg-surface-container-low p-3.5 rounded-xl w-full flex items-center justify-between font-mono text-label-md">
              <span class="text-on-surface-variant">Kode Manifest:</span>
              <span class="text-primary font-bold">KPK-20241024-88492</span>
            </div>

            <div class="flex flex-col gap-2 w-full pt-2">
              <button class="w-full py-3 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg hover:bg-inverse-surface transition-colors" onclick="closeSuccessModal()" type="button">
                Lihat E-Tiket &amp; Barcode Boarding
              </button>
              <button class="w-full py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high transition-colors" onclick="closeSuccessModal()" type="button">
                Kembali ke Beranda
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Interactive Client-side Script for Tabs, Bank Toggle, Timer & Simulated Payment Check -->
    </main>

    <aside class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <div class="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-container-lowest shadow-[0_8px_24px_rgba(15,41,66,0.12)]">
        <span class="w-2 h-2 rounded-full bg-on-tertiary-container animate-ping"></span>
        <span class="font-label-md text-label-md text-on-surface">Online - Siap bantu cek jadwal</span>
      </div>

      <button class="flex items-center gap-2.5 px-4 py-3 rounded-full bg-primary-container text-on-primary shadow-[0_12px_28px_-4px_rgba(15,41,66,0.24)] hover:bg-primary transition-all" type="button">
        <span class="material-symbols-outlined text-[20px]">support_agent</span>
        <span class="font-label-lg text-label-lg">KapalKu Bot / Tanya CS</span>
      </button>
    </aside>

    <footer class="w-full bg-primary text-surface-container-low pt-16 pb-12 shadow-[0_-1px_12px_rgba(15,41,66,0.08)]">
      <div class="max-w-7xl mx-auto px-6 lg:px-margin flex flex-col gap-12">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
          <div class="flex flex-col gap-3">
            <div class="flex items-center gap-space-sm">
              <div class="w-8 h-8 rounded-lg bg-surface-container-lowest flex items-center justify-center">
                <span class="material-symbols-outlined text-primary text-[20px]">directions_boat</span>
              </div>
              <span class="font-headline-sm text-headline-sm text-on-primary">KapalKu</span>
            </div>

            <p class="font-body-sm text-body-sm text-on-primary-container">
              Jaringan reservasi tiket kapal penumpang, fast boat antar-pulau, dan manifest muatan logistik kendaraan maritim terpadu se-Indonesia.
            </p>

            <div class="flex items-center gap-2 text-on-tertiary-fixed">
              <span class="material-symbols-outlined text-[18px] text-tertiary-fixed">verified_user</span>
              <span class="font-label-sm text-label-sm text-surface-variant">Sertifikasi Keselamatan Ditjen Hubla</span>
            </div>
          </div>

          <div class="flex flex-col gap-3">
            <span class="font-headline-sm text-headline-sm text-on-primary">Lintasan &amp; Dermaga Mitra</span>
            <ul class="flex flex-col gap-2 font-body-sm text-body-sm text-on-primary-container">
              <li>Merak (Banten) - Bakauheni (Lampung)</li>
              <li>Ketapang (Banyuwangi) - Gilimanuk (Bali)</li>
              <li>Tanjung Priok - Batam &amp; Tanjung Balai</li>
              <li>Padangbai (Bali) - Lembar (Lombok)</li>
              <li>Sanur - Nusa Penida Express Fastboat</li>
            </ul>
          </div>

          <div class="flex flex-col gap-3">
            <span class="font-headline-sm text-headline-sm text-on-primary">Layanan &amp; Dukungan</span>
            <ul class="flex flex-col gap-2 font-body-sm text-body-sm text-on-primary-container">
              <li class="flex items-center gap-2">
                <span class="material-symbols-outlined text-[16px] text-secondary-fixed">call</span>
                Call Center 24/7: 1500-728
              </li>
              <li class="flex items-center gap-2">
                <span class="material-symbols-outlined text-[16px] text-secondary-fixed">mail</span>
                cs@kapalku.co.id
              </li>
              <li class="flex items-center gap-2">
                <span class="material-symbols-outlined text-[16px] text-secondary-fixed">schedule</span>
                Operasional Dermaga Non-Stop
              </li>
            </ul>
          </div>

          <div class="flex flex-col gap-3">
            <span class="font-headline-sm text-headline-sm text-on-primary">Kanal Pembayaran &amp; App</span>
            <p class="font-body-sm text-body-sm text-on-primary-container">
              Transaksi instan dan terverifikasi otomatis tiket elektronik.
            </p>

            <div class="flex flex-wrap gap-2">
              <span class="px-2 py-1 rounded bg-primary-container text-on-primary font-label-sm text-label-sm">QRIS</span>
              <span class="px-2 py-1 rounded bg-primary-container text-on-primary font-label-sm text-label-sm">Virtual Account</span>
              <span class="px-2 py-1 rounded bg-primary-container text-on-primary font-label-sm text-label-sm">Gerai Retail</span>
              <span class="px-2 py-1 rounded bg-primary-container text-on-primary font-label-sm text-label-sm">Kartu Debit/Kredit</span>
            </div>

            <div class="pt-2">
              <span class="font-label-sm text-label-sm text-surface-variant uppercase tracking-wider block mb-1">Unduh Aplikasi</span>
              <div class="flex gap-2">
                <div class="px-3 py-1.5 rounded bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">phone_android</span>
                  Google Play
                </div>
                <div class="px-3 py-1.5 rounded bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center gap-1">
                  <span class="material-symbols-outlined text-[16px]">phone_iphone</span>
                  App Store
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 font-body-sm text-body-sm text-on-primary-container">
          <p>Â© 2025 PT Pelayaran Digital KapalKu. Seluruh Hak Cipta Dilindungi Undang-Undang.</p>
          <div class="flex items-center gap-6">
            <a class="hover:text-on-primary transition-colors" data-path="syarat-dan-ketentuan" href="/beranda-pencarian-tiket-kapal#syarat">
              Syarat &amp; Ketentuan Penyeberangan
            </a>
            <a class="hover:text-on-primary transition-colors" data-path="kebijakan-privasi" href="/beranda-pencarian-tiket-kapal#privasi">
              Kebijakan Privasi
            </a>
            <a class="hover:text-on-primary transition-colors" data-path="asuransi-pelayaran" href="/beranda-pencarian-tiket-kapal#asuransi">
              Asuransi Jasa Raharja
            </a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>


<style>
@layer base {
  html,
  body {
    margin: 0;
    padding: 0;
  }

  body {
    overscroll-behavior: none;
  }

  main > *:first-child {
    margin-top: 0 !important;
  }

  main > *:last-child {
    margin-bottom: 0 !important;
  }
}

*::-webkit-scrollbar {
  display: none;
}
</style>

