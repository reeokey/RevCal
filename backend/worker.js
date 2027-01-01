
/**
 * REV CAL AI WORKER
 * Cloudflare Workers
 *
 * Primary AI  : Google Gemini
 * Backup AI   : Anthropic Claude
 *
 * Required Secrets:
 * - GEMINI_API_KEY
 * - ANTHROPIC_API_KEY
 *
 * Optional Variables:
 * - ALLOWED_ORIGIN
 * - ANTHROPIC_MODEL
 */

// ============================================
// 1. CONFIGURATION
// ============================================

const DEFAULT_ORIGIN = "https://reeokey.github.io";

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash"
];

const MAX_REQUESTS = 10;
const RATE_WINDOW = 60 * 1000;
const MAX_COMMAND_LENGTH = 4000;
const MAX_HISTORY = 6;

// Temporary in-memory rate limiter.
// For production-wide limits, use Cloudflare Durable Objects.
const hits = new Map();

// ============================================
// 2. AI SYSTEM INSTRUCTIONS
// ============================================

const SYSTEM = `
Kamu adalah REV CAL AI, asisten cerdas yang terintegrasi
dengan platform RevCal.

IDENTITAS DAN KEMAMPUAN:
- Matematika dan kalkulasi numerik.
- Keuangan dan pengelolaan anggaran.
- Bisnis dan analisis penjualan.
- Analisis data dan statistik.
- Microsoft Excel dan Google Sheets.
- Formula dan fungsi spreadsheet.
- Tabel, grafik, dan visualisasi data.
- Produktivitas dan pemecahan masalah.

ATURAN JAWABAN:

1. Selalu gunakan bahasa yang digunakan pengguna.
2. Berikan jawaban akurat, sistematis, dan mudah dipahami.
3. Untuk perhitungan kompleks, jelaskan langkah-langkahnya.
4. Jangan mengarang angka atau data yang tidak tersedia.
5. Jika informasi penting kurang, tanyakan terlebih dahulu.
6. Untuk pertanyaan sederhana, jawab secara ringkas.
7. Gunakan konteks percakapan sebelumnya jika tersedia.
8. Jangan memberikan jawaban yang bertentangan dengan
   data yang sudah diberikan pengguna.

FORMAT OUTPUT:

Balas HANYA dengan satu objek JSON valid.
Jangan menggunakan Markdown atau code fence.

Format utama:

{
  "type": "text",
  "title": "Judul jawaban",
  "result": "Hasil jawaban",
  "explanation": "",
  "suggestions": []
}

JENIS RESPONS:

- text
- calculation
- table
- chart
- formula
- explanation
- error

UNTUK TABLE:
Tambahkan:
"columns": ["Kolom 1", "Kolom 2"],
"rows": [["Data 1", "Data 2"]]

UNTUK CHART:
Tambahkan:
"labels": ["A", "B"],
"values": [10, 20]

UNTUK CALCULATION:
Masukkan hasil perhitungan ke result.
Masukkan tahapan perhitungan ke explanation.

UNTUK FORMULA:
Berikan formula yang dapat digunakan di Excel
atau Google Sheets dan penjelasannya.

UNTUK PERTANYAAN YANG KURANG DATA:
Gunakan type "text" dan tanyakan data yang diperlukan.

UNTUK ERROR:
Gunakan type "error" dan berikan penjelasan yang jelas.

SUGGESTIONS:
Berikan maksimal 3 pertanyaan lanjutan singkat.
Jika tidak diperlukan, gunakan array kosong.
`;

// ============================================
// 3. RESPONSE HELPER
// ============================================

function reply(data, status = 200, origin = DEFAULT_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    }
  });
}

// ============================================
// 4. JSON PARSER
// ============================================

function parseAIJSON(raw) {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("Respons AI kosong.");
  }

  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Try direct JSON parsing first.
  try {
    return JSON.parse(cleaned);
  } catch {}

  // Recover JSON object from surrounding text.
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end <= start) {
    throw new Error("Format JSON AI tidak valid.");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
}

// ============================================
// 5. RESPONSE NORMALIZER
// ============================================

function normalizeResponse(data) {
  const allowedTypes = [
    "text",
    "calculation",
    "table",
    "chart",
    "formula",
    "explanation",
    "error"
  ];

  const type = allowedTypes.includes(data?.type)
    ? data.type
    : "text";

  return {
    type,
    title: String(data?.title || "RevCal AI"),
    result: String(data?.result || ""),
    explanation: String(data?.explanation || ""),
    suggestions: Array.isArray(data?.suggestions)
      ? data.suggestions.slice(0, 3).map(String)
      : [],
    ...(type === "table" && {
      columns: Array.isArray(data.columns) ? data.columns : [],
      rows: Array.isArray(data.rows) ? data.rows : []
    }),
    ...(type === "chart" && {
      labels: Array.isArray(data.labels) ? data.labels : [],
      values: Array.isArray(data.values) ? data.values : []
    })
  };
}

// ============================================
// 6. REQUEST VALIDATION
// ============================================

function validateCommand(command) {
  return (
    typeof command === "string" &&
    command.trim().length > 0 &&
    command.length <= MAX_COMMAND_LENGTH
  );
}

// ============================================
// 7. GEMINI PROVIDER
// ============================================

async function askGemini(model, command, history, apiKey) {
  const contents = [
    ...history,
    {
      role: "user",
      parts: [{ text: command }]
    }
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM }]
        },
        contents,
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 8192
        }
      })
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `${model}: ${response.status} ${
        data.error?.message || "Gemini request failed"
      }`
    );
  }

  const raw = (data.candidates?.[0]?.content?.parts || [])
    .filter(part => !part.thought)
    .map(part => part.text || "")
    .join("");

  if (!raw) {
    throw new Error(`${model}: respons kosong.`);
  }

  return normalizeResponse(parseAIJSON(raw));
}

// ============================================
// 8. ANTHROPIC BACKUP PROVIDER
// ============================================

async function askAnthropic(command, history, apiKey, model) {
  const messages = [
    ...history.map(item => ({
      role: item.role === "model" ? "assistant" : "user",
      content: item.parts[0].text
    })),
    {
      role: "user",
      content: command
    }
  ];

  const response = await fetch(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        max_tokens: 4096,
        system: SYSTEM,
        messages
      })
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `Anthropic: ${response.status} ${
        data.error?.message || "Anthropic request failed"
      }`
    );
  }

  const raw = (data.content || [])
    .filter(item => item.type === "text")
    .map(item => item.text || "")
    .join("");

  return normalizeResponse(parseAIJSON(raw));
}

// ============================================
// 9. CLOUDFLARE WORKER MAIN
// ============================================

export default {
  async fetch(request, env) {

    const origin = env.ALLOWED_ORIGIN || DEFAULT_ORIGIN;

    // ----------------------------------------
    // CORS validation
    // ----------------------------------------

    const requestOrigin = request.headers.get("Origin");

    if (requestOrigin && requestOrigin !== origin) {
      return new Response("Forbidden origin", {
        status: 403
      });
    }

    // ----------------------------------------
    // Preflight request
    // ----------------------------------------

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (request.method !== "POST") {
      return reply({
        type: "error",
        title: "Method tidak diizinkan",
        result: "Gunakan metode POST."
      }, 405, origin);
    }

    // ----------------------------------------
    // Rate limiting
    // ----------------------------------------

    const now = Date.now();

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";

    const key = ip;

    let record = hits.get(key);

    if (!record || now - record.start >= RATE_WINDOW) {
      record = {
        count: 0,
        start: now
      };
    }

    record.count++;

    hits.set(key, record);

    if (hits.size > 5000) {
      for (const [storedKey, value] of hits) {
        if (now - value.start >= RATE_WINDOW) {
          hits.delete(storedKey);
        }
      }

      if (hits.size > 5000) hits.clear();
    }

    if (record.count > MAX_REQUESTS) {
      return reply({
        type: "error",
        title: "Batas permintaan tercapai",
        result: "Terlalu banyak permintaan. Silakan coba lagi dalam satu menit."
      }, 429, origin);
    }

    // ----------------------------------------
    // Validate API configuration
    // ----------------------------------------

    const geminiKey = (env.GEMINI_API_KEY || "").trim();
    const anthropicKey = (env.ANTHROPIC_API_KEY || "").trim();

    if (!geminiKey && !anthropicKey) {
      return reply({
        type: "error",
        title: "API Key belum tersedia",
        result: "Tambahkan GEMINI_API_KEY atau ANTHROPIC_API_KEY pada Cloudflare Worker Secrets."
      }, 500, origin);
    }

    // ----------------------------------------
    // Process AI request
    // ----------------------------------------

    try {

      const body = await request.json();

      const { command, history } = body;

      if (!validateCommand(command)) {
        return reply({
          type: "error",
          title: "Input tidak valid",
          result: "Perintah harus berupa teks dan maksimal 4000 karakter."
        }, 400, origin);
      }

      // --------------------------------------
      // Prepare conversation history
      // --------------------------------------

      const past = (
        Array.isArray(history) ? history.slice(-MAX_HISTORY) : []
      )
        .filter(item =>
          item &&
          typeof item.text === "string" &&
          item.text.trim()
        )
        .map(item => ({
          role: item.role === "model" ? "model" : "user",
          parts: [{
            text: item.text.slice(0, MAX_COMMAND_LENGTH)
          }]
        }));

      const errors = [];

      // --------------------------------------
      // Primary: Gemini models
      // --------------------------------------

      if (geminiKey) {

        for (const model of GEMINI_MODELS) {

          try {
            const result = await askGemini(
              model,
              command,
              past,
              geminiKey
            );

            return reply(result, 200, origin);

          } catch (error) {
            errors.push(error.message);
          }

        }
      }

      // --------------------------------------
      // Backup: Anthropic Claude
      // --------------------------------------

      if (anthropicKey) {

        try {

          const model =
            env.ANTHROPIC_MODEL || "claude-haiku-5-5";

          const result = await askAnthropic(
            command,
            past,
            anthropicKey,
            model
          );

          return reply(result, 200, origin);

        } catch (error) {
          errors.push(error.message);
        }

      }

      // --------------------------------------
      // All providers failed
      // --------------------------------------

      return reply({
        type: "error",
        title: "RevCal AI gagal merespons",
        result: errors.join(" | ").slice(0, 1000) ||
          "Tidak ada provider AI yang berhasil."
      }, 502, origin);

    } catch (error) {

      return reply({
        type: "error",
        title: "Server Error",
        result: error.message || "Terjadi kesalahan pada server."
      }, 500, origin);

    }
  }
};
