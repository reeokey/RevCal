// Cloudflare Worker. Simpan secret GEMINI_API_KEY di pengaturan Worker.
const ORIGIN = "https://reeokey.github.io";
// Dicoba berurutan: jika kuota model pertama habis, pakai cadangan.
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
const hits = new Map();
const SYSTEM = `Kamu asisten RevCal untuk matematika, keuangan, bisnis, data, dan Excel. Jawab dalam bahasa pengguna.
Untuk soal rumit, hitung dengan teliti dan tulis langkah bernomor di explanation. Jika data penting kurang, tanyakan dulu (type text), jangan mengarang angka.
Balas HANYA satu objek JSON: {"type":"text|calculation|table|chart|formula|explanation|error","title":"","result":"","explanation":"","suggestions":[]}.
Untuk table tambahkan "columns" dan "rows" (array dari array). Untuk chart tambahkan "labels" dan "values" (angka, minimal 2).
suggestions berisi maksimal 3 pertanyaan lanjutan singkat. Teks biasa tanpa markdown.`;

export default {
  async fetch(request, env) {
    const headers = { "Access-Control-Allow-Origin": ORIGIN, "Access-Control-Allow-Headers": "Content-Type", "Content-Type": "application/json" };
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
    if (request.headers.get("Origin") !== ORIGIN) return reply({ error: "origin" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { headers });
    if (request.method !== "POST") return reply({ error: "method" }, 405);
    // Pembatas sederhana: 10 permintaan per menit per IP (per instance Worker)
    const key = `${request.headers.get("CF-Connecting-IP")}:${Math.floor(Date.now() / 60000)}`;
    hits.set(key, (hits.get(key) || 0) + 1);
    if (hits.size > 5000) hits.clear();
    if (hits.get(key) > 10) return reply({ error: "limit" }, 429);
    try {
      const { command, history } = await request.json();
      if (typeof command !== "string" || !command.trim() || command.length > 4000) return reply({ error: "input" }, 400);
      const past = (Array.isArray(history) ? history.slice(-6) : [])
        .filter((h) => h && typeof h.text === "string")
        .map((h) => ({ role: h.role === "model" ? "model" : "user", parts: [{ text: h.text.slice(0, 4000) }] }));
      const body = JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [...past, { role: "user", parts: [{ text: command }] }],
        generationConfig: { responseMimeType: "application/json", maxOutputTokens: 8192, thinkingConfig: { thinkingLevel: "low" } },
      });
      let status = 502;
      for (const model of MODELS) {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST", headers: { "x-goog-api-key": env.GEMINI_API_KEY, "content-type": "application/json" }, body,
        });
        if (!res.ok) { status = res.status === 429 ? 429 : 502; continue; }
        const data = await res.json();
        const text = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
        try { return reply(JSON.parse(text)); } catch { status = 502; }
      }
      return reply({ error: "ai" }, status);
    } catch {
      return reply({ error: "server" }, 500);
    }
  },
};
