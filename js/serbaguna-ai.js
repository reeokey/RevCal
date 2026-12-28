"use strict";
// Isi dengan alamat backend (lihat backend/worker.js). Jangan pernah menaruh API key di sini.
const SG_ENDPOINT = ""https://proud-scene-75e8.revaldireyy1738.workers.dev"";
async function sgAskAI(command) {
  if (!SG_ENDPOINT) throw Error("Perintah ini butuh AI, dan layanan AI belum dikonfigurasi. Coba salah satu contoh.");
  const res = await fetch(SG_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command }), signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw Error(`Layanan AI gagal (${res.status}). Coba lagi nanti.`);
  const out = await res.json();
  if (!["text", "calculation", "table", "chart", "formula", "explanation", "error"].includes(out?.type)) throw Error("Jawaban AI tidak dikenali.");
  return out;
}
