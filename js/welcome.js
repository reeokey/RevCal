"use strict";
{
const NAV={dash:"space_dashboard",basic:"calculate",scientific:"function",converter:"swap_horiz",health:"monitor_heart",time:"schedule",finance:"account_balance_wallet",shop:"shopping_bag",geo:"category",stat:"monitoring",prog:"terminal",home:"cottage",edu:"school",biz:"storefront",eng:"architecture",phys:"science",tech:"devices",lib:"functions",serba:"auto_awesome",set:"settings",rate:"reviews",about:"info"};
// ikon per kartu, dicocokkan dari judul
const CARD=[[/BMI|Body Mass/,"monitor_weight"],[/BMR|TDEE/,"local_fire_department"],[/Berat badan/,"scale"],[/jantung/,"ecg_heart"],[/Pace/,"sprint"],[/umur/i,"cake"],[/tanggal|Tambah atau kurang/i,"calendar_month"],[/Hari kerja/,"event_available"],[/Jam kerja/,"badge"],[/mundur/,"hourglass_top"],[/zona/i,"public"],[/durasi/i,"timer"],[/tempuh|perjalanan|bahan bakar/i,"directions_car"],[/listrik|Ohm/,"bolt"],[/keramik/i,"grid_view"],[/beton/i,"foundation"],[/Cat dan/,"format_paint"],[/cicilan|pinjaman|amortisasi/i,"real_estate_agent"],[/Bunga|ROI|Untung/,"trending_up"],[/tabungan|darurat/i,"savings"],[/Anggaran/,"pie_chart"],[/Zakat/,"volunteer_activism"],[/Diskon/,"sell"],[/Persentase/,"percent"],[/tagihan/,"receipt_long"],[/harga/i,"balance"],[/BEP|EOQ|HPP/,"inventory_2"],[/Bangun/,"shapes"],[/Statistik|Regresi/,"monitoring"],[/Permutasi/,"shuffle"],[/Basis/,"data_object"],[/unduh/,"download"],[/PPI/,"smartphone"],[/Subnet/,"lan"],[/Energi/,"rocket_launch"],[/IPK|rata-rata/,"workspace_premium"],[/Matriks/,"apps"],[/Grafik|Persamaan|persamaan/,"show_chart"],[/Pecahan|Perbandingan|FPB|prima/,"calculate"]];
const names=[...new Set([...Object.values(NAV),...CARD.map(c=>c[1]),"star","arrow_downward","play_arrow","touch_app","edit_note","task_alt","waving_hand"])].sort();
const ms=n=>`<i class="ms" data-i="${n}" aria-hidden="true"></i>`;
let ready=false;
const set=(el,n)=>{if(el&&el.dataset.ms!==n){el.dataset.ms=n;el.innerHTML=ms(n)}};
// Ikon diganti hanya jika font Google berhasil dimuat; jika tidak, ikon lama tetap dipakai
const paint=()=>{if(!ready)return;
  [...nav.children].forEach(b=>set(b.querySelector(".nav-icon"),NAV[b.dataset.view]||"calculate"));
  document.querySelectorAll(".tool-panel").forEach(p=>{const head=p.querySelector(".tool-title"),h=p.querySelector("h3");if(!head||!h)return;
    const box=head.querySelector(".tool-icon")||add(head,'<span class="tool-icon"></span>',head.firstChild);
    set(box,(CARD.find(c=>c[0].test(h.textContent))||[0,NAV[p.closest(".view").id.slice(5)]||"calculate"])[1])});
  const shown=[...nav.children].filter(b=>!["dash","set"].includes(b.dataset.view));
  dash.querySelectorAll(".cat>span").forEach((s,i)=>set(s,NAV[shown[i]?.dataset.view]||"calculate"));
  dash.querySelectorAll(".stat>span").forEach((s,i)=>set(s,["calculate","star","task_alt","category"][i]));
};
const link=document.createElement("link");link.rel="stylesheet";
link.href=`https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0&icon_names=${names.join(",")}&display=block`;
link.onload=()=>document.fonts.load('24px "Material Symbols Rounded"',"calculate").then(r=>{if(r.length){ready=true;document.body.classList.add("icons");paint()}});
document.head.append(link);

const prev=renderDash;
renderDash=()=>{prev();
  const g=dash.firstElementChild,hero=g.querySelector(".hero"),h=new Date().getHours();
  const hello=`Selamat ${h<11?"pagi":h<15?"siang":h<19?"sore":"malam"}, selamat datang di RevCal`;
  const rumus=hero.querySelector("p").textContent;
  hero.classList.add("welcome");
  hero.innerHTML=`<div class="float" aria-hidden="true"><span>∑</span><span>π</span><span>√</span><span>÷</span><span>%</span><span>∞</span></div>
  <h2>${hello.split(" ").map((w,i)=>`<span class="word" style="--i:${i}">${w}</span>`).join(" ")}</h2>
  <p class="lead">Dari cicilan rumah sampai kebutuhan semen, semua bisa dihitung di satu tempat. Pilih alatnya, isi angkanya, dan lihat hasilnya.</p>
  <div class="cta"><button type="button" class="primary-button">${ms("play_arrow")}Mulai menghitung</button><button type="button" class="ghost">${ms("arrow_downward")}Lihat semua kategori</button></div>
  <b id="clock"></b><p class="daily"></p>`;
  hero.querySelector(".daily").textContent=rumus;
  const [go,more]=hero.querySelectorAll(".cta button");
  go.onclick=()=>openView("basic");
  more.onclick=()=>g.querySelector(".cats").scrollIntoView({behavior:"smooth",block:"start"});
  const steps=add(g,`<div class="steps">${[["touch_app","Pilih alat","Cari lewat kolom pencarian atau buka kategori."],["edit_note","Isi angka","Tekan Coba contoh kalau masih bingung."],["task_alt","Baca hasil","Simpan alat favorit dengan tombol bintang."]].map(([i,t,d],n)=>`<div class="panel step" style="--i:${n}"><span>${ms(i)}</span><strong>${n+1}. ${t}</strong><small>${d}</small></div>`).join("")}</div>`,hero.nextSibling);
  if(!ready)steps.classList.add("plain");
  tick();paint();
};
openView("dash");
}
