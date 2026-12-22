"use strict";
{
P.lib=P.scientific;
document.querySelector(".brand-mark").innerHTML='<svg viewBox="0 0 24 24" aria-label="Logo sigma RevCal"><path d="M18 7V4H6l7 8-7 8h12v-3"/></svg>';
const libIcon=nav.querySelector('[data-view="lib"] .nav-icon');if(libIcon)libIcon.innerHTML=icon("lib");

// Grafik gunung: puncak = nilai
const mountain=(vals,title)=>{const max=Math.max(1,...vals),n=vals.length;
  const pts=vals.map((v,i)=>[n>1?i*600/(n-1):300,170-v/max*150]);
  const line=pts.map(p=>p.join(",")).join(" L");
  return `<svg class="mountain" viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="${title}"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold)" stop-opacity=".75"/><stop offset="1" stop-color="var(--gold)" stop-opacity=".04"/></linearGradient></defs><path fill="url(#mg)" d="M0,180 L${line} L600,180Z"/><path class="ridge" d="M${line}"/></svg>`};

const rp=n=>formatRupiah(n),gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const ok=(c,m="Periksa isian")=>{if(!c)throw Error(m)};
const nums=s=>s.split(/[\s;,]+/).filter(Boolean).map(Number);
const pay=(p,r,n)=>r?p*r/(1-(1+r)**-n):p/n;
// [halaman, judul, [[label, tipe, contoh]], hitung, rumus]
const PRO=[
["edu","Pecahan",[["Pecahan pertama (a/b)","text","3/4"],["Operasi",["+","−","×","÷"],"+"],["Pecahan kedua (c/d)","text","1/6"]],(x,o,y)=>{const [a,b]=x.split("/").map(Number),[c,d]=y.split("/").map(Number);ok([a,b,c,d].every(Number.isInteger)&&b&&d,"Tulis seperti 3/4");let [n,m]=o==="+"?[a*d+c*b,b*d]:o==="−"?[a*d-c*b,b*d]:o==="×"?[a*c,b*d]:[a*d,b*c];ok(m,"Tidak bisa dibagi nol");const g=gcd(n,m)*Math.sign(m);return `${n/g}/${m/g}\nDesimal: ${f(n/m,6)}`},"Samakan penyebut, lalu sederhanakan dengan FPB."],
["edu","Bilangan prima dan faktorisasi",[["Bilangan bulat (2 sampai 1 triliun)","number",360]],v=>{let n=+v;ok(Number.isInteger(n)&&n>=2&&n<=1e12);const out=[];for(let i=2;i*i<=n;i++)while(n%i===0){out.push(i);n/=i}if(n>1)out.push(n);return out.length===1?"Bilangan prima":`Faktor prima: ${out.join(" × ")}`},"Pembagian berulang sampai akar bilangan."],
["stat","Regresi linear dan korelasi",[["Data x (pisahkan spasi)","text","1 2 3 4 5"],["Data y","text","2 4 5 4 6"]],(a,b)=>{const x=nums(a),y=nums(b),n=x.length;ok(n>1&&n===y.length&&[...x,...y].every(Number.isFinite),"Jumlah x dan y harus sama, minimal 2");const mx=x.reduce((s,v)=>s+v)/n,my=y.reduce((s,v)=>s+v)/n;let xy=0,xx=0,yy=0;x.forEach((v,i)=>{xy+=(v-mx)*(y[i]-my);xx+=(v-mx)**2;yy+=(y[i]-my)**2});ok(xx,"Nilai x tidak boleh sama semua");const m=xy/xx;return `y = ${f(m)}x + ${f(my-m*mx)}\nr = ${yy?f(xy/Math.sqrt(xx*yy)):"tidak terdefinisi"}`},"Metode kuadrat terkecil dan korelasi Pearson."],
["finance","ROI dan CAGR",[["Modal awal (Rp)","number",10000000],["Nilai akhir (Rp)","number",16000000],["Lama (tahun)","number",3]],(a,b,t)=>{ok(a>0&&b>=0&&t>0);return `ROI ${f((b-a)/a*100,2)}%\nCAGR ${f(((b/a)**(1/t)-1)*100,2)}% per tahun`},"ROI = (akhir − awal) / awal. CAGR = (akhir / awal)^(1/t) − 1. Bukan jaminan hasil."],
["finance","Anggaran 50/30/20",[["Penghasilan bersih per bulan (Rp)","number",6000000]],a=>{ok(a>0);return `Kebutuhan ${rp(a*.5)}\nKeinginan ${rp(a*.3)}\nTabungan ${rp(a*.2)}`},"Pedoman umum, sesuaikan dengan kondisi Anda."],
["finance","Dana darurat",[["Pengeluaran per bulan (Rp)","number",4000000],["Jumlah bulan cadangan","number",6],["Sudah terkumpul (Rp)","number",5000000]],(a,m,s)=>{ok(a>0&&m>0&&s>=0);return `Target ${rp(a*m)}\nKurang ${rp(Math.max(0,a*m-s))}`},"Target = pengeluaran × bulan."],
["finance","Perbandingan skenario pinjaman",[["Pokok pinjaman (Rp)","number",100000000],["Bunga per tahun (%)","number",9],["Tenor A (bulan)","number",36],["Tenor B (bulan)","number",60]],(p,r,a,b)=>{p=+p;r=r/1200;ok(p>0&&r>=0);return [["A",+a],["B",+b]].map(([k,n])=>{ok(Number.isInteger(n)&&n>0&&n<=480,"Tenor 1–480 bulan");const c=pay(p,r,n);return `${k}: ${rp(c)} per bulan, total bunga ${rp(c*n-p)}`}).join("\n")},"Anuitas dengan bunga tetap, tanpa biaya lain."],
["biz","EOQ (jumlah pesanan ekonomis)",[["Permintaan per tahun (unit)","number",12000],["Biaya per pesanan (Rp)","number",100000],["Biaya simpan per unit per tahun (Rp)","number",2400]],(d,s,h)=>{ok(d>0&&s>0&&h>0);const q=Math.sqrt(2*d*s/h);return `${f(q,0)} unit per pesanan\n${f(d/q,1)} kali pesan per tahun`},"EOQ = √(2DS / H)."],
["shop","Diskon bertingkat",[["Harga (Rp)","number",500000],["Diskon pertama (%)","number",50],["Diskon kedua (%)","number",20]],(h,a,b)=>{ok(h>=0&&a>=0&&a<=100&&b>=0&&b<=100);const x=h*(1-a/100)*(1-b/100);return `Bayar ${rp(x)}\nHemat ${rp(h-x)}`},"Diskon kedua dihitung dari harga setelah diskon pertama."],
["shop","Bandingkan harga per satuan",[["Harga A (Rp)","number",12000],["Isi A","number",500],["Harga B (Rp)","number",21000],["Isi B","number",1000]],(a,x,b,y)=>{ok(a>0&&b>0&&x>0&&y>0);const u=a/x,v=b/y;return `A ${rp(u)} per satuan\nB ${rp(v)} per satuan\n${u===v?"Sama":(u<v?"A":"B")+" lebih murah"}`},"Harga dibagi isi. Pakai satuan isi yang sama."],
["home","Patungan biaya perjalanan",[["Jarak (km)","number",300],["Konsumsi (km per liter)","number",12],["Harga BBM per liter (Rp)","number",10000],["Tol dan parkir (Rp)","number",150000],["Jumlah orang","number",4]],(j,k,h,t,o)=>{ok(j>0&&k>0&&h>=0&&t>=0&&Number.isInteger(+o)&&o>0);const total=j/k*h+ +t;return `Total ${rp(total)}\nPer orang ${rp(total/o)}`},"Total = jarak / konsumsi × harga + tol dan parkir."],
["time","Hitung mundur",[["Tanggal dan jam target","datetime-local","2027-01-01T00:00"]],t=>{let s=Math.floor((new Date(t)-Date.now())/1000);ok(Number.isFinite(s));if(s<=0)return "Waktu sudah lewat";return `${Math.floor(s/86400)} hari ${Math.floor(s%86400/3600)} jam ${Math.floor(s%3600/60)} menit`},"Selisih target dengan jam perangkat saat dihitung."],
["time","Konversi zona waktu",[["Waktu di perangkat ini","datetime-local","2026-12-22T09:00"],["Zona tujuan",["Asia/Jakarta","Asia/Makassar","Asia/Jayapura","Asia/Tokyo","Asia/Riyadh","Europe/London","America/New_York"],"Asia/Tokyo"]],(t,z)=>new Intl.DateTimeFormat("id-ID",{timeZone:z,dateStyle:"full",timeStyle:"short"}).format(new Date(t)),"Memakai basis data zona waktu peramban."]];

for(const [view,title,fields,fn,note] of PRO){
  const el=card(view,title,fields.map(([l,t])=>`<div class="field-group"><label>${l}${Array.isArray(t)?`<select>${t.map(o=>`<option>${o}</option>`).join("")}</select>`:`<input type="${t}" step="any" placeholder="0">`}</label></div>`).join("")+`<div class="metric-result"><strong>0</strong></div><details class="info"><summary>Rumus dan contoh</summary><p>${note}</p><button type="button">Coba contoh</button><button type="button">Salin hasil</button></details>`);
  const inp=[...el.querySelectorAll("input,select")],out=el.querySelector("strong"),[tryIt,copy]=el.querySelectorAll(".info button");
  const run=()=>{if(inp.some(e=>e.value==="")){out.textContent="0";return}try{out.textContent=fn(...inp.map(e=>e.value))}catch(e){out.textContent=e.message}};
  el.addEventListener("input",()=>{run();if(!used.includes(title)){used.push(title);save("revcalUsed",used)}});
  tryIt.onclick=()=>{inp.forEach((e,i)=>e.value=fields[i][2]);run()};
  copy.onclick=()=>navigator.clipboard?.writeText(out.textContent).then(()=>copy.textContent="Tersalin");
  const star=add(el.querySelector(".tool-title"),`<button class="fav" aria-label="Favorit">${fav.includes(title)?"★":"☆"}</button>`);
  star.onclick=()=>{fav=fav.includes(title)?fav.filter(n=>n!==title):[...fav,title];save("revcalFav",fav);star.textContent=fav.includes(title)?"★":"☆"};
  const ref=add(byId("view-lib").querySelector(".panel"),"<p><b></b><br><span></span></p>");ref.querySelector("b").textContent=title;ref.querySelector("span").textContent=note;
}

// Muncul per kartu saat digulir
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches||!("IntersectionObserver" in window);
const io=calm?null:new IntersectionObserver(list=>list.filter(e=>e.isIntersecting).forEach((e,i)=>{e.target.style.setProperty("--d",i*.09+"s");e.target.classList.add("in");io.unobserve(e.target)}),{threshold:0,rootMargin:"0px 0px -40px"});
const watch=()=>io&&document.querySelectorAll(".panel:not(.reveal),.hero:not(.reveal),.intro-row:not(.reveal)").forEach(el=>{el.classList.add("reveal");io.observe(el)});

const prevDash=renderDash;
renderDash=()=>{prevDash();
  const bars=dash.querySelector(".bars");
  if(bars){const vals=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return +daily[localDateString(d)]||0});bars.outerHTML=mountain(vals,"Aktivitas 14 hari: "+vals.join(", "))}
  watch();
};
watch();openView("dash");
}
