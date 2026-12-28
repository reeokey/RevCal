"use strict";
const SG_ENDPOINT = "https://proud-scene-75e8.revaldireyy1738.workers.dev";
async function sgAskAI(command, history = []) {
  const res = await fetch(SG_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ command, history }), signal: AbortSignal.timeout(60000) });
  if (res.status === 429) throw Error("Kuota AI gratis sedang penuh. Coba lagi nanti.");
  if (!res.ok) throw Error(`Layanan AI gagal (${res.status}). Coba lagi nanti.`);
  const out = await res.json();
  if (!["text", "calculation", "table", "chart", "formula", "explanation", "error"].includes(out?.type)) throw Error("Jawaban AI tidak dikenali.");
  return out;
}
