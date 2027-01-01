
"use strict";

/**
 * ============================================
 * REV CAL - AI CONNECTION
 * ============================================
 * Frontend connection to Cloudflare Worker.
 *
 * Features:
 * - Gemini AI
 * - Anthropic Claude fallback (server-side)
 * - Conversation history
 * - Request timeout
 * - Input validation
 * - Response validation
 * - Error handling
 *
 * IMPORTANT:
 * Never put API keys in this file.
 */

// ============================================
// 1. AI ENDPOINT CONFIGURATION
// ============================================

// Ganti dengan URL Worker Cloudflare milikmu.
const SG_ENDPOINT ="https://proud-scene-75e8.revaldireyy1738.workers.dev/";

// Request timeout: 60 seconds.
const SG_TIMEOUT = 60000;

// Maximum input length.
const SG_MAX_LENGTH = 4000;

// ============================================
// 2. CONVERSATION HISTORY
// ============================================

const SG_HISTORY = [];

const SG_MAX_HISTORY = 6;

// ============================================
// 3. RESPONSE TYPES
// ============================================

const SG_ALLOWED_TYPES = [
  "text",
  "calculation",
  "table",
  "chart",
  "formula",
  "explanation",
  "error"
];

// ============================================
// 4. ERROR HANDLER
// ============================================

function sgError(message, status = 0) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// ============================================
// 5. RESPONSE VALIDATION
// ============================================

function sgValidateResponse(out) {

  if (!out || typeof out !== "object") {
    throw sgError("Respons AI tidak valid.");
  }

  if (!SG_ALLOWED_TYPES.includes(out.type)) {
    throw sgError("Jenis respons AI tidak dikenali.");
  }

  return {
    ...out,

    title: String(out.title || "RevCal AI"),

    result: String(out.result || ""),

    explanation: String(out.explanation || ""),

    suggestions: Array.isArray(out.suggestions)
      ? out.suggestions.slice(0, 3)
      : []
  };
}

// ============================================
// 6. MAIN AI REQUEST
// ============================================

async function sgAskAI(command) {

  // Check endpoint.
  if (
    !SG_ENDPOINT ||
    SG_ENDPOINT.includes("NAMA-WORKER")
  ) {
    throw sgError(
      "Layanan AI belum dikonfigurasi. Isi SG_ENDPOINT dengan URL Cloudflare Worker."
    );
  }

  // Validate input.
  if (typeof command !== "string" || !command.trim()) {
    throw sgError("Pertanyaan tidak boleh kosong.");
  }

  if (command.length > SG_MAX_LENGTH) {
    throw sgError("Pertanyaan maksimal 4000 karakter.");
  }

  // Build conversation history.
  const history = SG_HISTORY.slice(-SG_MAX_HISTORY);

  // Abort controller.
  const controller = new AbortController();

  const timer = setTimeout(
    () => controller.abort(),
    SG_TIMEOUT
  );

  try {

    // Send request.
    const res = await fetch(SG_ENDPOINT, {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        command: command.trim(),
        history
      }),

      signal: controller.signal

    });

    // Read JSON.
    const out = await res.json().catch(() => null);

    if (!res.ok) {

      const message =
        out?.result ||
        out?.error ||
        `Layanan AI gagal (${res.status}).`;

      throw sgError(message, res.status);

    }

    // Validate response.
    const data = sgValidateResponse(out);

    if (data.type === "error") {
      throw sgError(
        data.result || "AI gagal memberikan jawaban."
      );
    }

    // Save user question.
    SG_HISTORY.push({
      role: "user",
      text: command.trim()
    });

    // Save AI answer.
    SG_HISTORY.push({
      role: "model",
      text: JSON.stringify(data)
    });

    // Keep history limited.
    while (SG_HISTORY.length > SG_MAX_HISTORY * 2) {
      SG_HISTORY.shift();
    }

    return data;

  } catch (error) {

    if (error.name === "AbortError") {
      throw sgError(
        "Permintaan AI terlalu lama. Silakan coba kembali."
      );
    }

    if (error instanceof TypeError) {
      throw sgError(
        "Tidak dapat menghubungi server AI. Periksa koneksi internet dan konfigurasi Worker."
      );
    }

    throw error;

  } finally {

    clearTimeout(timer);

  }

}

// ============================================
// 7. CLEAR CONVERSATION
// ============================================

function sgClearHistory() {
  SG_HISTORY.length = 0;
}

// ============================================
// 8. GET CONVERSATION HISTORY
// ============================================

function sgGetHistory() {
  return SG_HISTORY.slice();
}
