"use strict";
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&Array.isArray(v)===Array.isArray(d)?v:d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let fav=load("revcalFav",[]),used=load("revcalUsed",[]),daily=load("revcalDaily",{});
P.dash="M3 11l9-8 9 8M5 10v11h14V10";pageNames.dash="Dashboard";
const dash=add(main,`<section class="view" id="view-dash"><div class="dg"></div></section>`,main.querySelector(".view"));
for(const [k,name,desc] of [["lib","Formula Library","Rumus yang dipakai alat-alat baru."],["set","Pengaturan","Data tersimpan di browser ini saja."]]){
  pageNames[k]=name;
  add(nav,`<button class="nav-item" data-view="${k}"><span class="nav-icon">${icon(k)}</span><span>${name}</span></button>`).onclick=()=>openView(k);
  add(main,`<section class="view" id="view-${k}"><div class="intro-row"><div><h2>${name}</h2><p>${desc}</p></div></div><div class="panel tool-panel"></div></section>`,foot);
}
add(nav,`<button class="nav-item" data-view="dash"><span class="nav-icon">${icon("dash")}</span><span>Dashboard</span></button>`,nav.firstElementChild).onclick=()=>openView("dash");
const lib=byId("view-lib").querySelector(".panel");
tools.filter(t=>t[4]).forEach(t=>{const p=add(lib,"<p><b></b><br><span></span></p>");p.querySelector("b").textContent=t[1];p.querySelector("span").textContent=t[4]});
const cards=[...document.querySelectorAll(".view .tool-panel")].filter(c=>c.querySelector("h3")).map(el=>({el,name:el.querySelector("h3").textContent,view:el.closest(".view").id.slice(5)}));
const jump=c=>{openView(c.view);c.el?.scrollIntoView({behavior:"smooth",block:"center"})};
cards.forEach(c=>{
  const b=add(c.el.querySelector(".tool-title"),`<button class="fav" aria-label="Favorit">${fav.includes(c.name)?"★":"☆"}</button>`);
  b.onclick=()=>{fav=fav.includes(c.name)?fav.filter(n=>n!==c.name):[...fav,c.name];save("revcalFav",fav);b.textContent=fav.includes(c.name)?"★":"☆"};
  c.el.addEventListener("input",()=>{if(!used.includes(c.name)){used.push(c.name);save("revcalUsed",used)}});
});
// Pencarian
const box=add(document.querySelector(".topbar"),`<div class="search"><input type="search" placeholder="Cari kalkulator…" aria-label="Cari kalkulator"><div></div></div>`,document.querySelector(".topbar-actions"));
const [q,res]=box.children;
const index=[...cards,...[...nav.children].map(b=>({name:b.textContent.trim(),view:b.dataset.view}))];
q.oninput=()=>{const w=q.value.toLowerCase().replace(/\bhitung\b/g,"").trim().split(/\s+/);res.innerHTML="";if(!w[0])return;
  index.filter(c=>w.every(x=>(c.name+" "+pageNames[c.view]+" "+(c.el?.textContent||"")).toLowerCase().includes(x))).slice(0,8).forEach(c=>{const b=add(res,"<button></button>");b.textContent=c.name;b.onclick=()=>{q.value="";res.innerHTML="";jump(c)}})};
// Dashboard: semua angka berasal dari data pengguna sendiri
const list=(el,items,empty)=>{el.innerHTML="";if(!items.length)el.textContent=empty;items.forEach(([text,fn])=>{const b=add(el,"<button></button>");b.textContent=text;b.onclick=fn})};
function renderDash(){
  const g=dash.firstElementChild,days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);return localDateString(d)}),vals=days.map(d=>+daily[d]||0),max=Math.max(1,...vals),pct=Math.round(cards.filter(c=>used.includes(c.name)).length/cards.length*100);
  g.innerHTML=[["Kalkulator",cards.length,"#4d7cfe","basic"],["Favorit",fav.length,"#ee8a54","health"],["Hitungan hari ini",vals[13],"#5fcfc8","watch"],["Kategori",nav.children.length-3,"#5b3fe8","lib"]].map(([l,n,c,i])=>`<div class="panel stat" style="--c:${c}"><div><b>${n}</b><small>${l}</small></div><span>${icon(i)}</span></div>`).join("")+
  `<div class="panel w2"><h3>Aktivitas 14 hari</h3><small>Kalkulator dasar</small><div class="bars">${vals.map((v,i)=>`<div title="${days[i]}: ${v}"><i style="height:${v/max*100}%"></i></div>`).join("")}</div></div><div class="panel"><h3>Sudah dicoba</h3><div class="donut" style="--p:${pct}%"><b>${pct}%</b></div></div><div class="panel list"><h3>Favorit</h3><div id="dFav"></div></div><div class="panel list w2"><h3>Riwayat terbaru</h3><div id="dHist"></div></div><div class="panel list w2"><h3>Akses cepat</h3><div id="dQuick"></div></div>`;
  list(byId("dFav"),cards.filter(c=>fav.includes(c.name)).map(c=>[c.name,()=>jump(c)]),"Tekan ☆ pada kalkulator.");
  list(byId("dHist"),calculationHistory.slice(0,5).map(h=>[`${h.expression} = ${h.answer}`,()=>openView("basic")]),"Belum ada perhitungan.");
  list(byId("dQuick"),["basic","scientific","converter","finance","time"].map(v=>[pageNames[v],()=>openView(v)]),"");
}
const baseOpen=openView;openView=v=>{baseOpen(v);if(v==="dash")renderDash();window.scrollTo(0,0)};
const baseSave=saveHistory;saveHistory=(s,a)=>{const d=localDateString();daily[d]=(+daily[d]||0)+1;save("revcalDaily",daily);baseSave(s,a)};
// Pengaturan: ekspor, cadangan, pulihkan, reset
const set=byId("view-set").querySelector(".panel"),KEYS=["revcalFav","revcalUsed","revcalDaily","revcalHistory","ultimateCalculatorTheme"];
const act=(label,fn)=>add(set,`<button class="primary-button">${label}</button>`).onclick=fn;
const download=(name,text)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();URL.revokeObjectURL(a.href)};
act("Ekspor riwayat CSV",()=>download("riwayat.csv","Ekspresi,Hasil,Jam\n"+calculationHistory.map(h=>[h.expression,h.answer,h.timestamp].map(x=>`"${String(x).replace(/"/g,'""').replace(/^[=+\-@]/,"'$&")}"`).join(",")).join("\n")));
act("Cadangkan data",()=>download("revcal-backup.json",JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,localStorage.getItem(k)])))));
act("Cetak halaman",()=>print());
act("Hapus semua data",()=>{if(confirm("Hapus semua data RevCal di browser ini?")){KEYS.forEach(k=>localStorage.removeItem(k));location.reload()}});
const file=add(set,`<label><br>Pulihkan cadangan <input type="file" accept=".json"></label>`).querySelector("input");
file.onchange=async()=>{try{const d=JSON.parse(await file.files[0].text());const ok=KEYS.filter(k=>typeof d[k]==="string");if(!ok.length)throw 0;ok.forEach(k=>localStorage.setItem(k,d[k]));location.reload()}catch{alert("File cadangan tidak valid.")}};
document.querySelector(".brand-mark").innerHTML='<svg viewBox="0 0 24 24" aria-label="Logo RevCal"><path d="M2 13h3l3 7 4-16h10M13 10l7 8M20 10l-7 8"/></svg>';
try{if(!localStorage.getItem("revcalAmple")){applyTheme("light");localStorage.setItem("revcalAmple","1")}}catch{}
openView("dash");
