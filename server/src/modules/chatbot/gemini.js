// Memanggil Gemini lewat fetch bawaan Node, jadi tidak perlu library tambahan.
// Kunci API: https://aistudio.google.com/apikey -> GEMINI_API_KEY di server/.env
// Kalau model pertama sibuk atau kuotanya habis, model berikutnya yang dicoba
const MODEL = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
];
const BATAS_TUNGGU = 12 * 1000; // untuk semua percobaan, bukan per model
const BISA_DICOBA_LAGI = [429, 500, 503];

exports.aktif = () => Boolean(process.env.GEMINI_API_KEY);

// Bentuk jawaban yang wajib diikuti AI
const BENTUK = {
  type: "object",
  properties: {
    jawaban: { type: "string", description: "Jawaban untuk pengguna" },
    jadwalId: {
      type: "array",
      items: { type: "integer" },
      description: "Nomor jadwal yang perlu ditampilkan, maksimal 3",
    },
    halaman: { type: "string", enum: ["TIDAK_ADA", "RIWAYAT", "JADWAL"] },
  },
  required: ["jawaban", "jadwalId", "halaman"],
};

exports.tanyaGemini = async (petunjuk, pesan, riwayat) => {
  const percakapan = [...riwayat, { dari: "USER", teks: pesan }];
  // Percakapan yang dikirim harus dimulai dari pengguna, bukan dari bot
  while (percakapan[0].dari === "BOT") percakapan.shift();

  const signal = AbortSignal.timeout(BATAS_TUNGGU);
  const panggil = (model) =>
    fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: petunjuk }] },
          contents: percakapan.map((p) => ({
            role: p.dari === "USER" ? "user" : "model",
            parts: [{ text: p.teks }],
          })),
          generationConfig: {
            responseFormat: {
              text: { mimeType: "APPLICATION_JSON", schema: BENTUK },
            },
          },
        }),
      },
    );

  let res;
  for (const model of MODEL) {
    res = await panggil(model);
    if (!BISA_DICOBA_LAGI.includes(res.status)) break;
    console.error(
      `Chatbot: ${model} sedang tidak bisa dipakai (${res.status})`,
    );
  }
  const isi = await res.json().catch(() => null);
  if (!res.ok)
    throw new Error(`Gemini ${res.status}: ${isi?.error?.message || "gagal"}`);

  const teks = isi?.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text || "")
    .join("");
  const hasil = JSON.parse(teks || "null");
  if (typeof hasil?.jawaban !== "string" || !hasil.jawaban.trim())
    throw new Error("Gemini tidak memberi jawaban");
  return hasil;
};
