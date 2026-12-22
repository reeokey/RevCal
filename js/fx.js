"use strict";
[...nav.children].forEach((b,i)=>b.style.animationDelay=i*.04+"s");
const FORMULA=["Luas lingkaran = π × r²","Pythagoras: a² + b² = c²","Bunga majemuk: A = P(1 + r/n)^(nt)","Kecepatan = jarak ÷ waktu","BMI = berat ÷ tinggi²","Hukum Ohm: V = I × R"];
const baseDash=renderDash;
renderDash=()=>{
  baseDash();
  const g=dash.firstElementChild,h=new Date().getHours();
  const hero=add(g,`<div class="hero"><h2>Selamat ${h<11?"pagi":h<15?"siang":h<19?"sore":"malam"}</h2><b id="clock"></b><p></p></div>`,g.firstChild);
  hero.querySelector("p").textContent="Rumus hari ini · "+FORMULA[new Date().getDate()%FORMULA.length];
  const wrap=add(g,'<div class="cats"></div>',byId("dFav").parentElement);
  [...nav.children].filter(b=>!["dash","set"].includes(b.dataset.view)).forEach((b,i)=>{
    const v=b.dataset.view,n=cards.filter(c=>c.view===v).length,el=add(wrap,`<button class="panel cat" style="--h:${(225+i*29)%360}"><span>${icon(v)}</span><strong></strong><small>${n?n+" alat":"Buka"}</small></button>`);
    el.querySelector("strong").textContent=b.textContent.trim();el.onclick=()=>openView(v);
  });
  if(!matchMedia("(prefers-reduced-motion:reduce)").matches)g.querySelectorAll(".stat b").forEach(el=>{const end=+el.textContent,t0=performance.now();const step=t=>{const p=Math.min(1,(t-t0)/800);el.textContent=Math.round(end*p);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
  tick();
};
const tick=()=>{const c=byId("clock");if(c)c.textContent=new Date().toLocaleTimeString("id-ID")};
setInterval(tick,1000);
openView("dash");
