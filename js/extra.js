"use strict";
{
// Isi dengan alamat akun Anda
const SOSMED={Instagram:"",TikTok:"",YouTube:"",Facebook:"",WhatsApp:""};
const IC={Instagram:"M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zM12 8a4 4 0 100 8 4 4 0 000-8zM17.5 6.5h.01",TikTok:"M14 3v12a4 4 0 11-4-4M14 3c.5 3 2.5 5 6 5",YouTube:"M3 7q9-3 18 0 1 5 0 10-9 3-18 0-1-5 0-10zM10 9l5 3-5 3z",Facebook:"M15 3h-2a4 4 0 00-4 4v14M6 12h8",WhatsApp:"M3 21l1.5-5A9 9 0 118 19.500zM9 8c0 4 3 7 7 7l1-2-3-1-1 1-2-2 1-1-1-3z"};
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let log=load("revcalLog",[]),reviews=load("revcalReview",[]);KEYS.push("revcalLog","revcalReview");
main.addEventListener("change",e=>{const c=cards.find(c=>c.el.contains(e.target));if(!c)return;
  log=[{n:c.name,t:new Date().toLocaleString("id-ID")},...log.filter(x=>x.n!==c.name)].slice(0,8);save("revcalLog",log);
  if(!used.includes(c.name)){used.push(c.name);save("revcalUsed",used)}});

// Formula Library
const F={"Body Mass Index (BMI)":"BMI = berat (kg) ÷ tinggi (m)²","Estimasi BMR":"Mifflin-St Jeor: 10×berat + 6,25×tinggi − 5×usia + 5 (pria) atau − 161 (wanita)","Berat badan referensi":"Perkiraan dari tinggi badan","Kalkulator durasi waktu":"Durasi = jam selesai − jam mulai","Selisih tanggal":"Hari = tanggal akhir − tanggal awal","Kalkulator umur":"Umur = hari ini − tanggal lahir","Bunga majemuk":"A = P(1 + r/n)^(nt)","Simulasi cicilan":"C = P·r ÷ (1 − (1+r)^−n)","Tabel amortisasi":"Bunga = sisa × r; pokok = cicilan − bunga","Persentase":"Hasil = persen ÷ 100 × nilai","Diskon dan pajak":"Akhir = harga × (1 − diskon) × (1 + pajak)","Bagi tagihan":"Per orang = total ÷ jumlah orang","Zakat maal":"Zakat = 2,5% × harta yang mencapai nisab dan haul","Hukum Ohm":"V = I × R","Energi dan momentum":"Ek = ½mv²; Ep = mgh; p = mv","PPI layar":"PPI = √(lebar² + tinggi²) ÷ diagonal","Waktu unduh":"Waktu = ukuran data ÷ kecepatan","Waktu tempuh":"t = jarak ÷ kecepatan","Persamaan kuadrat ax² + bx + c = 0":"x = (−b ± √(b² − 4ac)) ÷ 2a","FPB dan KPK":"KPK = a × b ÷ FPB","Permutasi dan kombinasi":"nPr = n!/(n−r)!; nCr = n!/(r!(n−r)!)","Titik impas (BEP)":"BEP = biaya tetap ÷ (harga − biaya variabel)","HPP per unit":"HPP = total biaya produksi ÷ jumlah unit","Matriks 2×2":"det = ad − bc","Zona detak jantung":"Maksimum ≈ 220 − usia","Pace lari":"Pace = waktu ÷ jarak"};
const lib=byId("view-lib").lastElementChild;lib.className="lib";
const drawLib=()=>{lib.innerHTML="";[...new Set(cards.map(c=>c.view))].forEach(v=>{add(lib,`<h3 class="lib-head">${esc(pageNames[v])}</h3>`);
  cards.filter(c=>c.view===v).forEach(c=>{const note=c.el.querySelector(".info p")?.textContent||"",mean=(typeof INFO!=="undefined"&&INFO[c.name]?.[0])||`Alat ${pageNames[v].toLowerCase()} untuk menghitung ${c.name.toLowerCase()}.`,rumus=F[c.name]||(note.includes("Contoh:")?"":note)||c.el.querySelector(":scope>small")?.textContent||"Dihitung langsung dari isian pada alatnya.";
    const ic=c.el.querySelector(".tool-title .ms"),el=add(lib,`<article class="panel lib-card"><div class="lib-top"><span class="lib-ic">${ic?ic.outerHTML:icon(v)}</span><strong>${esc(c.name)}</strong></div><p>${esc(mean)}</p><code>${esc(rumus)}</code><button type="button">Buka alat</button></article>`);
    el.querySelector("button").onclick=()=>jump(c)})})};

// Rating dan masukan
P.rate="M12 3l3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z";pageNames.rate="Rating & Dukungan";
add(nav,`<button class="nav-item" data-view="rate"><span class="nav-icon">${icon("rate")}</span><span>Rating & Dukungan</span></button>`).onclick=()=>openView("rate");
const rv=add(main,`<section class="view" id="view-rate"><div class="intro-row"><div><h2>Rating & Dukungan</h2><p>Ceritakan apa yang perlu ditingkatkan atau masalah yang Anda temui.</p></div></div><div class="rate-grid"><div class="panel box"><div class="stars">${[1,2,3,4,5].map(n=>`<button type="button" aria-label="${n} bintang">★</button>`).join("")}</div><label>Nama pengguna<input id="rName" maxlength="40"></label><label>Jenis masukan<select id="rType"><option>Dukungan</option><option>Perlu ditingkatkan</option><option>Ada masalah</option></select></label><label>Alasan atau penjelasan<textarea id="rText" rows="4" maxlength="500"></textarea></label><button type="button" class="primary-button" id="rSave">Simpan ulasan</button><button type="button" class="ghost2" id="rSend">Kirim lewat WhatsApp</button><p id="rMsg" aria-live="polite"></p><small>Ulasan tersimpan di browser ini saja. Untuk mengirimnya, pakai tombol WhatsApp.</small></div><div class="panel box"><h3>Ulasan Anda</h3><div id="rList"></div></div></div></section>`,foot);
let star=0;const sb=[...rv.querySelectorAll(".stars button")];
sb.forEach((b,i)=>b.onclick=()=>{star=i+1;sb.forEach((s,j)=>s.classList.toggle("on",j<=i))});
const form=()=>{const n=byId("rName").value.trim(),t=byId("rText").value.trim();if(!star||!n||!t){byId("rMsg").textContent="Pilih bintang, lalu isi nama dan alasan.";return null}return {n,t,s:star,k:byId("rType").value}};
const drawRev=()=>byId("rList").innerHTML=reviews.map(r=>`<p><b>${esc(r.n)}</b> <span class="gold">${"★".repeat(Math.min(5,Math.max(1,+r.s||1)))}</span><br><small>${esc(r.k)}</small><br>${esc(r.t)}</p>`).join("")||"<p>Belum ada ulasan. Beri bintang pertama Anda.</p>";
byId("rSave").onclick=()=>{const r=form();if(!r)return;reviews=[r,...reviews].slice(0,20);save("revcalReview",reviews);byId("rText").value="";byId("rMsg").textContent="Ulasan tersimpan. Terima kasih.";drawRev()};
byId("rSend").onclick=()=>{const r=form();if(r)open("https://wa.me/?text="+encodeURIComponent(`Ulasan RevCal (${r.s}/5) dari ${r.n}\n${r.k}: ${r.t}`),"_blank","noopener")};drawRev();

// Pencarian sesuai kebutuhan
const KEY=[[/Bangun/,"luas tanah bangunan keliling volume"],[/cicilan|amortisasi|pinjaman/i,"kredit rumah kpr kendaraan motor mobil angsuran utang"],[/BMI|Berat badan/,"gemuk kurus ideal diet"],[/beton|Cat dan|keramik/i,"semen pasir kerikil bata bangun renovasi lantai dinding"],[/Bunga|tabungan|darurat|ROI/i,"bunga tabungan investasi nabung uang"],[/Persentase|Diskon/,"persen potongan belanja promo"],[/tempuh|bahan bakar|perjalanan/i,"kecepatan kendaraan bensin mudik jarak"],[/TDEE|BMR/,"kalori diet makan"],[/Untung|BEP|HPP|EOQ/,"usaha jualan bisnis laba modal dagang"],[/listrik|Ohm/i,"tagihan pln watt"],[/IPK|Statistik/,"nilai rata sekolah kuliah"]];
const terms=c=>(c.name+" "+pageNames[c.view]+" "+KEY.filter(k=>k[0].test(c.name)).map(k=>k[1]).join(" ")).toLowerCase();
const find=()=>{const w=q.value.toLowerCase().split(/\s+/).filter(x=>x&&!/^(hitung|menghitung|saya|mau|ingin|cari|berapa|cara|untuk|kebutuhan)$/.test(x));res.innerHTML="";
  if(!q.value){["luas tanah","cicilan rumah","semen","BMI","bunga tabungan"].forEach(s=>{const b=add(res,"<button></button>");b.textContent="Coba: "+s;b.onmousedown=e=>{e.preventDefault();q.value=s;find()}});return}
  const hit=index.map(c=>[c,w.filter(x=>terms(c).includes(x)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,8);
  hit.forEach(([c])=>{const b=add(res,"<button></button>");b.textContent=`${c.name} (${pageNames[c.view]})`;b.onclick=()=>{q.value="";res.innerHTML="";jump(c)}});
  if(!hit.length)res.innerHTML="<button type='button'>Tidak ditemukan. Coba kata lain, misalnya “cicilan”.</button>"};
q.oninput=q.onfocus=find;q.onblur=()=>setTimeout(()=>res.innerHTML="",200);q.placeholder="Butuh hitung apa?";

// Footer
const ft=add(main,`<footer class="foot"><div><strong>RevCal</strong><p>Calculate anything. Understand everything.</p></div><nav><b>Jelajahi</b>${["dash","lib","rate","set"].map(v=>`<button type="button" data-go="${v}">${esc(pageNames[v])}</button>`).join("")}</nav><div><b>Dukung kami di media sosial</b><div class="soc">${Object.keys(SOSMED).map(k=>`<button type="button" data-s="${k}" aria-label="${k}" title="${k}"><svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg></button>`).join("")}</div><small id="socMsg" aria-live="polite"></small></div></footer>`);
ft.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>openView(b.dataset.go));
ft.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{const u=SOSMED[b.dataset.s];if(u)open(u,"_blank","noopener");else byId("socMsg").textContent=`Akun ${b.dataset.s} segera hadir.`});

// Sidebar bawah dan Pengaturan
add(document.querySelector(".sidebar-bottom"),`<div class="tip"><b>Tips</b><p>Ketik kebutuhan Anda di pencarian, misalnya “semen”.</p><button type="button">Beri rating ★</button></div>`,document.querySelector(".sidebar-footer")).querySelector("button").onclick=()=>openView("rate");
const info=add(byId("view-set"),`<div class="rate-grid"></div>`);
const drawSet=()=>info.innerHTML=`<div class="panel box"><h3>Data Anda</h3><p>${fav.length} favorit<br>${used.length} alat dicoba<br>${calculationHistory.length} riwayat hitung<br>${reviews.length} ulasan</p></div><div class="panel box"><h3>Tentang dan privasi</h3><p>RevCal menyimpan data di browser ini, tanpa akun. Menghapus data browser akan menghapusnya, jadi cadangkan secara berkala.</p></div>`;

// Beranda: teks berjalan, grafik, daftar yang sudah dicoba
const WORDS=["cicilan rumah","kebutuhan semen","BMI dan kalori","bunga tabungan","luas tanah"];let t=0;
setInterval(()=>{const el=byId("typed");if(!el)return;t++;const w=WORDS[Math.floor(t/26)%WORDS.length];el.textContent=matchMedia("(prefers-reduced-motion:reduce)").matches?w:w.slice(0,t%26)},110);
const prev=renderDash;
renderDash=()=>{prev();const g=dash.firstElementChild;
  add(g.querySelector(".welcome"),`<p class="type">Hari ini mau hitung <span id="typed"></span></p>`,g.querySelector(".welcome .lead"));
  const views=[...new Set(cards.map(c=>c.view))],all=views.map(v=>cards.filter(c=>c.view===v).length),tried=views.map(v=>cards.filter(c=>c.view===v&&used.includes(c.name)).length),max=Math.max(...all);
  const path=a=>"M0,180 "+a.map((v,i)=>`L${(i+.5)*600/a.length},${175-v/max*155}`).join(" ")+" L600,180Z";
  const chart=g.querySelector(".mountain").parentElement;chart.classList.add("full");
  chart.innerHTML=`<h3>Riwayat aktivitas</h3><small>Gunung pudar: alat tersedia per kategori. Gunung emas: yang sudah Anda coba.</small><div class="chart-scroll"><div><svg class="mountain" viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Alat tersedia dan dicoba per kategori"><path d="${path(all)}" fill="var(--gold)" opacity=".22"/><path d="${path(tried)}" fill="var(--gold)" opacity=".85" stroke="var(--gold)"/></svg><div class="axis">${views.map((v,i)=>`<span>${esc(pageNames[v].split(" ")[0])}<br><b>${tried[i]}/${all[i]}</b></span>`).join("")}</div></div></div><div class="log">${log.map(x=>`<p>${esc(x.n)}<small>${esc(x.t)}</small></p>`).join("")||"<p>Riwayat muncul di sini setelah Anda mengisi salah satu alat.</p>"}</div>`;
  const done=g.querySelector(".donut").parentElement;done.classList.add("full");
  const names=cards.filter(c=>used.includes(c.name));
  const box=add(done,`<div class="chips">${names.length?"":"<p>Belum ada alat yang dicoba. Pilih satu di Akses cepat.</p>"}</div>`);
  add(done,`<p>${names.length} dari ${cards.length} alat sudah dicoba:</p>`,box);
  names.forEach(c=>{const b=add(box,`<button type="button">✓ ${esc(c.name)}</button>`);b.onclick=()=>jump(c)});
  byId("dFav").parentElement.classList.add("w2");byId("dQuick").parentElement.classList.add("full");
};
const base=openView;openView=v=>{base(v);if(v==="lib")drawLib();if(v==="set")drawSet()};
openView("dash");
}
