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
      const contents = [...past, { role: "user", parts: [{ text: command }] }];
      const ask = (model, fast) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "x-goog-api-key": (env.GEMINI_API_KEY || "").trim(), "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] }, contents,
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 8192, ...(fast && { thinkingConfig: { thinkingLevel: "low" } }) },
        }),
      });
      const errors = [];
      for (const model of MODELS) {
        let res = await ask(model, true);
        if (res.status === 400) res = await ask(model, false);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { errors.push(`${model}: ${res.status} ${data.error?.message || ""}`); continue; }
        const text = (data.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
        try { return reply(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1))); }
        catch { errors.push(`${model}: jawaban tidak terbaca`); }
      }
      // Dikirim sebagai jawaban biasa agar alasannya tampil di web
      return reply({ type: "error", title: "AI gagal", result: errors.join(" | ").slice(0, 600) });
    } catch {
      return reply({ error: "server" }, 500);
    }
  },
};
