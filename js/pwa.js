"use strict";
{
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

  const foot = document.querySelector(".foot");
  const box = document.createElement("div");
  box.className = "app-actions";
  box.innerHTML = '<button type="button">Pasang aplikasi</button><button type="button">Bagikan ke teman</button><small aria-live="polite"></small>';
  foot.querySelector(".copy").before(box);
  const [install, share] = box.querySelectorAll("button");
  const note = box.querySelector("small");

  let prompt = null;
  addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    prompt = event;
  });
  install.onclick = async () => {
    if (prompt) {
      prompt.prompt();
      await prompt.userChoice;
      prompt = null;
    } else {
      note.textContent = "Android: menu ⋮ lalu Instal aplikasi. iPhone: di Safari, tombol Bagikan lalu Tambah ke Layar Utama.";
    }
  };
  share.onclick = async () => {
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: "RevCal", text: "Kalkulator serbaguna gratis", url });
      else {
        await navigator.clipboard.writeText(url);
        note.textContent = "Link disalin.";
      }
    } catch {}
  };
}
