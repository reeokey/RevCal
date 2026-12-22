"use strict";
{
const searchBox=q.parentElement,bar=document.querySelector(".topbar");
const open_=add(bar.querySelector(".topbar-actions"),'<button type="button" class="find" aria-label="Cari kalkulator"><svg class="nv" viewBox="0 0 24 24"><path d="M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4"/></svg></button>',byId("themeToggle"));
open_.onclick=()=>{openView("dash");q.focus()};
// Pencarian berada di kartu sambutan, di bawah keterangan
const place=()=>{const hero=dash.querySelector(".welcome");if(hero)hero.insertBefore(searchBox,hero.querySelector(".cta"))};
const prevRender=renderDash;renderDash=()=>{prevRender();place()};
// Angka besar di isian alat diberi keterangan bertitik
main.addEventListener("input",e=>{const i=e.target;if(i.type!=="number")return;
  let hint=i.parentElement.querySelector(".thousand");
  if(!hint){hint=document.createElement("em");hint.className="thousand";i.after(hint)}
  hint.textContent=Math.abs(+i.value)>=1000?formatNumber(+i.value):""});
main.addEventListener("click",()=>main.querySelectorAll(".thousand").forEach(h=>{const i=h.previousElementSibling;h.textContent=Math.abs(+i.value)>=1000?formatNumber(+i.value):""}));
openView("dash");
}
{
const panel=byId("view-set").querySelector(".tool-panel"),input=panel.querySelector('input[type="file"]'),label=input.closest("label");
panel.classList.add("settings");
const grid=add(panel,'<div class="set-actions"></div>',label);
grid.append(...panel.querySelectorAll(":scope>.primary-button"));
panel.prepend(Object.assign(document.createElement("h3"),{textContent:"Kelola data"}));
label.className="upload";
label.replaceChildren(Object.assign(document.createElement("strong"),{textContent:"Pulihkan cadangan"}),Object.assign(document.createElement("small"),{textContent:"Pilih file revcal-backup.json yang pernah Anda simpan."}),Object.assign(document.createElement("span"),{textContent:"Pilih file"}),input);
}
{const prevOpen=openView;openView=v=>{prevOpen(v);scrollTo({top:0,behavior:"instant"});requestAnimationFrame(()=>scrollTo({top:0,behavior:"instant"}))}}
// Sidebar desktop bisa dilipat menjadi ikon saja
{
const btn=add(document.querySelector(".brand"),'<button type="button" class="collapse"><svg class="nv" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>');
const apply=mini=>{document.body.classList.toggle("mini",mini);btn.setAttribute("aria-expanded",!mini);btn.setAttribute("aria-label",mini?"Lebarkan sidebar":"Lipat sidebar");btn.title=btn.getAttribute("aria-label")};
[...nav.children].forEach(b=>{b.title=b.textContent.trim();b.setAttribute("aria-label",b.title)});
btn.onclick=()=>{const mini=!document.body.classList.contains("mini");apply(mini);save("revcalMini",[mini])};
apply(!!load("revcalMini",[])[0]);
}
// Sidebar menutup sendiri setelah pindah menu (desktop)
{const prevOpen=openView;openView=v=>{prevOpen(v);if(matchMedia("(min-width:701px)").matches&&!document.body.classList.contains("mini"))document.querySelector(".collapse").click()}}
