"use strict";
{
const svg=d=>`<svg class="nv" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
P.about="M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7h.01";pageNames.about="Tentang";
const aboutBtn=add(nav,`<button class="nav-item" data-view="about"><span class="nav-icon">${icon("about")}</span><span>Tentang</span></button>`);
aboutBtn.onclick=()=>openView("about");
nav.append(nav.querySelector('[data-view="set"]')); // Pengaturan paling bawah

const TECH=[["HTML5","Struktur halaman"],["CSS3","Tata letak, tema gelap dan terang, animasi"],["JavaScript ES6+","Seluruh logika hitung, tanpa framework"],["LocalStorage","Menyimpan riwayat, favorit dan ulasan di browser"],["SVG dan Canvas","Grafik gunung dan grafik fungsi"],["Google Fonts","Huruf dan ikon Material Symbols"]];
add(main,`<section class="view" id="view-about"><div class="intro-row"><div><h2>Tentang RevCal</h2><p>Satu tempat untuk berbagai hitungan.</p></div></div>
<div class="rate-grid">
<div class="panel box"><h3>Apa itu RevCal?</h3><p>RevCal adalah web kalkulator serbaguna untuk matematika, keuangan, kesehatan, teknik, waktu dan kebutuhan sehari-hari. Anda bisa mencari alat sesuai kebutuhan, melihat rumusnya, dan menyimpan alat favorit.</p><small>Hasil kesehatan, keuangan dan konstruksi adalah perkiraan. Konsultasikan dengan tenaga ahli sebelum mengambil keputusan.</small></div>
<div class="panel box dev"><img class="avatar" src="assets/developer.jpg" alt="Foto Rahmad Revaldi" width="180" height="180"><h3>Rahmad Revaldi</h3><p>Pengembang RevCal</p></div>
</div>
<h3 class="tech-title">Teknologi yang dipakai</h3><div class="rate-grid">${TECH.map(([t,d])=>`<div class="panel box"><strong>${t}</strong><p>${d}</p></div>`).join("")}</div></section>`,document.querySelector(".foot"));

// Copyright di baris paling bawah footer
add(document.querySelector(".foot"),`<p class="copy">© ${new Date().getFullYear()} Rahmad Revaldi. Hak cipta dilindungi.</p>`);
document.querySelector('.foot [data-go="set"]').before(Object.assign(document.createElement("button"),{type:"button",textContent:"Tentang",onclick:()=>openView("about")}));

// Navbar atas (desktop) dan navigasi bawah (mobile)
const LINKS=[["dash","Beranda",P.home],["basic","Kalkulator",P.basic],["lib","Rumus",P.scientific],["about","Tentang",P.about]];
const bar=document.querySelector(".topbar");
const top=add(bar,`<nav class="toplinks" aria-label="Navigasi atas">${LINKS.map(([v,l])=>`<button type="button" data-go="${v}">${l}</button>`).join("")}</nav>`,bar.querySelector(".search"));
const bottom=add(document.body,`<nav class="bottomnav" aria-label="Navigasi mobile">${LINKS.map(([v,l,d])=>`<button type="button" data-go="${v}">${svg(d)}<span>${l}</span></button>`).join("")}<button type="button" data-menu>${svg("M4 6h16M4 12h16M4 18h16")}<span>Menu</span></button></nav>`);
const mark=v=>[top,bottom].forEach(n=>n.querySelectorAll("[data-go]").forEach(b=>b.classList.toggle("on",b.dataset.go===v)));
[top,bottom].forEach(n=>n.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>openView(b.dataset.go)));
bottom.querySelector("[data-menu]").onclick=e=>{e.stopPropagation();byId("menuToggle").click()};
addEventListener("scroll",()=>bar.classList.toggle("stuck",scrollY>8),{passive:true});

const prevRender=renderDash;
renderDash=()=>{prevRender();const s=dash.querySelectorAll(".stat b")[3];if(s)s.outerHTML=`<b>${new Set(cards.map(c=>c.view)).size}</b>`};
const prevOpen=openView;openView=v=>{prevOpen(v);mark(v)};
openView("dash");
}
