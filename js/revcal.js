"use strict";
const P={biz:"M3 8h18v12H3zM9 8V4h6v4",eng:"M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",phys:"M13 2 4 14h7l-1 8 9-12h-7z",tech:"M4 5h16v11H4zM2 20h20",lib:"M4 4h7v16H4zM13 4h7v16h-7z",set:"M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M10 14v6",home:"M3 11l9-8 9 8M5 10v11h14V10",edu:"M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",basic:"M5 3h14v18H5zM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h4",scientific:"M18 5H6l7 7-7 7h12",converter:"M4 8h15l-4-4M20 16H5l4 4",health:"M12 20 4 12c-4-5 4-11 8-5 4-6 12 0 8 5z",time:"M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2",finance:"M4 20V10M10 20V4M16 20v-7M22 20H2",shop:"M3 3h8l10 10-8 8L3 11zM8 8h.1",geo:"M12 3 2 21h20zM12 9v12",stat:"M3 17l6-6 4 4 8-9",prog:"M8 7l-5 5 5 5M16 7l5 5-5 5",watch:"M12 6a8 8 0 100 16 8 8 0 000-16zM9 2h6M12 10v4"};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const f=(n,d=4)=>formatNumber(n,d);
const need=(...v)=>{if(v.some(x=>!Number.isFinite(x)||x<0))throw Error("Isi angka yang valid")};
const hms=s=>{s=Math.round(Math.abs(s));return `${Math.floor(s/86400)} hari ${Math.floor(s%86400/3600)} jam ${Math.floor(s%3600/60)} menit ${s%60} detik`};
const utc=s=>{const d=new Date(s+"T00:00:00Z");if(isNaN(d))throw Error("Pilih tanggal");return d};
const today=localDateString();

// Kartu: [menu, judul, [[label, tipe/pilihan, nilai awal]], rumus]
const tools=[
["time","Durasi lengkap",[["Mulai","datetime-local",today+"T08:00"],["Selesai","datetime-local",today+"T17:30"]],(a,b)=>{const s=(new Date(b)-new Date(a))/1000;need(Math.abs(s));return `${hms(s)}\nTotal ${f(s/3600,2)} jam = ${f(s/60,0)} menit${s<0?"\n(Selesai lebih awal dari mulai)":""}`}],
["time","Jumlahkan durasi",[["Satu durasi per baris (jam:menit:detik)","area","1:30\n2:45:30"]],t=>{const s=t.trim().split(/\n+/).reduce((sum,l)=>{const p=l.split(":").map(Number);need(...p);return sum+p[0]*3600+(p[1]||0)*60+(p[2]||0)},0);return hms(s)}],
["time","Tambah atau kurang hari",[["Tanggal","date",today],["Jumlah hari (minus untuk mundur)","number",30]],(a,n)=>{const d=utc(a);d.setUTCDate(d.getUTCDate()+Number(n));return d.toLocaleDateString("id-ID",{dateStyle:"full",timeZone:"UTC"})}],
["time","Hari kerja (Senin–Jumat)",[["Dari","date",today],["Sampai","date",today]],(a,b)=>{let d=utc(a),e=utc(b),n=0;if(e<d||e-d>3.2e11)throw Error("Periksa rentang tanggal");for(;d<=e;d.setUTCDate(d.getUTCDate()+1))if(d.getUTCDay()%6)n++;return `${n} hari kerja\n(hari libur nasional belum dikurangi)`}],
["time","Jam kerja dan upah",[["Masuk","time","08:00"],["Pulang","time","17:00"],["Istirahat (menit)","number",60],["Upah per jam (Rp)","number",25000]],(a,b,i,u)=>{const m=(timeToMinutes(b)-timeToMinutes(a)+1440)%1440-i;need(m,+u);return `${f(m/60,2)} jam kerja\n${formatRupiah(m/60*u)}`}],
["time","Waktu tempuh",[["Jarak (km)","number",120],["Kecepatan (km/jam)","number",60]],(j,v)=>{need(+j,v>0?+v:NaN);return hms(j/v*3600)}],
["shop","Diskon dan pajak",[["Harga (Rp)","number",200000],["Diskon (%)","number",25],["Pajak (%)","number",11]],(h,d,p)=>{need(+h,+d,+p,100-d);const n=h*(1-d/100);return `Bayar ${formatRupiah(n*(1+p/100))}\nHemat ${formatRupiah(h-n)}`}],
["shop","Persentase",[["Nilai A","number",25],["Nilai B","number",200]],(a,b)=>`${a}% dari ${b} = ${f(a*b/100)}\n${a} adalah ${f(a/b*100)}% dari ${b}\nPerubahan A ke B: ${f((b-a)/a*100)}%`],
["shop","Bagi tagihan",[["Total (Rp)","number",350000],["Tip (%)","number",10],["Jumlah orang","number",4]],(t,p,o)=>{need(+t,+p,o>=1?+o:NaN);return `${formatRupiah(t*(1+p/100)/o)} per orang`}],
["geo","Bangun datar dan ruang",[["Bentuk",["Persegi panjang","Segitiga siku-siku","Lingkaran","Balok","Tabung"],"Persegi panjang"],["Panjang / alas / jari-jari","number",7],["Lebar / tinggi","number",5],["Tinggi balok","number",3]],(s,a,b,c)=>{a=+a;b=+b;c=+c;need(a,b,c);const π=Math.PI;return {"Persegi panjang":`Luas ${f(a*b)}\nKeliling ${f(2*(a+b))}`,"Segitiga siku-siku":`Luas ${f(a*b/2)}\nKeliling ${f(a+b+Math.hypot(a,b))}`,"Lingkaran":`Luas ${f(π*a*a)}\nKeliling ${f(2*π*a)}`,"Balok":`Volume ${f(a*b*c)}\nLuas permukaan ${f(2*(a*b+a*c+b*c))}`,"Tabung":`Volume ${f(π*a*a*b)}\nLuas permukaan ${f(2*π*a*(a+b))}`}[s]}],
["stat","Statistik data",[["Angka (pisahkan spasi atau baris)","area","70 80 85 90 80"]],t=>{const x=t.trim().split(/[\s;]+/).map(Number).sort((a,b)=>a-b);if(x.some(isNaN))throw Error("Hanya angka");const n=x.length,s=x.reduce((a,b)=>a+b),m=s/n,c={};x.forEach(v=>c[v]=(c[v]||0)+1);const top=Math.max(...Object.values(c));return `Jumlah ${f(s)} (${n} data)\nRata-rata ${f(m)}\nMedian ${f((x[(n-1)>>1]+x[n>>1])/2)}\nModus ${top>1?Object.keys(c).filter(k=>c[k]===top).join(", "):"tidak ada"}\nMin ${x[0]}, maks ${x[n-1]}\nSimpangan baku ${f(Math.sqrt(x.reduce((a,v)=>a+(v-m)**2,0)/n))}`}],
["prog","Basis bilangan",[["Angka","text","255"],["Basis asal",["10","2","8","16"],"10"]],(v,b)=>{v=v.trim().toLowerCase();const n=parseInt(v,+b);if(!Number.isSafeInteger(n)||n<0||n.toString(+b)!==v.replace(/^0+(?=.)/,""))throw Error("Angka tidak sesuai basis");return `Biner ${n.toString(2)}\nOktal ${n.toString(8)}\nDesimal ${n}\nHeksa ${n.toString(16).toUpperCase()}`}],
["finance","Untung rugi dan margin",[["Modal (Rp)","number",80000],["Harga jual (Rp)","number",100000]],(m,j)=>{need(m>0?+m:NaN,j>0?+j:NaN);const u=j-m;return `${u<0?"Rugi":"Untung"} ${formatRupiah(Math.abs(u))}\nMargin ${f(u/j*100,2)}%\nMarkup ${f(u/m*100,2)}%`}],
["finance","Target tabungan",[["Target (Rp)","number",12000000],["Sudah terkumpul (Rp)","number",2000000],["Tabungan per bulan (Rp)","number",500000]],(t,a,b)=>{need(+t,+a,b>0?+b:NaN);const n=Math.ceil(Math.max(0,t-a)/b);return `${n} bulan lagi\n(tanpa bunga)`}],
["finance","Zakat maal",[["Harta bersih setahun (Rp)","number",200000000],["Harga emas per gram hari ini (Rp)","number",""]],(h,e)=>{need(+h,e>0?+e:NaN);return h>=85*e?`Zakat ${formatRupiah(h*.025)}`:`Belum mencapai nisab ${formatRupiah(85*e)}`}],
["home","Biaya listrik",[["Daya alat (watt)","number",350],["Jam pakai per hari","number",8],["Tarif per kWh (Rp)","number",1444.7]],(w,j,t)=>{need(+w,+t,24-j,+j);const k=w*j*30/1000;return `${f(k,2)} kWh per 30 hari\n${formatRupiah(k*t)}`}],
["home","Biaya bahan bakar",[["Jarak (km)","number",100],["Konsumsi (km per liter)","number",40],["Harga per liter (Rp)","number",10000]],(j,k,h)=>{need(+j,+h,k>0?+k:NaN);return `${f(j/k,2)} liter\n${formatRupiah(j/k*h)}`}],
["home","Kebutuhan keramik",[["Panjang ruang (m)","number",4],["Lebar ruang (m)","number",3],["Sisi keramik persegi (cm)","number",40],["Cadangan (%)","number",10]],(p,l,s,c)=>{need(+p,+l,+c,s>0?+s:NaN);return `${Math.ceil(+(p*l/(s/100)**2*(1+c/100)).toFixed(6))} keping\nLuas lantai ${f(p*l)} m²`}],
["edu","Nilai rata-rata dan IPK",[["Per baris: nilai lalu bobot/SKS","area","4 3\n3 2\n3.5 3"]],t=>{let n=0,w=0;for(const l of t.trim().split(/\n+/)){const [a,b=1]=l.trim().split(/\s+/).map(Number);need(a,b);n+=a*b;w+=b}need(w>0?w:NaN);return `Rata-rata ${f(n/w,2)}\nTotal bobot ${f(w)}`}],
["edu","Persamaan kuadrat ax² + bx + c = 0",[["a","number",1],["b","number",-5],["c","number",6]],(a,b,c)=>{a=+a;b=+b;c=+c;if(!a)throw Error("a tidak boleh nol");const d=b*b-4*a*c,x=-b/(2*a),r=Math.sqrt(Math.abs(d))/(2*Math.abs(a));return d<0?`Akar imajiner\n${f(x)} ± ${f(r)}i`:`x₁ = ${f(x+r)}\nx₂ = ${f(x-r)}`}],
["edu","FPB dan KPK",[["Bilangan pertama","number",24],["Bilangan kedua","number",36]],(a,b)=>{a=+a;b=+b;if(![a,b].every(v=>Number.isSafeInteger(v)&&v>0))throw Error("Isi bilangan bulat positif");let x=a,y=b;while(y)[x,y]=[y,x%y];return `FPB ${x}\nKPK ${f(a/x*b)}`}],
["edu","Perbandingan senilai",[["Jika A","number",2],["bernilai B","number",10000],["maka C bernilai","number",5]],(a,b,c)=>{if(!+a)throw Error("A tidak boleh nol");return f(b*c/a)}],
["health","TDEE, kalori, dan makro",[["BMR (kkal)","number",1600],["Faktor aktivitas",["1.2","1.375","1.55","1.725","1.9"],"1.375"]],(b,k)=>{need(+b);const t=b*k;return `TDEE ${f(t,0)} kkal/hari\nProtein 20%: ${f(t*.05,0)} g\nKarbo 50%: ${f(t*.125,0)} g\nLemak 30%: ${f(t*.3/9,0)} g`},"TDEE = BMR × faktor aktivitas. Estimasi, bukan saran medis."],
["health","Zona detak jantung",[["Usia","number",25]],u=>{need(+u,120-u);const m=220-u;return `Maksimum ${m} bpm\nTarget 50–85%: ${f(m*.5,0)}–${f(m*.85,0)} bpm`},"HRmax = 220 − usia (perkiraan kasar)"],
["health","Pace lari",[["Jarak (km)","number",5],["Waktu (menit)","number",30]],(j,m)=>{need(j>0?+j:NaN,m>0?+m:NaN);const p=Math.round(m*60/j);return `Pace ${Math.floor(p/60)}:${String(p%60).padStart(2,"0")} /km\n${f(j/m*60,2)} km/jam`},"Pace = waktu ÷ jarak"],
["biz","Titik impas (BEP)",[["Biaya tetap (Rp)","number",5000000],["Harga jual per unit","number",25000],["Biaya variabel per unit","number",15000]],(t,h,v)=>{need(+t,+v,h-v>0?+h:NaN);const u=Math.ceil(t/(h-v));return `${f(u)} unit\nOmzet ${formatRupiah(u*h)}`},"BEP = biaya tetap ÷ (harga − biaya variabel)"],
["biz","HPP per unit",[["Bahan baku (Rp)","number",3000000],["Tenaga kerja (Rp)","number",1500000],["Overhead (Rp)","number",500000],["Jumlah produksi","number",500]],(b,t,o,n)=>{need(+b,+t,+o,n>0?+n:NaN);return `${formatRupiah((+b+ +t+ +o)/n)} per unit`},"HPP = total biaya produksi ÷ jumlah"],
["eng","Material beton 1:2:3",[["Panjang (m)","number",4],["Lebar (m)","number",3],["Tebal (m)","number",0.1]],(p,l,t)=>{need(+p,+l,+t);const v=p*l*t,k=v*1.54/6;return `Volume ${f(v,3)} m³\nSemen ${Math.ceil(k*1440/50)} sak (50 kg)\nPasir ${f(k*2,2)} m³\nKerikil ${f(k*3,2)} m³`},"Volume kering = 1,54 × volume. Verifikasi dengan tenaga ahli."],
["eng","Cat dan bata",[["Luas dinding (m²)","number",30],["Daya sebar cat (m²/liter)","number",10],["Lapisan cat","number",2]],(a,d,n)=>{need(+a,+n,d>0?+d:NaN);return `Cat ${f(a*n/d,1)} liter\nBata merah ±${Math.ceil(a*70)} buah`},"Bata merah diasumsikan 70 buah/m²"],
["phys","Hukum Ohm",[["Tegangan (volt)","number",12],["Hambatan (ohm)","number",6]],(v,r)=>{need(+v,r>0?+r:NaN);return `Arus ${f(v/r)} A\nDaya ${f(v*v/r)} W`},"I = V ÷ R, P = V² ÷ R"],
["phys","Energi dan momentum",[["Massa (kg)","number",10],["Kecepatan (m/s)","number",5],["Tinggi (m)","number",2]],(m,v,h)=>{need(+m,+v,+h);return `Kinetik ${f(m*v*v/2)} J\nPotensial ${f(m*9.81*h)} J\nMomentum ${f(m*v)} kg·m/s`},"Ek = ½mv², Ep = mgh, p = mv"],
["tech","Waktu unduh",[["Ukuran file (GB)","number",2],["Kecepatan (Mbps)","number",50]],(g,m)=>{need(+g,m>0?+m:NaN);return hms(g*8000/m)},"Waktu = ukuran × 8000 ÷ Mbps"],
["tech","PPI layar",[["Lebar (piksel)","number",1920],["Tinggi (piksel)","number",1080],["Diagonal (inci)","number",24]],(w,h,d)=>{need(+w,+h,d>0?+d:NaN);return `${f(Math.hypot(w,h)/d,2)} PPI`},"PPI = √(w² + h²) ÷ diagonal"],
["tech","Subnet IPv4",[["Alamat IP","text","192.168.1.10"],["Prefix (0–32)","number",24]],(ip,p)=>{const o=ip.trim().split(".");p=+p;if(o.length!==4||o.some(x=>!/^\d{1,3}$/.test(x)||x>255)||!Number.isInteger(p)||p<0||p>32)throw Error("IP atau prefix tidak valid");const n=o.reduce((a,x)=>a*256+ +x,0),sz=2**(32-p),net=n-n%sz,s=v=>[24,16,8,0].map(b=>Math.floor(v/2**b)%256).join(".");return `Network ${s(net)}\nBroadcast ${s(net+sz-1)}\nMask ${s(2**32-sz)}\nHost ${f(p>30?sz:sz-2)}`},"Ukuran blok = 2^(32 − prefix)"],
["stat","Permutasi dan kombinasi",[["n","number",5],["r","number",2]],(n,r)=>{n=+n;r=+r;if(!Number.isInteger(n)||!Number.isInteger(r)||r<0||r>n||n>170)throw Error("Isi 0 ≤ r ≤ n ≤ 170");let p=1;for(let i=n;i>n-r;i--)p*=i;let q=1;for(let i=2;i<=r;i++)q*=i;return `Permutasi ${f(p)}\nKombinasi ${f(p/q)}`},"nPr = n!/(n−r)!, nCr = nPr/r!"],
["edu","Sistem persamaan 2 variabel",[["a1","number",2],["b1","number",1],["c1","number",5],["a2","number",1],["b2","number",-1],["c2","number",1]],(a,b,c,d,e,g)=>{const D=a*e-b*d;if(!D)throw Error("Tidak ada solusi tunggal");return `x = ${f((c*e-b*g)/D)}\ny = ${f((a*g-c*d)/D)}`},"a1x + b1y = c1 dan a2x + b2y = c2 (aturan Cramer)"]
];
const menus={biz:["Bisnis","Titik impas dan harga pokok."],eng:["Teknik & Konstruksi","Estimasi material bangunan."],phys:["Fisika & Sains","Listrik dan mekanika."],tech:["Teknologi","Unduhan, layar, dan jaringan."],home:["Rumah & Kendaraan","Listrik, bahan bakar, dan keramik."],edu:["Sekolah & Kuliah","Nilai, persamaan, FPB, dan perbandingan."],shop:["Belanja & Persen","Diskon, pajak, persentase, dan patungan."],geo:["Geometri","Luas, keliling, dan volume."],stat:["Statistik","Ringkasan dari sekumpulan angka."],prog:["Programmer","Konversi basis bilangan."],watch:["Stopwatch","Ukur waktu dan catat putaran."]};
const main=document.querySelector(".main-content"),foot=document.querySelector(".app-footer"),nav=document.querySelector(".navigation");
const add=(parent,html,before=null)=>{const t=document.createElement("template");t.innerHTML=html;const el=t.content.firstElementChild;parent.insertBefore(el,before);return el};
for(const [k,[name,desc]] of Object.entries(menus)){
  pageNames[k]=name;
  add(nav,`<button class="nav-item" data-view="${k}"><span class="nav-icon"></span><span>${name}</span></button>`).onclick=()=>openView(k);
  add(main,`<section class="view rc" id="view-${k}"><div class="intro-row"><div><h2>${name}</h2><p>${desc}</p></div></div><div class="health-grid"></div></section>`,foot);
}
document.querySelectorAll(".nav-item").forEach(b=>b.querySelector(".nav-icon").innerHTML=icon(b.dataset.view));
byId("view-time").classList.add("rc");
for(const [view,title,fields,fn,note] of tools){
  const card=add(byId("view-"+view).querySelector(".health-grid"),`<section class="panel tool-panel"><div class="tool-title"><span class="tool-icon">${icon(view)}</span><h3>${title}</h3></div>${fields.map(([l,t,v])=>`<div class="field-group"><label>${l}<${Array.isArray(t)?`select>${t.map(o=>`<option>${o}</option>`).join("")}</select`:t==="area"?`textarea rows="3">${v}</textarea`:`input type="${t}" step="any" value="${v}"`}></label></div>`).join("")}<div class="metric-result"><strong></strong></div>${note?`<small>${note}</small>`:""}</section>`);
  const run=()=>{const out=card.querySelector("strong");try{const v=[...card.querySelectorAll("input,select,textarea")].map(e=>{if(e.value==="")throw Error("Lengkapi semua isian");return e.value});out.textContent=fn(...v)}catch(e){out.textContent=e.message}};
  card.addEventListener("input",run);run();
}
// Stopwatch
const sw=add(byId("view-watch").querySelector(".health-grid"),`<section class="panel tool-panel full-span"><div class="metric-result"><strong id="swTime">00:00.00</strong></div><button class="primary-button">Mulai</button> <button class="primary-button">Putaran</button> <button class="primary-button">Reset</button><ol></ol></section>`);
let start=0,total=0,timer=0;const [go,lap,reset]=sw.querySelectorAll("button");
const now=()=>total+(timer?Date.now()-start:0),clock=()=>{const t=now();byId("swTime").textContent=`${String(Math.floor(t/60000)).padStart(2,"0")}:${(t%60000/1000).toFixed(2).padStart(5,"0")}`};
go.onclick=()=>{if(timer){total=now();clearInterval(timer);timer=0}else{start=Date.now();timer=setInterval(clock,40)}go.textContent=timer?"Jeda":"Lanjut";clock()};
lap.onclick=()=>{if(timer)add(sw.querySelector("ol"),`<li>${byId("swTime").textContent}</li>`)};
reset.onclick=()=>{clearInterval(timer);timer=total=0;go.textContent="Mulai";sw.querySelector("ol").innerHTML="";clock()};
// Efek: ripple, salin hasil, riwayat tersimpan
const toast=add(document.body,`<div id="toast" role="status">Hasil disalin</div>`);
document.addEventListener("click",e=>{
  const b=e.target.closest(".key,.primary-button");
  if(b){const r=b.getBoundingClientRect(),s=add(b,'<i class="ripple"></i>');s.style.left=e.clientX-r.left+"px";s.style.top=e.clientY-r.top+"px";setTimeout(()=>s.remove(),500)}
  const out=e.target.closest(".metric-result strong,.result");
  if(out&&navigator.clipboard)navigator.clipboard.writeText(out.textContent).then(()=>{toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),1200)});
  const side=byId("sidebar");if(!e.target.closest("#sidebar,#menuToggle"))side.classList.remove("open");
});
new MutationObserver(list=>list.forEach(m=>{const el=m.target.closest?.(".metric-result strong,.result");if(el){el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}})).observe(main,{childList:true,subtree:true});
const draw=renderHistory;
renderHistory=()=>{draw();try{localStorage.setItem("revcalHistory",JSON.stringify(calculationHistory))}catch{}};
try{const h=JSON.parse(localStorage.getItem("revcalHistory"));if(Array.isArray(h))calculationHistory=h}catch{}
renderHistory();
