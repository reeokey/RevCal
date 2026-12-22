"use strict";
// Fitur baru
const card=(view,title,body)=>{const c=add(byId("view-"+view).querySelector(".health-grid"),`<section class="panel tool-panel full-span"><div class="tool-title"><h3>${title}</h3></div>${body}</section>`);const item={el:c,name:title,view};cards.push(item);index.push(item);return c};
const field=(l,t="number")=>`<div class="field-group"><label>${l}<input type="${t}" step="any" placeholder="0"></label></div>`;
const fx=(e,x)=>calculateScientific(e.replace(/\bx\b/g,`(${x.toFixed(10)})`));
const gr=card("edu","Grafik fungsi dan kalkulus",field("f(x), contoh x^2-4","text")+field("Batas bawah a")+field("Batas atas b")+`<div class="metric-result"><strong>0</strong></div><canvas width="600" height="280"></canvas>`);
gr.addEventListener("input",()=>{
  const [e,a,b]=[...gr.querySelectorAll("input")].map(i=>i.value),out=gr.querySelector("strong"),cv=gr.querySelector("canvas"),g=cv.getContext("2d");g.clearRect(0,0,600,280);out.textContent="0";
  if(!e||a===""||b==="")return;
  try{const lo=+a,hi=+b,n=600,h=(hi-lo)/n;if(!(hi>lo))throw Error("b harus lebih besar dari a");
    const y=[...Array(n+1)].map((_,i)=>fx(e,lo+i*h));let s=y[0]+y[n];for(let i=1;i<n;i++)s+=y[i]*(i%2?4:2);
    const d=(fx(e,lo+1e-5)-fx(e,lo-1e-5))/2e-5,min=Math.min(0,...y),max=Math.max(0,...y),py=v=>270-(v-min)/(max-min||1)*260;
    g.strokeStyle="#8884";g.beginPath();g.moveTo(0,py(0));g.lineTo(600,py(0));g.stroke();
    g.strokeStyle="#cdb06a";g.lineWidth=2.5;g.beginPath();y.forEach((v,i)=>g[i?"lineTo":"moveTo"](i,py(v)));g.stroke();g.lineWidth=1;g.lineTo(600,py(0));g.lineTo(0,py(0));g.fillStyle="#cdb06a55";g.fill();
    out.textContent=`Integral a→b ≈ ${f(s*h/3,5)}\nTurunan di a ≈ ${f(d,5)}`;
  }catch{out.textContent="Periksa fungsi dan batas (pakai * untuk kali)"}
});
const mx=card("edu","Matriks 2×2",["a","b","c","d"].map(l=>field(l)).join("")+`<div class="metric-result"><strong>0</strong></div>`);
mx.addEventListener("input",()=>{const v=[...mx.querySelectorAll("input")].map(i=>i.value),o=mx.querySelector("strong");if(v.includes("")){o.textContent="0";return}const [a,b,c,d]=v.map(Number),D=a*d-b*c;o.textContent=`Determinan ${f(D)}\n`+(D?`Invers baris 1: ${f(d/D)} , ${f(-b/D)}\nInvers baris 2: ${f(-c/D)} , ${f(a/D)}`:"Tidak punya invers")});
const am=card("finance","Tabel amortisasi",field("Pokok pinjaman (Rp)")+field("Bunga per tahun (%)")+field("Tenor (bulan)")+`<div class="metric-result"><strong>0</strong></div><div class="scroll"></div>`);
am.addEventListener("input",()=>{const v=[...am.querySelectorAll("input")].map(i=>i.value),o=am.querySelector("strong"),t=am.querySelector(".scroll");let [p,r,n]=v.map(Number);t.innerHTML="";o.textContent="0";
  if(v.includes("")||!(p>0&&r>=0&&Number.isInteger(n)&&n>0&&n<=480))return;r/=1200;const c=r?p*r/(1-(1+r)**-n):p/n;o.textContent=`Cicilan ${formatRupiah(c)} per bulan`;
  let rows="<tr><th>Bulan</th><th>Bunga</th><th>Pokok</th><th>Sisa</th></tr>";for(let i=1;i<=n;i++){const b=p*r,k=c-b;p-=k;rows+=`<tr><td>${i}</td><td>${formatRupiah(b)}</td><td>${formatRupiah(k)}</td><td>${formatRupiah(Math.max(0,p))}</td></tr>`}t.innerHTML=`<table>${rows}</table>`});
// Pengertian dan contoh: [arti, isian contoh]
const INFO={
"Konversi satuan":["Mengubah nilai dari satu satuan ke satuan lain.",[null,5]],
"Body Mass Index (BMI)":["Perbandingan berat dan tinggi untuk skrining status berat badan.",[65,170]],
"Estimasi BMR":["Energi minimum yang dipakai tubuh saat istirahat.",[null,25,65,170]],
"Berat badan referensi":["Perkiraan berat acuan menurut tinggi badan.",[170]],
"Kalkulator durasi waktu":["Lama waktu antara dua jam.",["08:00","17:30"]],
"Selisih tanggal":["Jarak hari antara dua tanggal.",["2026-01-01","2026-12-31"]],
"Kalkulator umur":["Usia berdasarkan tanggal lahir sampai hari ini.",["2000-05-17"]],
"Bunga majemuk":["Bunga yang ikut berbunga pada periode berikutnya.",[10000000,5,5]],
"Simulasi cicilan":["Perkiraan angsuran pinjaman per bulan.",[50000000,8,5]],
"Durasi lengkap":["Selisih dua waktu dalam hari, jam, menit, detik.",["2026-12-01T08:00","2026-12-03T17:30"]],
"Jumlahkan durasi":["Menjumlahkan beberapa lama waktu.",["1:30\n2:45:30"]],
"Tambah atau kurang hari":["Mencari tanggal setelah atau sebelum sejumlah hari.",["2026-12-01",30]],
"Hari kerja (Senin–Jumat)":["Banyaknya hari Senin sampai Jumat dalam rentang tanggal.",["2026-12-01","2026-12-31"]],
"Jam kerja dan upah":["Jam kerja bersih dikali upah per jam.",["08:00","17:00",60,25000]],
"Waktu tempuh":["Lama perjalanan = jarak dibagi kecepatan.",[120,60]],
"Diskon dan pajak":["Harga akhir setelah potongan lalu pajak.",[200000,25,11]],
"Persentase":["Bagian per seratus dari suatu nilai.",[25,200]],
"Bagi tagihan":["Membagi total beserta tip secara rata.",[350000,10,4]],
"Bangun datar dan ruang":["Ukuran luas, keliling, atau volume suatu bentuk.",[null,7,5,3]],
"Statistik data":["Ringkasan pusat dan sebaran data.",["70 80 85 90 80"]],
"Basis bilangan":["Penulisan angka dalam sistem 2, 8, 10, atau 16.",["255"]],
"Untung rugi dan margin":["Margin dihitung dari harga jual, markup dari modal.",[80000,100000]],
"Target tabungan":["Lama menabung sampai target tercapai.",[12000000,2000000,500000]],
"Zakat maal":["Zakat 2,5% atas harta yang mencapai nisab; harga emas contoh saja.",[200000000,1500000]],
"Biaya listrik":["Pemakaian kWh dikali tarif.",[350,8,1444.7]],
"Biaya bahan bakar":["Liter yang dibutuhkan dikali harga.",[100,40,10000]],
"Kebutuhan keramik":["Jumlah keping untuk menutup lantai.",[4,3,40,10]],
"Nilai rata-rata dan IPK":["Rata-rata nilai yang dibobot SKS.",["4 3\n3 2\n3.5 3"]],
"Persamaan kuadrat ax² + bx + c = 0":["Mencari akar persamaan berpangkat dua.",[1,-5,6]],
"FPB dan KPK":["Faktor persekutuan terbesar dan kelipatan persekutuan terkecil.",[24,36]],
"Perbandingan senilai":["Dua besaran yang naik dengan rasio tetap.",[2,10000,5]],
"TDEE, kalori, dan makro":["Perkiraan energi harian total.",[1600,null]],
"Zona detak jantung":["Rentang detak saat berolahraga.",[25]],
"Pace lari":["Waktu tempuh untuk setiap kilometer.",[5,30]],
"Titik impas (BEP)":["Jumlah penjualan saat tidak untung dan tidak rugi.",[5000000,25000,15000]],
"HPP per unit":["Biaya produksi untuk satu barang.",[3000000,1500000,500000,500]],
"Material beton 1:2:3":["Perkiraan semen, pasir, dan kerikil.",[4,3,0.1]],
"Cat dan bata":["Perkiraan bahan dinding.",[30,10,2]],
"Hukum Ohm":["Hubungan tegangan, arus, dan hambatan.",[12,6]],
"Energi dan momentum":["Energi karena gerak dan ketinggian, serta momentum.",[10,5,2]],
"Waktu unduh":["Perkiraan lama mengunduh berkas.",[2,50]],
"PPI layar":["Kerapatan piksel per inci.",[1920,1080,24]],
"Subnet IPv4":["Pembagian jaringan berdasarkan prefix.",["192.168.1.10",24]],
"Permutasi dan kombinasi":["Banyak susunan (urutan penting) dan pilihan (urutan bebas).",[5,2]],
"Sistem persamaan 2 variabel":["Mencari x dan y dari dua persamaan.",[2,1,5,1,-1,1]],
"Grafik fungsi dan kalkulus":["Turunan adalah laju perubahan; integral adalah luas bertanda di bawah kurva.",["x^2-4","-3","3"]],
"Matriks 2×2":["Susunan angka dua baris dua kolom.",[1,2,3,4]],
"Tabel amortisasi":["Rincian bunga, pokok, dan sisa pinjaman tiap bulan.",[12000000,12,12]]};
const OUT="strong,#ageValue,#bmiValue,#bmiCategory,#bmiAdvice,#bmrValue,#compoundGain,#compoundValue,#conversionDetail,#conversionResult,#dateDiffValue,#durationValue,#idealValue,#loanTotal,#loanValue";
document.querySelectorAll(".view .tool-panel").forEach(p=>{
  const title=p.querySelector("h3")?.textContent||(p.closest("#view-converter")?"Konversi satuan":"");
  const all=[...p.querySelectorAll("input,textarea,select")].filter(e=>!e.disabled&&e.type!=="checkbox");
  const typed=all.filter(e=>e.tagName!=="SELECT");
  if(!INFO[title]||!typed.length)return;
  const zero=()=>{if(typed.some(e=>e.value===""))p.querySelectorAll(OUT).forEach(o=>o.textContent="0")};
  const clear=()=>{typed.forEach(e=>{e.value="";e.placeholder="0"});zero()};
  ["input","change","click"].forEach(t=>p.addEventListener(t,zero));
  const [text,example]=INFO[title];
  const box=add(p,`<details class="info"><summary>Pengertian dan contoh</summary><p></p><button type="button">Coba contoh</button><button type="button">Kosongkan</button></details>`);
  box.querySelector("p").textContent=`${text} Contoh: ${example.map((v,i)=>v===null?null:`${all[i].closest("label")?.firstChild.textContent.trim()||all[i].closest(".field-group")?.querySelector("label")?.textContent.trim()||"nilai"} = ${String(v).replace(/\n/g,", ")}`).filter(Boolean).join("; ")}.`;
  const [tryIt,wipe]=box.querySelectorAll("button");
  tryIt.onclick=()=>{example.forEach((v,i)=>{if(v!==null)all[i].value=v});all.forEach(e=>e.dispatchEvent(new Event("input",{bubbles:true})));p.querySelector('[id^="calculate"]')?.click()};
  wipe.onclick=()=>{clear();typed.forEach(e=>e.dispatchEvent(new Event("input",{bubbles:true})))};clear();
});
try{if(!localStorage.getItem("revcalLux")){applyTheme("dark");localStorage.setItem("revcalLux","1")}}catch{}
openView("dash");
