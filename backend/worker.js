// Cloudflare Worker. Simpan secret ANTHROPIC_API_KEY di pengaturan Worker.
const ORIGIN = "https://reeokey.github.io";
const hits = new Map();
const SYSTEM = `Jawab dalam bahasa pengguna. Balas HANYA satu objek JSON tanpa markdown.
Bentuk: {"type":"text|calculation|table|chart|formula|explanation|error","title":"","result":"","explanation":""}.
Untuk table tambahkan "columns" dan "rows" (array dari array). Untuk chart tambahkan "labels" dan "values".`;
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
      const { command } = await request.json();
      if (typeof command !== "string" || !command.trim() || command.length > 4000) return reply({ error: "input" }, 400);
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1500, system: SYSTEM, messages: [{ role: "user", content: command }] }),
      });
      if (!res.ok) return reply({ error: "ai" }, 502);
      const data = await res.json();
      const text = data.content.map((c) => c.text || "").join("");
      return reply(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
    } catch {
      return reply({ error: "server" }, 500);
    }
  },
};
