"use strict";
{
const fm = n => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 6 }).format(n);
const need = (ok, msg) => { if (!ok) throw Error(msg); };
const out = (type, title, result, explanation = "", extra = {}) => ({ type, title, result, explanation, ...extra });
// "15.000.000", "2,5", "10 juta" menjadi angka biasa
const normal = s => s.replace(/\b\d{1,3}(\.\d{3})+\b/g, m => m.replace(/\./g, "")).replace(/(\d),(\d)/g, "$1.$2")
  .replace(/(\d+(\.\d+)?)\s*(ribu|rb|juta|jt|miliar|milyar|triliun)\b/gi, (m, n, d, u) => +n * { ribu: 1e3, rb: 1e3, juta: 1e6, jt: 1e6, miliar: 1e9, milyar: 1e9, triliun: 1e12 }[u.toLowerCase()]);

// Parser ekspresi tanpa eval
function calc(src) {
  const t = src.match(/\d+(\.\d+)?|[-+*/^()√%]/g) || []; let i = 0;
  const atom = () => { const k = t[i++]; if (k === "-") return -power(); if (k === "√") return Math.sqrt(power());
    if (k === "(") { const v = sum(); need(t[i++] === ")", "Tanda kurung tidak lengkap."); return v; }
    need(/^\d/.test(k), "Ekspresi tidak lengkap."); let v = +k; if (t[i] === "%") { i++; v /= 100; } return v; };
  const power = () => { const v = atom(); return t[i] === "^" ? (i++, v ** power()) : v; };
  const prod = () => { let v = power(); while (t[i] === "*" || t[i] === "/") { const op = t[i++], b = power(); need(op === "*" || b, "Tidak bisa membagi dengan nol."); v = op === "*" ? v * b : v / b; } return v; };
  const sum = () => { let v = prod(); while (t[i] === "+" || t[i] === "-") v = t[i++] === "+" ? v + prod() : v - prod(); return v; };
  const v = sum(); need(i === t.length && Number.isFinite(v), "Ekspresi tidak valid."); return v;
}

const EXCEL = { sum: ["=SUM(A2:A10)", "Menjumlahkan sel."], average: ["=AVERAGE(A2:A10)", "Rata-rata nilai."], count: ["=COUNT(A2:A10)", "Menghitung sel berisi angka."], counta: ["=COUNTA(A2:A10)", "Menghitung sel yang tidak kosong."], max: ["=MAX(A2:A10)", "Nilai terbesar."], min: ["=MIN(A2:A10)", "Nilai terkecil."], if: ['=IF(A2>=75,"Lulus","Ulang")', "Hasil berbeda sesuai kondisi."], sumif: ['=SUMIF(A2:A10,"Jakarta",B2:B10)', "Jumlah dengan satu syarat."], countif: ['=COUNTIF(A2:A10,">50")', "Hitung dengan satu syarat."], vlookup: ["=VLOOKUP(D2,A2:B10,2,FALSE)", "Cari di kolom pertama, ambil kolom ke-2."], xlookup: ['=XLOOKUP(D2,A2:A10,B2:B10,"Tidak ada")', "Pencarian fleksibel (Excel 365/2021)."], index: ["=INDEX(B2:B10,3)", "Ambil nilai pada posisi tertentu."], match: ["=MATCH(D2,A2:A10,0)", "Cari posisi nilai."] };
const UNIT = [{ mm: .001, cm: .01, m: 1, meter: 1, km: 1000, kilometer: 1000, inci: .0254, kaki: .3048, mil: 1609.344 }, { mg: .000001, g: .001, gram: .001, ons: .1, kg: 1, ton: 1000 }, { cm2: .0001, m2: 1, hektar: 10000, km2: 1e6 }, { ml: .001, liter: 1, l: 1, m3: 1000 }, { detik: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800 }, { "m/s": 1, "km/jam": 1 / 3.6, mph: .44704, knot: .514444 }];
const items = s => s.split(/[;\n]|,\s+/).map(x => { const m = x.trim().match(/^(.*?)[\s:=]*(-?\d+(?:\.\d+)?)$/); return m && [m[1] || "", +m[2]]; }).filter(Boolean);

function local(raw) {
  const s = normal(raw.trim()), l = s.toLowerCase(), data = s.includes(":") ? s.slice(s.indexOf(":") + 1) : s.split("\n").slice(1).join("\n");
  const text = raw.includes(":") ? raw.slice(raw.indexOf(":") + 1).trim() : "";
  if (text && /(hitung|jumlah) (kata|karakter)/.test(l)) return out("calculation", "Statistik teks", `${text.split(/\s+/).length} kata, ${[...text].length} karakter`);
  if (text && /huruf (besar|kapital|kecil)/.test(l)) return out("text", "Hasil teks", /kecil/.test(l) ? text.toLowerCase() : text.toUpperCase());
  if (text && /spasi/.test(l)) return out("text", "Spasi dirapikan", text.replace(/[ \t]+/g, " "));
  if (text && /urutkan teks/.test(l)) return out("text", "Teks terurut", text.split(/\n|,/).map(x => x.trim()).filter(Boolean).sort((a, b) => a.localeCompare(b, "id")).join("\n"));
  if (/excel/.test(l)) { let k = Object.keys(EXCEL).find(k => new RegExp(`\\b${k}\\b`).test(l));
    if (!k) k = /rata/.test(l) ? "average" : /total|jumlah/.test(l) ? "sum" : /terbesar|maks/.test(l) ? "max" : /terkecil/.test(l) ? "min" : "";
    if (k) return out("formula", "Rumus Excel " + k.toUpperCase(), EXCEL[k][0], EXCEL[k][1] + " Sesuaikan alamat sel. Sebagian pengaturan Indonesia memakai titik koma (;)."); }
  if (/(jelaskan|cara).*margin/.test(l)) return out("explanation", "Margin keuntungan", "Margin = (penjualan − biaya) ÷ penjualan × 100%", "Contoh: penjualan 200.000 dan biaya 150.000. Laba 50.000, margin 25%.");
  let m = l.match(/(?:kenaikan|pertumbuhan|penurunan|perubahan).*?dari\D*?(\d+(?:\.\d+)?)\D+?(\d+(?:\.\d+)?)/);
  if (m) { const a = +m[1], b = +m[2]; need(a, "Nilai awal tidak boleh nol."); return out("calculation", "Persentase perubahan", fm((b - a) / a * 100) + "%", `(${fm(b)} − ${fm(a)}) ÷ ${fm(a)} × 100%`); }
  m = l.match(/target\D*(\d+(?:\.\d+)?)\D+(\d+(?:\.\d+)?)/);
  if (m) { need(+m[1], "Target tidak boleh nol."); return out("calculation", "Pencapaian target", fm(m[2] / m[1] * 100) + "%", `Selisih terhadap target: ${fm(m[2] - m[1])}`); }
  if (/kalkulator.*(untung|keuntungan|laba|margin|bisnis)/.test(l)) return out("tool", "Kalkulator keuntungan bisnis", "");
  const val = k => +(l.match(new RegExp(`(?:${k})\\D{0,8}?(\\d+(?:\\.\\d+)?)`))?.[1] ?? NaN);
  const income = val("pendapatan|penjualan|pemasukan"), cost = val("hpp|modal"), spend = val("biaya|pengeluaran|beban");
  if (!/tabel|grafik/.test(l) && income >= 0 && (cost >= 0 || spend >= 0)) { const gross = income - (cost || 0), net = gross - (spend || 0);
    return out("table", "Ringkasan keuangan", "", "", { columns: ["Pos", "Nilai (Rp)"], rows: [["Pendapatan", income], ["Laba kotor", gross], ["Laba bersih / arus kas", net], ["Margin bersih (%)", income ? +(net / income * 100).toFixed(2) : 0]] }); }
  m = l.match(/(-?\d+(?:\.\d+)?)\s*°?\s*(celsius|fahrenheit|kelvin|[a-z]+[23]?(?:\/[a-z]+)?)\s+(?:ke|menjadi|to)\s+([a-z]+[23]?(?:\/[a-z]+)?)/);
  if (m) { const [, n, a, b] = m, T = ["celsius", "fahrenheit", "kelvin"];
    if (T.includes(a) && T.includes(b)) { const c = a === T[0] ? +n : a === T[1] ? (n - 32) / 1.8 : n - 273.15; return out("calculation", "Konversi suhu", `${fm(b === T[0] ? c : b === T[1] ? c * 1.8 + 32 : c + 273.15)} ${b}`); }
    const g = UNIT.find(u => a in u && b in u); need(g, "Satuan belum dikenali atau jenisnya berbeda."); return out("calculation", "Konversi satuan", `${fm(n * g[a] / g[b])} ${b}`, `${fm(+n)} ${a}`); }
  const dates = l.match(/\d{4}-\d{2}-\d{2}/g);
  if (dates?.length === 2) return out("calculation", "Selisih tanggal", `${fm(Math.abs(new Date(dates[1]) - new Date(dates[0])) / 864e5)} hari`);
  if (/tanggal (berapa )?(hari ini|sekarang)|jam berapa/.test(l)) return out("text", "Waktu perangkat", new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" }));
  m = l.match(/(\d+(?:\.\d+)?)\s*(?:%|persen)\s*dari\s*(\d+(?:\.\d+)?)/);
  if (m) return out("calculation", "Persentase", fm(m[1] * m[2] / 100), `${m[1]}% × ${fm(+m[2])}`);
  const list = items(data);
  if (/tabel/.test(l)) {
    if (/jadwal|kegiatan/.test(l)) return out("table", "Jadwal kegiatan", "", "Isi langsung di tabel.", { columns: ["Hari", "Waktu", "Kegiatan"], rows: [["Senin", "08.00", ""], ["Selasa", "08.00", ""]] });
    if (/pemasukan|pengeluaran/.test(l) && !list.length) return out("table", "Pemasukan dan pengeluaran", "", "Isi angka tanpa titik. Total dihitung otomatis.", { columns: ["Keterangan", "Pemasukan", "Pengeluaran"], rows: [["", 0, 0], ["", 0, 0], ["", 0, 0]] });
    if (list.length) return out("table", "Tabel data", "", "", { columns: ["Nama", "Nilai"], rows: list }); }
  if (list.length > 1 && /grafik|chart/.test(l)) return out("chart", "Grafik data", "", "", { labels: list.map((x, i) => x[0] || String(i + 1)), values: list.map(x => x[1]) });
  if (/rata|median|modus|maks|terbesar|terkecil|min|statistik|analisis|total|urutkan/.test(l)) {
    const v = (data.match(/-?\d+(\.\d+)?/g) || (data === "" && s.match(/-?\d+(\.\d+)?/g)) || []).map(Number), a = (list.length > 1 ? list.map(x => x[1]) : v).sort((x, y) => x - y);
    if (a.length > 1) { const n = a.length, tot = a.reduce((x, y) => x + y), c = new Map(); a.forEach(x => c.set(x, (c.get(x) || 0) + 1)); const top = Math.max(...c.values());
      return out("table", "Analisis data", "", "Data terurut: " + a.map(fm).join("; "), { columns: ["Ukuran", "Nilai"], rows: [["Jumlah data", n], ["Total", tot], ["Rata-rata", +(tot / n).toFixed(6)], ["Median", (a[(n - 1) >> 1] + a[n >> 1]) / 2], ["Modus", top > 1 ? [...c].filter(x => x[1] === top).map(x => x[0]).join("; ") : "tidak ada"], ["Minimum", a[0]], ["Maksimum", a[n - 1]]] }); } }
  const expr = l.replace(/dikurangi|kurang/g, "-").replace(/ditambah|tambah/g, "+").replace(/dikalikan|dikali|kali|×| x /g, "*").replace(/dibagi|bagi|÷|:/g, "/").replace(/pangkat/g, "^").replace(/akar( dari)?/g, "√").replace(/^\s*(tolong )?(hitunglah|hitung|berapa)/, "").replace(/bulatkan/, "").replace(/[=?]/g, "").trim();
  if (/\d/.test(expr) && /^[\d\s.+\-*/^()√%]+$/.test(expr)) { const r = calc(expr); return out("calculation", "Hasil perhitungan", fm(/bulatkan/.test(l) ? Math.round(r) : r), raw.trim()); }
  return null;
}

// Tampilan
P.serba = "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15v6M16 18h6";
pageNames.serba = "Serbaguna";
const navBtn = add(nav, `<button class="nav-item" data-view="serba"><span class="nav-icon">${icon("serba")}</span><span>Serbaguna</span></button>`, nav.querySelector('[data-view="basic"]'));
navBtn.title = "Serbaguna"; navBtn.onclick = () => openView("serba");
const QUICK = [["Kalkulator", "Hitung 15.000.000 dikurangi 4.500.000"], ["Matematika", "akar 144 + 2 pangkat 5"], ["Tabel", "Buatkan tabel pemasukan dan pengeluaran"], ["Grafik", "Buat grafik: Jan 120, Feb 180, Mar 150, Apr 240"], ["Rumus Excel", "Buat rumus Excel untuk rata-rata"], ["Analisis data", "Analisis data: 80, 75, 90, 75, 85"], ["Konversi", "Konversikan 150 kilometer menjadi meter"], ["Teks", "Huruf besar: kalkulator serbaguna"], ["Tanggal", "Selisih 2026-12-28 dan 2027-03-01"], ["Keuangan", "Hitung persentase kenaikan dari 10 juta menjadi 15 juta"]];
const view = add(main, `<section class="view" id="view-serba"><div class="intro-row"><div><h2>Serbaguna</h2><p>Ketik perintah, hasilnya langsung jadi.</p></div></div>
<div class="panel sg"><div class="sg-head"><small id="sgStatus"></small><button type="button" data-do="history">Riwayat</button><button type="button" data-do="settings">Pengaturan</button></div>
<div id="sgSettings" hidden><label><input type="checkbox" id="sgConsent"> Izinkan perintah yang tidak bisa diproses di perangkat dikirim ke layanan AI. Jangan masukkan data pribadi atau rahasia.</label></div>
<textarea id="sgInput" rows="4" maxlength="4000" aria-label="Perintah" placeholder="Apa yang ingin kamu hitung, buat, analisis, atau kerjakan hari ini?"></textarea>
<div class="sg-row"><button type="button" class="primary-button" data-do="run">Jalankan</button><button type="button" data-do="copyIn">Salin</button><button type="button" data-do="clear">Hapus</button><button type="button" data-do="reset">Reset</button></div>
<div class="sg-row">${QUICK.map((q, i) => `<button type="button" data-q="${i}">${q[0]}</button>`).join("")}</div></div>
<div class="panel sg" id="sgResult" aria-live="polite" hidden></div>
<div class="panel sg" id="sgHistory" hidden><input id="sgFind" placeholder="Cari riwayat" aria-label="Cari riwayat"><div id="sgList"></div><button type="button" data-do="wipe">Hapus semua</button></div></section>`, main.querySelector(".foot"));
const $ = id => byId(id), input = $("sgInput"), box = $("sgResult");
let history_ = load("revcalSerba", []); KEYS.push("revcalSerba");
const el = (tag, text, parent = box) => { const e = document.createElement(tag); e.textContent = text; parent.append(e); return e; };
const button = (label, fn, parent) => { const b = el("button", label, parent); b.type = "button"; b.onclick = fn; return b; };
const copy = (text, b) => navigator.clipboard?.writeText(text).then(() => b.textContent = "Tersalin");
const download = rows => { const csv = rows.map(r => r.map(c => { let v = String(c); if (/^[=+@]|^-\D/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = "revcal-serbaguna.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };

function table(r) {
  const cols = r.columns.map(String), rows = r.rows.map(x => [...x]);
  const wrap = el("div", ""); wrap.className = "sg-scroll"; const tb = el("table", "", wrap);
  const editable = /Isi/.test(r.explanation || ""), foot = el("p", "");
  const totals = () => foot.textContent = editable ? cols.map((c, i) => /Pemasukan|Pengeluaran/.test(c) ? `${c}: ${fm(rows.reduce((s, x) => s + (+x[i] || 0), 0))}` : "").filter(Boolean).join(" | ") : "";
  const draw = () => { tb.textContent = ""; const head = el("tr", "", tb);
    cols.forEach((c, i) => button(c, () => { rows.sort((a, b) => String(a[i]).localeCompare(String(b[i]), "id", { numeric: true })); draw(); }, el("th", "", head)));
    rows.forEach(row => { const tr = el("tr", "", tb); cols.forEach((c, i) => { const td = el("td", "", tr);
      if (!editable) return td.textContent = typeof row[i] === "number" ? fm(row[i]) : row[i] ?? "";
      const f = el("input", "", td); f.value = row[i]; f.setAttribute("aria-label", c); f.oninput = () => { row[i] = f.value; totals(); }; }); }); totals(); };
  draw();
  if (editable) button("Tambah baris", () => { rows.push(cols.map(() => "")); draw(); });
  button("Ekspor CSV", () => download([cols, ...rows]));
}
function chart(r) {
  const v = r.values.map(Number), n = v.length; need(n > 1 && v.every(Number.isFinite), "Data grafik tidak valid.");
  const hi = Math.max(0, ...v), lo = Math.min(0, ...v), y = x => 170 - (x - lo) / (hi - lo || 1) * 160;
  const pts = v.map((x, i) => `${i * 600 / (n - 1)},${y(x)}`).join(" L");
  el("div", "").innerHTML = `<svg class="mountain" viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Grafik data"><path d="M0,${y(0)} L${pts} L600,${y(0)}Z" fill="var(--gold)" opacity=".35"/><path class="ridge" d="M${pts}"/></svg>`;
  table({ columns: ["Label", "Nilai"], rows: v.map((x, i) => [r.labels?.[i] ?? i + 1, x]) });
}
function profit() {
  const f = ["Harga jual per unit", "Modal per unit", "Jumlah terjual", "Biaya tetap"].map(t => { const i = el("input", "", el("label", t)); i.type = "number"; i.min = 0; return i; }), res = el("strong", "0");
  f.forEach(i => i.oninput = () => { const [p, c, q, b] = f.map(x => +x.value), net = (p - c) * q - b; res.textContent = `Laba bersih Rp ${fm(net)} | Margin ${p * q ? fm(net / (p * q) * 100) : 0}%`; });
}
function render(r) {
  box.hidden = false; box.textContent = ""; el("h3", r.title || "Hasil");
  if (r.type === "table") { need(Array.isArray(r.columns) && Array.isArray(r.rows) && r.rows.every(Array.isArray), "Data tabel tidak valid."); table(r); }
  else if (r.type === "chart") { need(Array.isArray(r.values), "Data grafik tidak valid."); chart(r); }
  else if (r.type === "tool") profit();
  else el(r.type === "formula" ? "code" : "strong", `${r.result ?? ""} ${r.unit ?? ""}`);
  if (r.explanation) el("p", r.explanation).className = "sg-explain";
  if (Array.isArray(r.suggestions)) r.suggestions.slice(0, 3).forEach(q => button(String(q), () => { if (!busy) { input.value = q; run(); } }, box).className = "sg-next");
  if (!["error", "table", "chart", "tool"].includes(r.type)) { const b = button("Salin hasil", () => copy(String(r.result), b)); }
}
let busy = false, chat = [];
function loading() {
  box.hidden = false; box.textContent = "";
  const wrap = el("div", ""); wrap.className = "sg-loading";
  el("span", "", wrap).className = "sg-spin"; el("span", "AI sedang berpikir", wrap).className = "sg-dots";
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
async function run() {
  const cmd = input.value.trim(); if (!cmd || busy) return;
  if (/^(buka |ke )?(pengaturan|setting|settings)( serba ?guna| ai)?$/i.test(cmd)) {
    $("sgSettings").hidden = false; input.value = "";
    $("sgSettings").scrollIntoView({ behavior: "smooth", block: "center" }); $("sgConsent").focus({ preventScroll: true }); return;
  }
  busy = true; $("sgStatus").textContent = "Memproses…";
  try {
    const ai = SG_ENDPOINT && $("sgConsent").checked;
    // Pertanyaan rumit atau lanjutan langsung ke AI; sisanya coba di perangkat dulu
    const complex = ai && !/^(huruf|hitung (jumlah )?(kata|karakter)|rapikan|urutkan teks)/i.test(cmd) &&
      (cmd.length > 90 || /\b(mengapa|kenapa|bagaimana|jelaskan|bandingkan|saran|strategi|jika|kalau|misalkan)\b/i.test(cmd));
    let r = null;
    if (!complex) try { r = local(cmd); } catch (e) { if (!ai) throw e; }
    if (!r) { need($("sgConsent").checked || !SG_ENDPOINT, "Perintah ini butuh AI. Aktifkan izin di Pengaturan dulu."); loading(); r = await sgAskAI(cmd, chat);
      chat = [...chat, { role: "user", text: cmd }, { role: "model", text: JSON.stringify(r) }].slice(-6); }
    render(r);
    if (r.type !== "error") { history_ = [{ cmd, r, t: new Date().toLocaleString("id-ID") }, ...history_].slice(0, 30); save("revcalSerba", history_); list(); }
  } catch (e) { render({ type: "error", title: "Tidak bisa diproses", result: e.message }); }
  busy = false; status();
}
const status = () => $("sgStatus").textContent = SG_ENDPOINT ? "Mesin lokal dan AI siap" : "Mode lokal (AI belum dikonfigurasi)";
function list() {
  const q = $("sgFind").value.toLowerCase(), wrap = $("sgList"); wrap.textContent = "";
  history_.filter(h => h.cmd.toLowerCase().includes(q)).forEach(h => { const row = el("div", "", wrap); row.className = "sg-item";
    button(`${h.cmd.slice(0, 80)} (${h.t})`, () => { input.value = h.cmd; try { render(h.r); } catch {} }, row);
    button("✕", () => { history_ = history_.filter(x => x !== h); save("revcalSerba", history_); list(); }, row).setAttribute("aria-label", "Hapus"); });
  if (!wrap.children.length) el("p", "Belum ada riwayat.", wrap);
}
view.addEventListener("click", e => {
  const b = e.target.closest("[data-do],[data-q]"); if (!b) return;
  if (b.dataset.q) { input.value = QUICK[b.dataset.q][1]; return run(); }
  ({ run, history: () => $("sgHistory").hidden = !$("sgHistory").hidden, settings: () => $("sgSettings").hidden = !$("sgSettings").hidden,
    copyIn: () => copy(input.value, b), clear: () => { input.value = ""; input.focus(); }, reset: () => { chat = []; input.value = ""; box.hidden = true; },
    wipe: () => { if (b.dataset.sure) { history_ = []; save("revcalSerba", []); list(); delete b.dataset.sure; b.textContent = "Hapus semua"; } else { b.dataset.sure = 1; b.textContent = "Tekan lagi untuk menghapus"; } } })[b.dataset.do]?.();
});
input.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); run(); } else e.stopPropagation(); });
$("sgFind").oninput = list; status(); list();
}
