/* ================================================================
   ULTIMATE CALCULATOR — APPLICATION LOGIC
   File: js/app.js
   Bahasa: JavaScript ES6 murni (tanpa framework).
   Semua event, rumus, validasi, dan perubahan tampilan dikelola di sini.
   ================================================================ */

"use strict";

/* ================================================================
   BAGIAN 1 — HELPER / FUNGSI UMUM
   ================================================================ */

// Mempermudah pemanggilan elemen HTML berdasarkan ID.
const byId = (id) => document.getElementById(id);

// Mengubah angka menjadi format Indonesia, tanpa terlalu banyak angka desimal.
function formatNumber(value, maximumFractionDigits = 8) {
  if (!Number.isFinite(value)) return "Tidak terdefinisi";
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits,
    useGrouping: true
  }).format(value);
}

// Format nilai uang Rupiah agar mudah dibaca.
function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

// Mengambil nilai angka dari input dan memvalidasi nilainya.
function readNumber(id) {
  const value = Number(byId(id).value);
  return Number.isFinite(value) ? value : NaN;
}

// Menampilkan pesan sederhana pada hasil perhitungan.
// Titik ribuan dan koma desimal, hanya untuk tampilan.
function formatExpression(text) {
  return String(text).replace(/(\d+)(\.\d*)?/g, (match, whole, decimal) =>
    whole.replace(/\B(?=(\d{3})+$)/g, ".") + (decimal ? "," + decimal.slice(1) : ""));
}

function setText(id, text) {
  byId(id).textContent = text;
}

// Menangani error agar pengguna mendapatkan informasi yang mudah dipahami.
function showError(elementId, message) {
  const element = byId(elementId);
  element.textContent = message;
}

// Membuat tanggal lokal dengan format YYYY-MM-DD tanpa masalah zona waktu.
function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* ================================================================
   BAGIAN 2 — NAVIGASI ANTAR FITUR
   ================================================================ */

// Judul halaman disesuaikan dengan tombol navigasi yang dipilih.
const pageNames = {
  basic: "Kalkulator",
  scientific: "Kalkulator Ilmiah",
  converter: "Konversi Satuan",
  health: "Kalkulator Kesehatan",
  time: "Waktu & Tanggal",
  finance: "Kalkulator Keuangan"
};

// Memindahkan pengguna ke panel fitur yang dipilih.
function openView(viewName) {
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === `view-${viewName}`);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  setText("pageTitle", pageNames[viewName] || "Ultimate Calculator");
  byId("sidebar").classList.remove("open");
}

// Event klik untuk semua item navigasi.
document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => openView(button.dataset.view));
});

// Tombol menu hanya muncul pada layar ponsel.
byId("menuToggle").addEventListener("click", () => {
  byId("sidebar").classList.toggle("open");
});

/* ================================================================
   BAGIAN 3 — LIGHT MODE DAN DARK MODE
   ================================================================ */

// Tema awal mengikuti preferensi yang pernah dipilih jika tersedia.
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  byId("themeToggle").textContent = theme === "dark" ? "☀" : "☾";
  byId("themeToggle").setAttribute(
    "aria-label",
    theme === "dark" ? "Aktifkan light mode" : "Aktifkan dark mode"
  );
  localStorage.setItem("ultimateCalculatorTheme", theme);
}

// Membaca tema tersimpan. Jika belum ada, gunakan light mode.
const savedTheme = localStorage.getItem("ultimateCalculatorTheme") || "light";
applyTheme(savedTheme);

// Mengganti tema setiap kali tombol ditekan.
byId("themeToggle").addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(nextTheme);
});

/* ================================================================
   BAGIAN 4 — KALKULATOR STANDAR
   ================================================================ */

// State menyimpan ekspresi yang sedang diketik dan jawaban terakhir.
let expression = "";
let lastAnswer = 0;
let justCalculated = false;
let calculationHistory = [];

// Simbol tampilan diganti menjadi operator JavaScript yang sesuai.
function normalizeExpression(input) {
  return input
    .replaceAll("×", "*")
    .replaceAll("÷", "/")
    .replaceAll("−", "-")
    .replaceAll("%", "/100");
}

// Evaluasi ekspresi matematika dengan parser terbatas.
// Tidak menggunakan eval() agar input tidak dieksekusi sebagai kode bebas.
function calculateExpression(rawExpression) {
  const normalized = normalizeExpression(rawExpression);
  if (!normalized.trim()) return 0;

  // Hanya karakter matematika dan angka yang diizinkan.
  if (!/^[0-9+\-*/().\s]+$/.test(normalized)) {
    throw new Error("Ekspresi berisi karakter yang tidak didukung.");
  }

  // Parser recursive-descent sederhana untuk operasi matematika.
  const tokens = normalized.match(/(?:\d+\.?\d*|\.\d+|[()+\-*/])/g) || [];
  let position = 0;

  function parsePrimary() {
    const token = tokens[position++];

    if (token === "(") {
      const value = parseAddition();
      if (tokens[position++] !== ")") throw new Error("Kurung belum lengkap.");
      return value;
    }

    if (token === "-") return -parsePrimary();
    if (token === "+") return parsePrimary();

    const number = Number(token);
    if (!Number.isFinite(number)) throw new Error("Format angka tidak valid.");
    return number;
  }

  function parseMultiplication() {
    let value = parsePrimary();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const next = parsePrimary();
      if (operator === "/" && next === 0) throw new Error("Tidak bisa membagi dengan nol.");
      value = operator === "*" ? value * next : value / next;
    }
    return value;
  }

  function parseAddition() {
    let value = parseMultiplication();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const next = parseMultiplication();
      value = operator === "+" ? value + next : value - next;
    }
    return value;
  }

  const answer = parseAddition();
  if (position !== tokens.length) throw new Error("Periksa kembali susunan hitungan.");
  if (!Number.isFinite(answer)) throw new Error("Hasil tidak dapat dihitung.");
  return answer;
}

// Menampilkan ekspresi dan hasil sementara.
function updateBasicDisplay() {
  setText("expression", formatExpression(expression || "0"));
  if (!expression) {
    setText("result", "0");
    return;
  }

  try {
    const preview = calculateExpression(expression);
    setText("result", formatNumber(preview));
  } catch {
    // Kesalahan sementara tidak ditampilkan sebagai hasil final.
    setText("result", "…");
  }
}

// Menambahkan karakter ke ekspresi kalkulator.
function appendToExpression(value) {
  const isOperator = ["+", "−", "×", "÷"].includes(value);

  // Setelah hasil keluar, angka baru memulai hitungan baru.
  if (justCalculated && !isOperator) expression = "";
  justCalculated = false;

  // Mencegah dua titik desimal dalam satu angka.
  if (value === ".") {
    const currentNumber = expression.split(/[+\-×÷()]/).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) value = "0.";
  }

  expression += value;
  updateBasicDisplay();
}

// Menghapus karakter paling akhir.
function deleteLastCharacter() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateBasicDisplay();
}

// Mengosongkan seluruh ekspresi.
function clearBasicCalculator() {
  expression = "";
  justCalculated = false;
  updateBasicDisplay();
}

// Menyimpan hitungan ke riwayat.
function saveHistory(source, answer) {
  calculationHistory.unshift({
    expression: source,
    answer: formatNumber(answer),
    timestamp: new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit"
    })
  });

  // Batasi riwayat agar tidak memenuhi layar.
  calculationHistory = calculationHistory.slice(0, 12);
  renderHistory();
}

// Menggambar ulang daftar riwayat pada layar.
function renderHistory() {
  const container = byId("historyList");
  setText("historyCount", calculationHistory.length);

  if (calculationHistory.length === 0) {
    container.innerHTML = '<div class="empty-state"><span>◴</span><p>Belum ada perhitungan.</p></div>';
    return;
  }

  // Gunakan textContent agar ekspresi tidak diperlakukan sebagai HTML.
  container.innerHTML = "";
  calculationHistory.forEach((item) => {
    const entry = document.createElement("div");
    entry.className = "history-entry";

    const formula = document.createElement("div");
    formula.className = "history-expression";
    formula.textContent = `${formatExpression(item.expression)}  ·  ${item.timestamp}`;

    const answer = document.createElement("div");
    answer.className = "history-answer";
    answer.textContent = `= ${item.answer}`;

    entry.append(formula, answer);
    container.appendChild(entry);
  });
}

// Menghitung hasil final saat tombol sama dengan ditekan.
function calculateBasic() {
  if (!expression) return;

  try {
    const source = expression;
    const answer = calculateExpression(source);
    lastAnswer = answer;
    setText("expression", formatExpression(source));
    setText("result", formatNumber(answer));
    saveHistory(source, answer);
    expression = String(Number(answer.toPrecision(12)));
    justCalculated = true;
  } catch (error) {
    setText("result", error.message);
  }
}

// Menghubungkan tombol kalkulator ke fungsi masing-masing.
byId("basicKeypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "clear") clearBasicCalculator();
  else if (button.dataset.action === "delete") deleteLastCharacter();
  else if (button.dataset.action === "equals") calculateBasic();
  else if (button.dataset.value) appendToExpression(button.dataset.value);

  // Efek tekan singkat untuk memberi umpan balik visual.
  button.classList.add("pressed");
  setTimeout(() => button.classList.remove("pressed"), 100);
});

// Dukungan keyboard fisik dan keyboard virtual perangkat.
document.addEventListener("keydown", (event) => {
  const activeTag = document.activeElement.tagName;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(activeTag)) return;

  if (/^[0-9.,]$/.test(event.key)) appendToExpression(event.key.replace(",", "."));
  else if (event.key === "+") appendToExpression("+");
  else if (event.key === "-") appendToExpression("−");
  else if (event.key === "*") appendToExpression("×");
  else if (event.key === "/") { event.preventDefault(); appendToExpression("÷"); }
  else if (event.key === "Enter" || event.key === "=") calculateBasic();
  else if (event.key === "Backspace") deleteLastCharacter();
  else if (event.key === "Escape") clearBasicCalculator();
});

// Menghapus semua riwayat tanpa mengubah ekspresi yang sedang diketik.
byId("clearHistory").addEventListener("click", () => {
  calculationHistory = [];
  renderHistory();
});

/* ================================================================
   BAGIAN 5 — KALKULATOR ILMIAH
   ================================================================ */

let scientificExpression = "";

// Parser ilmiah yang mendukung fungsi matematika terpilih.
// Fungsi trigonometri diubah dari derajat ke radian.
function calculateScientific(raw) {
  const t = raw.match(/\d*\.?\d+(?:e[+-]?\d+)?|\d+\.|Ans|[a-z]+|π|\S/g) || [];
  let i = 0;
  const rad = Math.PI / 180;
  const fn = { sin: x => Math.sin(x*rad), cos: x => Math.cos(x*rad), tan: x => Math.tan(x*rad), sqrt: Math.sqrt, log: Math.log10, ln: Math.log, abs: Math.abs };
  const bad = () => { throw new Error("Ekspresi ilmiah tidak valid."); };
  const atom = () => {
    const k = t[i++];
    if (k === "(") { const v = sum(); if (t[i++] !== ")") bad(); return v; }
    if (Object.hasOwn(fn, k)) { if (t[i] !== "(") bad(); return fn[k](atom()); }
    if (k === "π") return Math.PI;
    if (k === "e") return Math.E;
    if (k === "Ans") return lastAnswer;
    const n = Number(k); if (!Number.isFinite(n)) bad(); return n;
  };
  const post = () => {
    let v = atom();
    while (t[i] === "!" || t[i] === "%") {
      if (t[i++] === "%") v /= 100;
      else { if (!Number.isInteger(v) || v < 0 || v > 170) bad(); let r = 1; for (let n = 2; n <= v; n++) r *= n; v = r; }
    }
    return v;
  };
  const unary = () => { if (t[i] === "-" || t[i] === "−") { i++; return -unary(); } const v = post(); if (t[i] === "^") { i++; return v ** unary(); } return v; };
  const term = () => { let v = unary(); while (["*","×","/","÷"].includes(t[i])) { const o = t[i++], n = unary(); v = o === "*" || o === "×" ? v*n : v/n; } return v; };
  const sum = () => { let v = term(); while (["+","-","−"].includes(t[i])) { const o = t[i++], n = term(); v = o === "+" ? v+n : v-n; } return v; };
  const answer = sum();
  if (i !== t.length || !Number.isFinite(answer)) bad();
  return answer;
}

// Memperbarui tampilan kalkulator ilmiah.
function updateScientificDisplay() {
  setText("sciExpression", formatExpression(scientificExpression || "0"));
  if (!scientificExpression) {
    setText("sciResult", "0");
    return;
  }
  try {
    setText("sciResult", formatNumber(calculateScientific(scientificExpression)));
  } catch {
    setText("sciResult", "…");
  }
}

// Menangani tombol ilmiah berdasarkan atribut data-sci.
byId("scientificKeypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const value = button.dataset.sci;
  if (!value) return;

  if (value === "clear") scientificExpression = "";
  else if (value === "delete") scientificExpression = scientificExpression.slice(0, -1);
  else if (value === "equals") {
    try {
      const answer = calculateScientific(scientificExpression);
      lastAnswer = answer;
      setText("sciResult", formatNumber(answer));
      scientificExpression = String(Number(answer.toPrecision(12)));
    } catch (error) {
      setText("sciResult", error.message);
    }
  } else if (value === "^2") scientificExpression += "^2";
  else if (value === "1/") scientificExpression = `1/(${scientificExpression})`;
  else scientificExpression += value;

  updateScientificDisplay();
});

/* ================================================================
   BAGIAN 6 — KONVERSI SATUAN
   ================================================================ */

// Setiap kategori berisi faktor konversi terhadap satu unit dasar.
// Contoh: panjang menggunakan meter sebagai unit dasar.
const conversionData = {
  "Panjang": {
    "Milimeter (mm)": 0.001, "Sentimeter (cm)": 0.01, "Meter (m)": 1,
    "Kilometer (km)": 1000, "Inci (in)": 0.0254, "Kaki (ft)": 0.3048,
    "Yard (yd)": 0.9144, "Mil (mi)": 1609.344
  },
  "Berat / Massa": {
    "Miligram (mg)": 0.000001, "Gram (g)": 0.001, "Kilogram (kg)": 1,
    "Ton metrik (t)": 1000, "Ons (100 g)": 0.1, "Pound (lb)": 0.45359237,
    "Ounce (oz)": 0.028349523125
  },
  "Luas": {
    "Milimeter persegi (mm²)": 0.000001, "Meter persegi (m²)": 1,
    "Kilometer persegi (km²)": 1000000, "Hektare (ha)": 10000,
    "Acre": 4046.8564224, "Kaki persegi (ft²)": 0.09290304
  },
  "Volume": {
    "Mililiter (mL)": 0.001, "Liter (L)": 1, "Meter kubik (m³)": 1000,
    "Sendok teh (tsp)": 0.00492892, "Sendok makan (tbsp)": 0.0147868,
    "Cangkir (US cup)": 0.236588, "Galon (US)": 3.78541
  },
  "Kecepatan": {
    "Meter per detik (m/s)": 1, "Kilometer per jam (km/h)": 0.2777777778,
    "Mil per jam (mph)": 0.44704, "Knot": 0.514444
  },
  "Waktu": {
    "Detik": 1, "Menit": 60, "Jam": 3600, "Hari": 86400,
    "Minggu": 604800, "Bulan (30 hari)": 2592000, "Tahun (365 hari)": 31536000
  },
  "Data digital": {
    "Bit (b)": 1, "Byte (B)": 8, "Kilobyte (KB)": 8000,
    "Megabyte (MB)": 8000000, "Gigabyte (GB)": 8000000000,
    "Terabyte (TB)": 8000000000000
  },
  "Energi": {
    "Joule (J)": 1, "Kilojoule (kJ)": 1000, "Kalori (cal)": 4.184,
    "Kilokalori (kcal)": 4184, "Watt-jam (Wh)": 3600,
    "Kilowatt-jam (kWh)": 3600000
  },
  "Tekanan": {
    "Pascal (Pa)": 1, "Kilopascal (kPa)": 1000,
    "Bar": 100000, "Atmosfer (atm)": 101325, "PSI": 6894.757
  },
  "Daya": {
    "Watt (W)": 1, "Kilowatt (kW)": 1000,
    "Horsepower (hp)": 745.7, "Megawatt (MW)": 1000000
  }
};

// Suhu menggunakan rumus khusus karena titik nol setiap skala berbeda.
const temperatureUnits = ["Celsius (°C)", "Fahrenheit (°F)", "Kelvin (K)"];

// Mengisi pilihan kategori saat halaman dimuat.
function initializeConverter() {
  const categorySelect = byId("conversionType");
  Object.keys(conversionData).concat("Suhu").forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categorySelect.appendChild(option);
  });
  updateUnitOptions();
}

// Mengisi pilihan satuan sesuai kategori aktif.
function updateUnitOptions() {
  const category = byId("conversionType").value;
  const units = category === "Suhu" ? temperatureUnits : Object.keys(conversionData[category]);

  ["fromUnit", "toUnit"].forEach((id) => {
    const select = byId(id);
    const previous = select.value;
    select.innerHTML = "";
    units.forEach((unit) => {
      const option = document.createElement("option");
      option.value = unit;
      option.textContent = unit;
      select.appendChild(option);
    });
    if (units.includes(previous)) select.value = previous;
  });

  // Default satuan tujuan berbeda agar hasil awal langsung terlihat.
  if (units.length > 1 && byId("fromUnit").value === byId("toUnit").value) {
    byId("toUnit").selectedIndex = 1;
  }
  convertUnits();
}

// Mengubah suhu ke Celsius terlebih dahulu sebagai unit dasar.
function toCelsius(value, unit) {
  if (unit.startsWith("Fahrenheit")) return (value - 32) * 5 / 9;
  if (unit.startsWith("Kelvin")) return value - 273.15;
  return value;
}

// Mengubah Celsius ke satuan suhu tujuan.
function fromCelsius(value, unit) {
  if (unit.startsWith("Fahrenheit")) return value * 9 / 5 + 32;
  if (unit.startsWith("Kelvin")) return value + 273.15;
  return value;
}

// Fungsi utama konversi satuan.
function convertUnits() {
  const input = Number(byId("conversionInput").value);
  const category = byId("conversionType").value;
  const from = byId("fromUnit").value;
  const to = byId("toUnit").value;

  if (!Number.isFinite(input) || !from || !to) {
    setText("conversionResult", "Masukkan angka valid");
    setText("conversionDetail", "Nilai belum dapat dikonversi.");
    return;
  }

  let result;
  if (category === "Suhu") {
    // Kelvin tidak boleh berada di bawah nol mutlak.
    if (from.startsWith("Kelvin") && input < 0) {
      setText("conversionResult", "Suhu Kelvin tidak valid");
      return;
    }
    result = fromCelsius(toCelsius(input, from), to);
    if (to.startsWith("Kelvin") && result < 0) {
      setText("conversionResult", "Hasil di bawah nol mutlak");
      return;
    }
  } else {
    const baseValue = input * conversionData[category][from];
    result = baseValue / conversionData[category][to];
  }

  setText("conversionResult", formatNumber(result, 10));
  setText("conversionDetail", `${formatNumber(input)} ${from} = ${formatNumber(result, 10)} ${to}`);
}

// Event perubahan kategori, angka, dan satuan.
byId("conversionType").addEventListener("change", updateUnitOptions);
byId("conversionInput").addEventListener("input", convertUnits);
byId("fromUnit").addEventListener("change", convertUnits);
byId("toUnit").addEventListener("change", convertUnits);

// Tukar satuan asal dan tujuan.
byId("swapUnits").addEventListener("click", () => {
  const from = byId("fromUnit");
  const to = byId("toUnit");
  const previousFrom = from.value;
  from.value = to.value;
  to.value = previousFrom;
  convertUnits();
});

/* ================================================================
   BAGIAN 7 — KALKULATOR KESEHATAN
   Catatan: rumus BMI dan BMR merupakan estimasi umum orang dewasa.
   ================================================================ */

// Menghitung BMI = berat badan (kg) / tinggi (meter) kuadrat.
function calculateBmi() {
  const weight = readNumber("bmiWeight");
  const heightCm = readNumber("bmiHeight");

  if (!(weight > 0) || !(heightCm > 0)) {
    setText("bmiValue", "Periksa input");
    setText("bmiCategory", "Nilai harus lebih dari nol");
    return;
  }

  const heightMeter = heightCm / 100;
  const bmi = weight / (heightMeter * heightMeter);

  // Kategori BMI umum dewasa; bukan penilaian klinis individual.
  let category = "Normal";
  let advice = "Rentang BMI umum dewasa: 18,5–24,9.";

  if (bmi < 18.5) {
    category = "Berat badan kurang";
    advice = "Pertimbangkan konsultasi tenaga kesehatan untuk evaluasi gizi.";
  } else if (bmi < 25) {
    category = "Normal";
  } else if (bmi < 30) {
    category = "Berat badan berlebih";
    advice = "BMI adalah alat skrining, bukan diagnosis.";
  } else {
    category = "Obesitas";
    advice = "Pertimbangkan evaluasi lebih lanjut bersama tenaga kesehatan.";
  }

  setText("bmiValue", formatNumber(bmi, 2));
  setText("bmiCategory", category);
  setText("bmiAdvice", advice);
}

// Rumus BMR Mifflin-St Jeor.
function calculateBmr() {
  const age = readNumber("bmrAge");
  const weight = readNumber("bmrWeight");
  const height = readNumber("bmrHeight");
  const sex = byId("bmrSex").value;

  if (!(age > 0) || !(weight > 0) || !(height > 0)) {
    setText("bmrValue", "Periksa input");
    return;
  }

  // Pria: +5, wanita: -161 pada rumus Mifflin-St Jeor.
  const offset = sex === "male" ? 5 : -161;
  const bmr = (10 * weight) + (6.25 * height) - (5 * age) + offset;
  setText("bmrValue", `${formatNumber(bmr, 0)} kkal`);
}

// Menghitung rentang berat berdasarkan BMI 18,5 sampai 24,9.
function calculateIdealWeight() {
  const height = readNumber("idealHeight");
  if (!(height > 0)) {
    setText("idealValue", "Tinggi tidak valid");
    return;
  }

  const heightMeter = height / 100;
  const lower = 18.5 * heightMeter * heightMeter;
  const upper = 24.9 * heightMeter * heightMeter;
  setText("idealValue", `${formatNumber(lower, 1)} – ${formatNumber(upper, 1)} kg`);
}

// Menghubungkan tombol kesehatan.
byId("calculateBmi").addEventListener("click", calculateBmi);
byId("calculateBmr").addEventListener("click", calculateBmr);
byId("calculateIdeal").addEventListener("click", calculateIdealWeight);

/* ================================================================
   BAGIAN 8 — KALKULATOR WAKTU DAN TANGGAL
   ================================================================ */

// Mengubah jam HH:MM menjadi total menit sejak tengah malam.
function timeToMinutes(timeText) {
  const [hours, minutes] = timeText.split(":").map(Number);
  return (hours * 60) + minutes;
}

// Menghitung selisih dua jam, termasuk pilihan melewati tengah malam.
function calculateDuration() {
  const start = byId("startTime").value;
  const end = byId("endTime").value;

  if (!start || !end) {
    setText("durationValue", "Pilih kedua waktu");
    return;
  }

  let difference = timeToMinutes(end) - timeToMinutes(start);
  if (byId("nextDay").checked && difference < 0) difference += 24 * 60;

  if (difference < 0) {
    setText("durationValue", "Aktifkan opsi hari berikutnya");
    return;
  }

  const hours = Math.floor(difference / 60);
  const minutes = difference % 60;
  setText("durationValue", `${hours} jam ${minutes} menit`);
}

// Selisih tanggal dihitung berdasarkan UTC agar tidak terganggu DST.
function calculateDateDifference() {
  const start = byId("dateStart").value;
  const end = byId("dateEnd").value;
  if (!start || !end) {
    setText("dateDiffValue", "Pilih kedua tanggal");
    return;
  }

  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  const days = Math.abs(Math.round((endDate - startDate) / 86400000));
  setText("dateDiffValue", `${formatNumber(days, 0)} hari`);
}

// Menghitung usia lengkap berdasarkan ulang tahun terakhir.
function calculateAge() {
  const birthValue = byId("birthDate").value;
  if (!birthValue) {
    setText("ageValue", "Pilih tanggal lahir");
    return;
  }

  const birth = new Date(`${birthValue}T00:00:00`);
  const today = new Date();

  if (birth > today) {
    setText("ageValue", "Tanggal lahir belum terjadi");
    return;
  }

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    // Hari pada bulan sebelumnya.
    const daysInPreviousMonth = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    days += daysInPreviousMonth;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  setText("ageValue", `${years} tahun, ${months} bulan, ${days} hari`);
}

// Event tombol kalkulator waktu.
byId("calculateDuration").addEventListener("click", calculateDuration);
byId("calculateDateDiff").addEventListener("click", calculateDateDifference);
byId("calculateAge").addEventListener("click", calculateAge);

/* ================================================================
   BAGIAN 9 — KALKULATOR KEUANGAN
   Semua nilai merupakan simulasi matematis, bukan penawaran produk.
   ================================================================ */

// Rumus bunga majemuk: A = P(1 + r/n)^(n*t).
function calculateCompoundInterest() {
  const principal = readNumber("principal");
  const annualRate = readNumber("interestRate") / 100;
  const years = readNumber("years");
  const frequency = readNumber("compoundFreq");

  if (principal < 0 || years < 0 || !Number.isFinite(annualRate)) {
    setText("compoundValue", "Periksa input");
    return;
  }

  const finalAmount = principal * Math.pow(1 + annualRate / frequency, frequency * years);
  const gain = finalAmount - principal;

  setText("compoundValue", formatRupiah(finalAmount));
  setText("compoundGain", `Pertumbuhan ${formatRupiah(gain)}`);
}

// Cicilan anuitas: PMT = P*i / (1 - (1+i)^-n).
function calculateLoanPayment() {
  const principal = readNumber("loanAmount");
  const annualRate = readNumber("loanRate") / 100;
  const years = readNumber("loanYears");
  const months = years * 12;

  if (!(principal >= 0) || !(years > 0) || !Number.isFinite(annualRate) || annualRate < 0) {
    setText("loanValue", "Periksa input");
    return;
  }

  const monthlyRate = annualRate / 12;
  let monthlyPayment;

  // Saat bunga nol, pokok dibagi rata ke seluruh bulan.
  if (monthlyRate === 0) monthlyPayment = principal / months;
  else monthlyPayment = principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));

  const totalPayment = monthlyPayment * months;
  setText("loanValue", formatRupiah(monthlyPayment));
  setText("loanTotal", `Total pembayaran: ${formatRupiah(totalPayment)} · Bunga: ${formatRupiah(totalPayment - principal)}`);
}

// Event tombol keuangan.
byId("calculateCompound").addEventListener("click", calculateCompoundInterest);
byId("calculateLoan").addEventListener("click", calculateLoanPayment);

/* ================================================================
   BAGIAN 10 — INISIALISASI APLIKASI
   Semua nilai awal dipasang setelah struktur halaman tersedia.
   ================================================================ */

// Menampilkan tanggal lokal pada bagian header.
setText("todayLabel", new Intl.DateTimeFormat("id-ID", {
  weekday: "short", day: "2-digit", month: "short", year: "numeric"
}).format(new Date()));

// Isi tanggal default untuk kalkulator tanggal.
const todayValue = localDateString();
byId("dateStart").value = todayValue;
byId("dateEnd").value = todayValue;
byId("birthDate").max = todayValue;
byId("ageAsOf").value = new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "long", year: "numeric"
}).format(new Date());

// Jalankan fungsi awal supaya hasil default langsung terlihat.
initializeConverter();
calculateBmi();
calculateBmr();
calculateIdealWeight();
calculateDuration();
calculateDateDifference();
calculateCompoundInterest();
calculateLoanPayment();
updateBasicDisplay();
updateScientificDisplay();
renderHistory();

/* ================================================================
   SELESAI
   Catatan pengembangan:
   - Aplikasi ini berjalan langsung di browser.
   - Tidak memerlukan server atau database untuk fitur dasar.
   - Tema disimpan menggunakan localStorage browser.
   - Riwayat hitung hanya berada di memori selama halaman terbuka.
   - Untuk penggunaan produksi, lakukan pengujian rumus dan aksesibilitas
     lebih lanjut serta pertimbangkan penyimpanan riwayat yang persisten.
   ================================================================ */
