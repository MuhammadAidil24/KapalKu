<script setup>
// Contoh tampilan chatbot, dipindahkan dari halaman Cari Tiket.
// Jawabannya masih teks contoh, belum tersambung ke AI atau data asli.
import { onMounted, onBeforeUnmount } from 'vue'
import { botTerbuka } from '@/components/statusChatbot'

let legacyScripts = []

onMounted(() => {
  const scripts = [
    '',
    '    function minimizeChatbot() {',
    "      const panel = document.getElementById('kapalku-bot-panel');",
    '      if (panel) {',
    "        panel.classList.toggle('translate-y-80');",
    '      }',
    '    }',
    '',
    '    function closeChatbot() {',
    "      const panel = document.getElementById('kapalku-bot-panel');",
    '      if (panel) {',
    "        panel.style.display = 'none';",
    '      }',
    '    }',
    '',
    '    function sendQuickReply(btn) {',
    '      const queryText = btn.innerText.trim();',
    "      const chatBody = document.querySelector('#kapalku-bot-panel .bg-surface');",
    '      if (!chatBody) return;',
    '',
    '      // User Bubble',
    "      const userBubble = document.createElement('div');",
    "      userBubble.className = 'flex justify-end gap-2.5';",
    '      userBubble.innerHTML = `',
    '        <div class="rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-on-primary font-body-md text-body-md max-w-[80%]">',
    '          ${queryText}',
    '        </div>',
    '      `;',
    '      chatBody.appendChild(userBubble);',
    '',
    '      // AI Response with slight delay',
    '      setTimeout(() => {',
    "        const botReply = document.createElement('div');",
    "        botReply.className = 'flex items-start gap-2.5';",
    "        let responseMsg = 'Sedang mengecek data maritim BMKG terkini untuk lintasan Anda...';",
    "        if (queryText.includes('Cek Ombak')) {",
    "          responseMsg = 'Status BMKG Maritim: Selat Sunda (Merak-Bakauheni) tinggi gelombang 0.5 - 1.25m (Kategori Rendah & Aman). Seluruh dermaga beroperasi normal.';",
    "        } else if (queryText.includes('Mobil')) {",
    "          responseMsg = 'Persyaratan bawa kendaraan: Siapkan STNK asli aktif, e-KTP pengemudi, dan pastikan dimensi kendaraan sesuai golongan saat booking tiket.';",
    "        } else if (queryText.includes('Reschedule')) {",
    '          responseMsg = \'Reschedule dapat dilakukan maksimal 2 jam sebelum jam keberangkatan kapal yang dipilih via menu "Riwayat Pesanan".\';',
    '        }',
    '',
    '        botReply.innerHTML = `',
    '          <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">',
    '            <span class="material-symbols-outlined text-[16px]">directions_boat</span>',
    '          </div>',
    '          <div class="flex flex-col gap-1 max-w-[85%]">',
    '            <span class="font-label-sm text-label-sm text-on-surface-variant">KapalKu Bot</span>',
    '            <div class="rounded-2xl rounded-tl-sm bg-surface-container-lowest p-3.5 shadow-sm text-on-surface font-body-md text-body-md leading-relaxed">',
    '              ${responseMsg}',
    '            </div>',
    '          </div>',
    '        `;',
    '        chatBody.appendChild(botReply);',
    '        chatBody.scrollTop = chatBody.scrollHeight;',
    '      }, 500);',
    '',
    '      chatBody.scrollTop = chatBody.scrollHeight;',
    '    }',
    '',
    '    function sendCustomMessage() {',
    "      const input = document.getElementById('chat-input-field');",
    '      if (!input || !input.value.trim()) return;',
    '',
    '      const messageText = input.value.trim();',
    "      input.value = '';",
    '',
    "      const chatBody = document.querySelector('#kapalku-bot-panel .bg-surface');",
    '      if (!chatBody) return;',
    '',
    "      const userBubble = document.createElement('div');",
    "      userBubble.className = 'flex justify-end gap-2.5';",
    '      userBubble.innerHTML = `',
    '        <div class="rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-on-primary font-body-md text-body-md max-w-[80%]">',
    '          ${messageText}',
    '        </div>',
    '      `;',
    '      chatBody.appendChild(userBubble);',
    '',
    '      setTimeout(() => {',
    "        const botReply = document.createElement('div');",
    "        botReply.className = 'flex items-start gap-2.5';",
    '        botReply.innerHTML = `',
    '          <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">',
    '            <span class="material-symbols-outlined text-[16px]">directions_boat</span>',
    '          </div>',
    '          <div class="flex flex-col gap-1 max-w-[85%]">',
    '            <span class="font-label-sm text-label-sm text-on-surface-variant">KapalKu Bot</span>',
    '            <div class="rounded-2xl rounded-tl-sm bg-surface-container-lowest p-3.5 shadow-sm text-on-surface font-body-md text-body-md leading-relaxed">',
    '              Terima kasih! Tim operasional pelabuhan kami siap membantu Anda terkait "${messageText}". Anda juga dapat menghubungi Call Center 24 Jam di 1500-728.',
    '            </div>',
    '          </div>',
    '        `;',
    '        chatBody.appendChild(botReply);',
    '        chatBody.scrollTop = chatBody.scrollHeight;',
    '      }, 600);',
    '',
    '      chatBody.scrollTop = chatBody.scrollHeight;',
    '    }',
    '',
    '    // Enter key support for chatbot input',
    "    document.getElementById('chat-input-field')?.addEventListener('keypress', function(e) {",
    "      if (e.key === 'Enter') {",
    '        sendCustomMessage();',
    '      }',
    '    });',
    '  ',
  ].join('\n')

  if (scripts.trim()) {
    const script = document.createElement('script')
    script.textContent = scripts
    document.body.appendChild(script)
    legacyScripts.push(script)
  }
})

onBeforeUnmount(() => {
  botTerbuka.value = false
  legacyScripts.forEach((script) => script.remove())
  legacyScripts = []
})
</script>

<template>
  <div>
    <div
      class="fixed bottom-24 right-6 z-50 w-84 sm:w-96 rounded-2xl bg-surface-container-lowest shadow-[0_16px_40px_rgba(15,41,66,0.18)] border border-surface-container overflow-hidden transition-all duration-300"
      id="kapalku-bot-panel"
      v-show="botTerbuka"
    >
      <!-- Chatbot Header -->

      <div class="flex items-center justify-between bg-primary p-4 text-on-primary">
        <div class="flex items-center gap-3">
          <div
            class="relative flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-on-secondary"
          >
            <span class="material-symbols-outlined text-[22px]"> smart_toy </span>
            <span
              class="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#166534] border-2 border-primary"
            >
            </span>
          </div>
          <div class="flex flex-col">
            <div class="flex items-center gap-1.5">
              <span class="font-headline-sm text-headline-sm text-on-primary leading-none">
                KapalKu AI
              </span>
              <span
                class="rounded bg-surface-container-lowest/20 px-1.5 py-0.5 font-label-sm text-label-sm text-tertiary-fixed"
              >
                Online
              </span>
            </div>
            <span class="font-label-sm text-label-sm text-surface-variant">
              Asisten Navigasi &amp; Penyeberangan
            </span>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button
            aria-label="Kecilkan chat"
            class="p-1 rounded text-surface-variant hover:text-on-primary transition-colors"
            onclick="minimizeChatbot()"
            type="button"
          >
            <span class="material-symbols-outlined text-[20px]"> minimize </span>
          </button>
          <button
            aria-label="Tutup chat"
            class="p-1 rounded text-surface-variant hover:text-on-primary transition-colors"
            @click="botTerbuka = false"
            type="button"
          >
            <span class="material-symbols-outlined text-[20px]"> close </span>
          </button>
        </div>
      </div>

      <!-- Chat Messages Body -->

      <div class="p-4 bg-surface flex flex-col gap-3 max-h-80 overflow-y-auto">
        <!-- Timestamp Marker -->

        <div class="text-center">
          <span class="font-label-sm text-label-sm text-outline-variant">
            Hari ini • 10:24 WIB
          </span>
        </div>

        <!-- AI Incoming Message -->

        <div class="flex items-start gap-2.5">
          <div
            class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container"
          >
            <span class="material-symbols-outlined text-[16px]"> directions_boat </span>
          </div>
          <div class="flex flex-col gap-1 max-w-[85%]">
            <span class="font-label-sm text-label-sm text-on-surface-variant"> KapalKu Bot </span>
            <div
              class="rounded-2xl rounded-tl-sm bg-surface-container-lowest p-3.5 shadow-sm text-on-surface font-body-md text-body-md leading-relaxed"
            >
              Halo! 👋 Mau cek jadwal kapal cuaca hari ini atau bantuan reservasi kendaraan
              melintasi Selat Sunda?
            </div>
          </div>
        </div>

        <!-- Quick Action Pill Buttons -->

        <div class="flex flex-col gap-1.5 pl-9 mt-1">
          <span class="font-label-sm text-label-sm text-on-surface-variant font-semibold">
            Pertanyaan Cepat:
          </span>
          <div class="flex flex-wrap gap-1.5">
            <button
              class="rounded-full bg-surface-container px-3 py-1.5 font-label-sm text-label-sm text-primary hover:bg-secondary hover:text-on-secondary transition-colors text-left flex items-center gap-1"
              onclick="sendQuickReply(this)"
              type="button"
            >
              <span class="material-symbols-outlined text-[14px]"> tsunami </span>
              Cek Ombak Merak
            </button>
            <button
              class="rounded-full bg-surface-container px-3 py-1.5 font-label-sm text-label-sm text-primary hover:bg-secondary hover:text-on-secondary transition-colors text-left flex items-center gap-1"
              onclick="sendQuickReply(this)"
              type="button"
            >
              <span class="material-symbols-outlined text-[14px]"> directions_car </span>
              Syarat Bawa Mobil
            </button>
            <button
              class="rounded-full bg-surface-container px-3 py-1.5 font-label-sm text-label-sm text-primary hover:bg-secondary hover:text-on-secondary transition-colors text-left flex items-center gap-1"
              onclick="sendQuickReply(this)"
              type="button"
            >
              <span class="material-symbols-outlined text-[14px]"> autorenew </span>
              Cara Reschedule
            </button>
          </div>
        </div>
      </div>

      <!-- Chat Input Field Footer -->

      <div
        class="p-3 bg-surface-container-lowest border-t border-surface-container flex items-center gap-2"
      >
        <input
          class="flex-1 rounded-xl bg-surface-container-low px-3.5 py-2 font-body-sm text-body-sm text-on-surface outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-secondary transition-all"
          id="chat-input-field"
          placeholder="Ketik pesan atau nomor manifest..."
          type="text"
        />
        <button
          aria-label="Kirim Pesan"
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316] text-white hover:bg-[#EA580C] transition-colors shadow-sm"
          onclick="sendCustomMessage()"
          type="button"
        >
          <span class="material-symbols-outlined text-[18px]"> send </span>
        </button>
      </div>
    </div>
    <aside class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <button
        class="flex items-center gap-2.5 px-4 py-3 rounded-full bg-primary-container text-on-primary shadow-[0_12px_28px_-4px_rgba(15,41,66,0.24)] hover:bg-primary transition-all"
        type="button"
        @click="botTerbuka = !botTerbuka"
      >
        <span class="material-symbols-outlined text-[20px]"> support_agent </span>
        <span class="font-label-lg text-label-lg max-sm:sr-only"> KapalKu Bot / Tanya CS </span>
      </button>
    </aside>
  </div>
</template>
