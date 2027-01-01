"use strict";
// Setiap ada update: tambah baris di RIWAYAT, lalu naikkan CACHE di sw.js
(() => {
  // Yang terbaru ditaruh paling atas
  const RIWAYAT = [
    { versi: "1.3", tanggal: "1 Januari 2027", isi: ["Animasi logo aplikasi saat dibuka", "Lonceng notifikasi dipindah ke bar atas"] },
    { versi: "1.2", tanggal: "1 Januari 2027", isi: ["Animasi pembuka hitam emas", "Riwayat update beserta tanggal"] },
    { versi: "1.1", tanggal: "1 Januari 2027", isi: ["Notifikasi saat pindah menu", "Pemberitahuan update dan menu baru", "Animasi loading AI"] },
  ];
  const VERSI = RIWAYAT[0].versi, BARU = RIWAYAT[0].isi;
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const make = (tag, text, parent) => { const e = parent.appendChild(document.createElement(tag)); e.textContent = text; return e; };

  make("style", `.rc-notif{position:fixed;left:50%;transform:translateX(-50%);width:min(92vw,360px);z-index:9999;box-sizing:border-box;
padding:12px 16px;border-radius:14px;background:#17161a;color:#f3e2b0;border:1px solid #a1843f;box-shadow:0 8px 24px #0006;font-size:14px;animation:rc-in .25s ease}
.rc-toast{top:calc(12px + env(safe-area-inset-top,0px));text-align:center;pointer-events:none}
.rc-card{bottom:calc(90px + env(safe-area-inset-bottom,0px))}
.rc-card ul{margin:8px 0;padding-left:18px}
.rc-card button{padding:8px 16px;border:0;border-radius:10px;background:#d9bd74;color:#17161a;font-weight:700}
.rc-splash{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;gap:22px;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,#2b2416,#0c0b0e 70%);transition:opacity .6s}
.rc-logo{position:relative;width:128px;height:128px;display:grid;place-items:center}
.rc-logo img{width:88px;height:88px;border-radius:22px;animation:rc-pop .8s cubic-bezier(.2,1.5,.4,1) both,rc-glow 1.6s .8s ease-in-out infinite alternate}
@keyframes rc-pop{from{opacity:0;transform:scale(.3) rotate(-20deg)}}
@keyframes rc-glow{from{box-shadow:0 0 8px #d9bd7440}to{box-shadow:0 0 30px #d9bd74b0}}
.rc-splash i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(transparent,#8a6d2f,#f6e3a8);-webkit-mask:radial-gradient(farthest-side,#0000 calc(100% - 3px),#000 0);mask:radial-gradient(farthest-side,#0000 calc(100% - 3px),#000 0);animation:rc-spin 1.1s linear infinite}
.rc-splash div{font:600 40px serif;letter-spacing:6px;background:linear-gradient(100deg,#8a6d2f 30%,#fff3c4 50%,#8a6d2f 70%) 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:rc-shine 1.8s linear infinite}
@keyframes rc-shine{from{background-position:100% 0}to{background-position:-150% 0}}
.rc-bell{display:inline-grid;place-items:center}
.rc-history{max-height:60vh;overflow:auto}
@keyframes rc-spin{to{transform:rotate(360deg)}}
@keyframes rc-in{from{opacity:0;margin-top:-8px}}`, document.head);

  // Layar loading, sekali setiap web dibuka
  let opened; try { opened = sessionStorage.getItem("rc-open"); sessionStorage.setItem("rc-open", "1"); } catch {}
  if (!opened) {
    const splash = make("div", "", document.body); splash.className = "rc-splash";
    const logo = make("span", "", splash); logo.className = "rc-logo";
    make("i", "", logo);
    const img = make("img", "", logo); img.alt = ""; img.onerror = () => img.remove(); img.src = "assets/icon-192.png";
    make("div", "RevCal", splash);
    setTimeout(() => { splash.style.opacity = "0"; setTimeout(() => splash.remove(), 600); }, 2000);
  }

  let toast, timer;
  function notify(text) {
    toast?.remove(); clearTimeout(timer);
    toast = make("div", text, document.body); toast.className = "rc-notif rc-toast"; toast.setAttribute("role", "status");
    timer = setTimeout(() => toast.remove(), 2000);
  }
  let card;
  function popup(title, items, label, action) {
    card?.remove();
    card = make("div", "", document.body); card.className = "rc-notif rc-card";
    make("strong", title, card);
    const ul = make("ul", "", card); items.forEach(i => make("li", i, ul));
    make("button", label, card).onclick = () => { card.remove(); action?.(); };
  }

  // Tombol lonceng: riwayat update
  const bell = make("button", "", document.body);
  // SVG memakai currentColor, jadi warnanya ikut tema terang maupun gelap
  bell.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>'; bell.className = "rc-bell"; bell.setAttribute("aria-label", "Riwayat update");
  bell.classList.add("icon-button");
  // Sejajarkan dengan ikon cari dan mode gelap di bar atas
  const theme = document.getElementById("themeToggle"); theme?.parentNode.insertBefore(bell, theme);
  bell.onclick = () => {
    popup("Riwayat update", [], "Tutup");
    card.classList.add("rc-history");
    RIWAYAT.forEach(r => {
      const box = card.insertBefore(document.createElement("div"), card.lastChild);
      make("p", `Versi ${r.versi} · ${r.tanggal}`, box);
      const ul = make("ul", "", box); r.isi.forEach(i => make("li", i, ul));
    });
  };

  // Pindah menu: pantau halaman mana yang aktif
  const active = () => document.querySelector(".view.active");
  let current = active()?.id;
  new MutationObserver(() => {
    const view = active();
    if (!view || view.id === current) return;
    current = view.id;
    const name = document.querySelector(`[data-view="${view.id.slice(5)}"] span:last-child`)?.textContent
      || document.getElementById("pageTitle")?.textContent || "menu baru";
    notify(`Membuka ${name.trim()}`);
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });

  // Versi baru dan menu baru (dibandingkan dengan kunjungan terakhir)
  const menus = [...new Set([...document.querySelectorAll(".nav-item[data-view]")].map(b => b.dataset.view))];
  let old = null; try { old = JSON.parse(read("rc-menus")); } catch {}
  const added = Array.isArray(old) ? menus.filter(m => !old.includes(m))
    .map(m => "Menu baru: " + document.querySelector(`.nav-item[data-view="${m}"]`).textContent.trim()) : [];
  if (read("rc-versi") !== VERSI || added.length)
    popup(`Yang baru di RevCal ${VERSI} (${RIWAYAT[0].tanggal})`, [...added, ...BARU], "Oke", () => { save("rc-versi", VERSI); save("rc-menus", JSON.stringify(menus)); });
  else save("rc-menus", JSON.stringify(menus));

  // Kode baru diunggah saat web sedang terbuka
  if ("serviceWorker" in navigator) {
    let had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (had) popup("Update tersedia", ["Muat ulang untuk memakai versi terbaru."], "Muat ulang", () => location.reload());
      had = true;
    });
  }
})();
