// Cloudflare Worker. Simpan secret ANTHROPIC_API_KEY di pengaturan Worker.
const ORIGIN = "https://reeokey.github.io";
// Dicoba berurutan: jika model pertama gagal, pakai cadangan.
const MODELS = ["claude-haiku-5-5", "claude-sonnet-5-6"];
const hits = new Map();
const SYSTEM = `Kamu asisten RevCal untuk matematika, keuangan, bisnis, data, dan Excel. Jawab dalam bahasa pengguna.
Untuk soal rumit, hitung dengan teliti dan tulis langkah bernomor di explanation. Jika data penting kurang, tanyakan dulu (type text), jangan mengarang angka.
Balas HANYA satu objek JSON: {"type":"text|calculation|table|chart|formula|explanation|error","title":"","result":"","explanation":"","suggestions":[]}.
Untuk table tambahkan "columns" dan "rows" (array dari array). Untuk chart tambahkan "labels" dan "values" (angka, minimal 2).
suggestions berisi maksimal 3 pertanyaan lanjutan singkat. Teks biasa tanpa markdown.`;

export default {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": ORIGIN,
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
    };
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return reply({ error: "method" }, 405);
    if (request.headers.get("Origin") !== ORIGIN) return reply({ error: "origin" }, 403);

    // Batas 10 permintaan per menit per IP (perkiraan, hanya per instance Worker)
    const key = `${request.headers.get("CF-Connecting-IP")}:${Math.floor(Date.now() / 60000)}`;
    if (hits.size > 5000) hits.clear();
    hits.set(key, (hits.get(key) || 0) + 1);
    if (hits.get(key) > 10) return reply({ error: "limit" }, 429);

    try {
      const { command, history } = await request.json();
      if (typeof command !== "string" || !command.trim() || command.length > 4000) {
        return reply({ error: "input" }, 400);
      }
      const past = (Array.isArray(history) ? history.slice(-6) : [])
        .filter((h) => h && typeof h.text === "string" && h.text.trim())
        .map((h) => ({ role: h.role === "model" ? "assistant" : "user", content: h.text.slice(0, 4000) }));
      while (past.length && past[0].role !== "user") past.shift();
      const messages = [...past, { role: "user", content: command }];

      const errors = [];
      for (const model of MODELS) {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "x-api-key": (env.ANTHROPIC_API_KEY || "").trim(),
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
          },
          body: JSON.stringify({ model, max_tokens: 8192, system: SYSTEM, messages }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          errors.push(`${model}: ${res.status} ${data.error?.message || ""}`);
          continue;
        }
        const text = (data.content || [])
          .filter((c) => c.type === "text")
          .map((c) => c.text)
          .join("");
        try {
          return reply(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
        } catch {
          errors.push(`${model}: jawaban tidak terbaca`);
        }
      }
      // Dikirim sebagai jawaban biasa agar alasannya tampil di web
      return reply({ type: "error", title: "AI gagal", result: errors.join(" | ").slice(0, 600) });
    } catch {
      return reply({ error: "server" }, 500);
    }
  },
};
