<script setup>
// Ilustrasi kapal untuk kartu armada. Latar, arah hadap (kanan), dan garis airnya sama
// untuk semua kapal supaya seragam. Yang berbeda hanya bentuk, warna, dan nama di lambung
defineProps({
  nama: { type: String, required: true },
  bentuk: { type: String, default: 'CEPAT' }, // CEPAT | TINGKAT | RINGKAS | KAYU
  warna: { type: String, default: '#006398' },
})
</script>

<template>
  <svg
    viewBox="0 0 800 400"
    preserveAspectRatio="xMidYMid slice"
    role="img"
    :aria-label="`Ilustrasi kapal ${nama}`"
  >
    <!-- Langit, matahari, awan, dan pulau -->
    <rect width="800" height="400" fill="#bfe0fb" />
    <rect y="150" width="800" height="130" fill="#d9edfd" />
    <circle cx="610" cy="128" r="34" fill="#fff" opacity="0.85" />
    <g fill="#fff" opacity="0.7">
      <rect x="70" y="128" width="120" height="12" rx="6" />
      <rect x="104" y="114" width="70" height="12" rx="6" />
      <rect x="650" y="160" width="110" height="10" rx="5" />
    </g>
    <path d="M0 268Q90 206 190 240T390 246T590 230T800 250V290H0Z" fill="#8fbfdf" />
    <path d="M0 278Q120 244 250 264T520 266T800 262V300H0Z" fill="#6aa5cc" />
    <rect y="274" width="800" height="126" fill="#0a7ab5" />

    <!-- Kapal diperkecil supaya tidak tertutup label di kartu -->
    <g transform="translate(80 57) scale(0.8)">
      <g class="badan">
        <!-- Kapal kayu dua lantai -->
        <g v-if="bentuk === 'KAYU'">
          <path d="M262 112h26v-28h-26z" fill="#314863" />
          <path d="M262 92h26v8h-26z" :fill="warna" />
          <path d="M168 118h352l14 10H160z" :fill="warna" />
          <rect x="176" y="128" width="340" height="38" fill="#fff" />
          <path d="M152 166h400l12 10H146z" :fill="warna" />
          <rect x="160" y="176" width="392" height="42" fill="#fff" />
          <path d="M478 118v-28q0-6 6-6h50q6 0 8 6l10 28z" fill="#fff" />
          <path d="M502 94h30l7 18h-37z" fill="#0f2942" />
          <path d="M472 78h72l6 8h-78z" :fill="warna" />
          <g fill="#0f2942">
            <rect
              v-for="n in 9"
              :key="`a${n}`"
              :x="154 + n * 36"
              y="137"
              width="22"
              height="19"
              rx="3"
            />
            <rect
              v-for="n in 10"
              :key="`b${n}`"
              :x="142 + n * 37"
              y="186"
              width="23"
              height="21"
              rx="3"
            />
          </g>
          <path
            d="M134 214h440q50-3 86-26q-10 62-52 92q-8 6-20 6H176q-20 0-26-18z"
            fill="#8a5a35"
          />
          <path d="M134 214h440q50-3 86-26l-3 14q-34 22-83 25H138z" fill="#fff" />
          <path d="M145 252h488m-478 15h462" stroke="#6f4526" stroke-width="2.5" fill="none" />
        </g>

        <!-- Kapal cepat -->
        <g v-else>
          <g v-if="bentuk === 'TINGKAT'">
            <path d="M236 152l6-32q1-6 8-6h176q8 0 13 5l34 33z" fill="#fff" />
            <path d="M256 124h166q5 0 8 3l18 18H251z" fill="#0f2942" />
            <path d="M238 108h190l10 8H234z" :fill="warna" />
          </g>
          <g v-else-if="bentuk === 'CEPAT'">
            <path d="M396 152l8-26q2-6 8-6h52q7 0 11 5l24 27z" fill="#fff" />
            <path d="M414 128h48q4 0 6 3l13 15h-73z" fill="#0f2942" />
            <path d="M398 114h68l8 8h-79z" :fill="warna" />
          </g>
          <g v-else>
            <path d="M214 152l20-30h14l-8 30zM300 152l12-30h14l-2 30z" fill="#fff" />
            <path d="M222 116h118q8 0 8 7H216q0-7 6-7z" :fill="warna" />
          </g>

          <!-- Kabin penumpang -->
          <path d="M176 214l8-54q1-10 12-10h300q16 0 28 11l58 53z" fill="#fff" />
          <path d="M190 150h306q12 0 22 7l5 4H186q1-7 4-11z" :fill="warna" />
          <g fill="#0f2942">
            <path
              v-for="n in 7"
              :key="n"
              :d="`M${158 + n * 42} 172h30q3 0 3 3v20q0 3-3 3h-30q-3 0-3-3v-20q0-3 3-3z`"
            />
            <path d="M496 172h34l28 26h-62q-3 0-3-3v-20q0-3 3-3z" />
          </g>

          <!-- Lambung dan mesin -->
          <path d="M126 222h22v44h-14q-8 0-8-8z" fill="#314863" />
          <path
            d="M144 212h430q52-2 92-20q-14 56-54 84q-14 10-32 10H176q-20 0-24-18z"
            fill="#fff"
          />
          <path d="M151 250h492q-14 16-31 27q-14 9-32 9H176q-20 0-24-18z" :fill="warna" />
          <path d="M590 206q38-4 70-16" stroke="#8aa3bd" stroke-width="3" fill="none" />
        </g>

        <text
          x="196"
          :y="bentuk === 'KAYU' ? 250 : 240"
          font-family="Plus Jakarta Sans, sans-serif"
          font-size="24"
          font-weight="800"
          letter-spacing="1.5"
          :fill="bentuk === 'KAYU' ? '#fff' : '#0f2942'"
        >
          {{ nama.toUpperCase() }}
        </text>

        <!-- Bendera di buritan -->
        <path d="M150 214v-62" stroke="#314863" stroke-width="3" />
        <path d="M149 152h-32v10h32z" fill="#d7263d" />
        <path d="M149 162h-32v10h32z" fill="#fff" />
      </g>
    </g>

    <!-- Ombak menutupi bagian bawah lambung -->
    <path
      d="M0 280q25-9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V400H0Z"
      fill="#006398"
    />
    <path
      d="M96 284q30-16 64-6q-20 12-64 6zM606 280q34-20 66-10q-14 14-66 10z"
      transform="translate(80 57) scale(0.8)"
      fill="#fff"
      opacity="0.9"
    />
    <path
      d="M0 316q25-8 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V400H0Z"
      fill="#00507c"
    />
  </svg>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .badan {
    animation: ayun 4s ease-in-out infinite;
    transform-origin: 400px 280px;
  }
}
@keyframes ayun {
  50% {
    transform: translateY(3px) rotate(-0.5deg);
  }
}
</style>
