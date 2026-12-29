"use strict";
// Setiap ada update: ganti VERSI dan isi BARU, lalu naikkan CACHE di sw.js
(() => {
  const VERSI = "1.1";
  const BARU = ["Notifikasi saat pindah menu", "Pemberitahuan update dan menu baru", "Animasi loading AI"];
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const make = (tag, text, parent) => { const e = parent.appendChild(document.createElement(tag)); e.textContent = text; return e; };

  make("style", `.rc-notif{position:fixed;left:50%;transform:translateX(-50%);width:min(92vw,360px);z-index:9999;box-sizing:border-box;
padding:12px 16px;border-radius:14px;background:#17161a;color:#f3e2b0;border:1px solid #a1843f;box-shadow:0 8px 24px #0006;font-size:14px;animation:rc-in .25s ease}
.rc-toast{top:calc(12px + env(safe-area-inset-top,0px));text-align:center;pointer-events:none}
.rc-card{bottom:calc(90px + env(safe-area-inset-bottom,0px))}
.rc-card ul{margin:8px 0;padding-left:18px}
.rc-card button{padding:8px 16px;border:0;border-radius:10px;background:#d9bd74;color:#17161a;font-weight:700}
@keyframes rc-in{from{opacity:0;margin-top:-8px}}`, document.head);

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
    popup(`Yang baru di RevCal ${VERSI}`, [...added, ...BARU], "Oke", () => { save("rc-versi", VERSI); save("rc-menus", JSON.stringify(menus)); });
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
