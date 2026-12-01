// City Keukens – gedeelde scripts voor index.html en projecten.html

const icoon = {
  sluit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  vorige: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
  volgende: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'
};

// ---------- Mobiel menu ----------
const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-links");
if (toggle && menu) {
  const tekst = toggle.querySelector(".menu-tekst");
  const zet = open => {
    menu.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    tekst.textContent = open ? "Sluiten" : "Menu";
  };
  toggle.addEventListener("click", () => zet(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => zet(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) { zet(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", e => { if (e.matches) zet(false); });
}

// ---------- Lightbox ----------
// openLightbox(items, index): items = [{ src, label }]
const lb = document.createElement("div");
lb.className = "lightbox";
lb.setAttribute("role", "dialog");
lb.setAttribute("aria-modal", "true");
lb.setAttribute("aria-label", "Foto bekijken");
lb.setAttribute("aria-hidden", "true");
lb.innerHTML = `
  <div class="lb-balk">
    <p class="lb-titel"></p>
    <button class="lb-btn lb-sluit" type="button">Sluiten ${icoon.sluit}</button>
  </div>
  <div class="lb-beeld"><img alt=""></div>
  <div class="lb-voet">
    <button class="lb-btn lb-vorige" type="button" aria-label="Vorige foto">${icoon.vorige}</button>
    <span class="lb-teller" aria-live="polite"></span>
    <button class="lb-btn lb-volgende" type="button" aria-label="Volgende foto">${icoon.volgende}</button>
  </div>`;
document.body.appendChild(lb);

const lbImg = lb.querySelector("img");
const lbTitel = lb.querySelector(".lb-titel");
const lbTeller = lb.querySelector(".lb-teller");
let lbItems = [], lbIndex = 0, laatsteFocus = null;

function toonFoto() {
  const item = lbItems[lbIndex];
  lbImg.src = item.src;
  lbImg.alt = `${item.label}, foto ${lbIndex + 1} van ${lbItems.length}`;
  lbTitel.textContent = item.label;
  lbTeller.textContent = `${lbIndex + 1} / ${lbItems.length}`;
  // volgende foto alvast laden
  const volgende = lbItems[(lbIndex + 1) % lbItems.length];
  if (volgende) { const v = new Image(); v.src = volgende.src; }
}
window.openLightbox = (items, index = 0) => {
  lbItems = items; lbIndex = index; laatsteFocus = document.activeElement;
  toonFoto();
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  lb.querySelector(".lb-sluit").focus();
};
function sluitLb() {
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (laatsteFocus) laatsteFocus.focus();
}
const stap = d => { lbIndex = (lbIndex + d + lbItems.length) % lbItems.length; toonFoto(); };
lb.querySelector(".lb-sluit").addEventListener("click", sluitLb);
lb.querySelector(".lb-vorige").addEventListener("click", () => stap(-1));
lb.querySelector(".lb-volgende").addEventListener("click", () => stap(1));
lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-beeld")) sluitLb(); });
document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "Escape") sluitLb();
  if (e.key === "ArrowLeft") stap(-1);
  if (e.key === "ArrowRight") stap(1);
  if (e.key === "Tab") { // focus binnen de dialoog houden
    const knoppen = [...lb.querySelectorAll("button")];
    const i = knoppen.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); knoppen.at(-1).focus(); }
    else if (!e.shiftKey && i === knoppen.length - 1) { e.preventDefault(); knoppen[0].focus(); }
  }
});
let touchX = null;
lb.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) stap(dx < 0 ? 1 : -1);
  touchX = null;
});

// ---------- Projecten op de homepage ----------
document.querySelectorAll("[data-project]").forEach(kaart => {
  const lijst = (window.GALLERY && window.GALLERY.projecten[kaart.dataset.project]) || [];
  const titel = kaart.querySelector("h3").textContent;
  const teller = kaart.querySelector("[data-teller]");
  if (teller) teller.textContent = `${lijst.length} foto's`;
  const knop = kaart.querySelector(".proj-open");
  if (knop) {
    knop.querySelector(".sr-only").textContent = `${titel}, ${lijst.length} foto's bekijken`;
    knop.addEventListener("click", () => openLightbox(lijst.map(src => ({ src, label: titel })), 0));
  }
});

// ---------- Projectenpagina: filters en galerij ----------
const galerij = document.getElementById("galerij");
if (galerij && window.GALLERY) {
  const G = window.GALLERY;
  // Extra foto's uit de mediabibliotheek bij kasten en maatwerk
  const extraMaatwerk = [
    "img/extra/By-Tess-Fotografie-19-Large.jpg",
    "img/extra/By-Tess-Fotografie-20-Large.jpg",
    "img/extra/By-Tess-Fotografie-17-Large.jpg",
    "img/extra/By-Tess-Fotografie-Large.jpg",
    "img/By-Tess-Fotografie-13-Large-1.jpg"
  ];
  const sets = {
    landelijk: G.landelijk,
    modern: G.modern,
    rustiek: [...G.projecten["rustiek-eiken"], ...G.projecten["spoelbank-schuur"]],
    wandkast: [...extraMaatwerk, ...G.wandkast]
  };
  // Labels per categorie, enkelvoud, voor alt en lightbox
  const fotoLabel = { landelijk: "Landelijke keuken", modern: "Moderne keuken", rustiek: "Keuken in hout", wandkast: "Maatwerk" };
  const lijst = k => sets[k].map(src => ({ src, label: fotoLabel[k], k }));
  // "Alle" toont elke foto één keer (rustiek overlapt met landelijk)
  const gezien = new Set();
  const alle = ["landelijk", "modern", "rustiek", "wandkast"].flatMap(lijst).filter(i => !gezien.has(i.src) && gezien.add(i.src));
  const filters = [...document.querySelectorAll(".filter")];
  const geldig = ["alle", ...Object.keys(sets)];

  filters.forEach(f => {
    const k = f.dataset.filter;
    const n = k === "alle" ? alle.length : sets[k].length;
    f.insertAdjacentHTML("beforeend", ` <span class="aantal">${n}</span>`);
  });

  function toon(filter) {
    const items = filter === "alle" ? alle : lijst(filter);
    const staand = window.STAAND || new Set();
    filters.forEach(x => x.setAttribute("aria-pressed", String(x.dataset.filter === filter)));
    galerij.innerHTML = "";
    const frag = document.createDocumentFragment();
    items.forEach((item, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `${item.label}, foto ${idx + 1} vergroten`);
      const [w, h] = staand.has(item.src) ? [720, 1080] : [1620, 1080];
      b.innerHTML = `<img src="${item.src}" alt="${item.label}" width="${w}" height="${h}" loading="lazy" decoding="async">`;
      b.addEventListener("click", () => openLightbox(items, idx));
      frag.appendChild(b);
    });
    galerij.appendChild(frag);
  }
  // Filter uit de url: projecten.html?filter=modern of projecten.html#modern
  const uitUrl = () => {
    const q = location.hash.slice(1) || new URLSearchParams(location.search).get("filter");
    return geldig.includes(q) ? q : "alle";
  };
  filters.forEach(f => f.addEventListener("click", () => {
    const k = f.dataset.filter;
    toon(k);
    const url = new URL(location.href);
    url.hash = "";
    if (k === "alle") url.searchParams.delete("filter"); else url.searchParams.set("filter", k);
    history.replaceState(null, "", url);
  }));
  window.addEventListener("hashchange", () => toon(uitUrl()));
  toon(uitUrl());
}

// ---------- Contactformulier: opent een e-mail met de ingevulde gegevens ----------
const form = document.querySelector("#contact-form");
if (form) {
  const melding = form.querySelector(".melding");
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const d = new FormData(form);
    const body =
      `Naam: ${d.get("naam")}\nTelefoon: ${d.get("telefoon") || "-"}\nE-mail: ${d.get("email")}\n` +
      `Onderwerp: ${d.get("onderwerp")}\n\n${d.get("bericht")}`;
    window.location.href =
      `mailto:info@citykeukens.nl?subject=${encodeURIComponent("Aanvraag via website: " + d.get("onderwerp"))}&body=${encodeURIComponent(body)}`;
    if (melding) melding.hidden = false;
  });
}

// ---------- Showroombalk: openingstijd van vandaag ----------
const vandaagEl = document.querySelector("[data-vandaag]");
if (vandaagEl) {
  const dag = new Date().getDay();
  vandaagEl.textContent = dag === 0 ? "Vandaag gesloten" : dag === 6 ? "Vandaag op afspraak" : "Vandaag open 09:00–17:00";
}
const tijdenPop = document.querySelector(".sb-tijden");
if (tijdenPop) {
  document.addEventListener("click", e => { if (tijdenPop.open && !tijdenPop.contains(e.target)) tijdenPop.open = false; });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && tijdenPop.open) { tijdenPop.open = false; tijdenPop.querySelector("summary").focus(); }
  });
}

// ---------- Van tekening tot keuken: de lijnen tekenen zich één keer ----------
const tekening = document.querySelector("[data-tekening]");
const rustig = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (tekening && !rustig && "IntersectionObserver" in window) {
  tekening.classList.add("klaar");
  const io = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      requestAnimationFrame(() => tekening.classList.add("teken"));
      io.disconnect();
    }
  }, { threshold: 0.55 });
  io.observe(tekening);
}

// ---------- Stijlenkiezer: tabs met pijltjestoetsen ----------
const tablist = document.querySelector(".stijlen [role=tablist]");
if (tablist) {
  const tabs = [...tablist.querySelectorAll("[role=tab]")];
  const beelden = [...document.querySelectorAll("[data-stijl-beelden] img")];
  const kies = (tab, focus) => {
    tabs.forEach(t => {
      const aan = t === tab;
      t.setAttribute("aria-selected", String(aan));
      t.tabIndex = aan ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !aan;
    });
    const stijl = tab.id.replace("tab-", "");
    beelden.forEach(img => {
      const aan = img.dataset.stijl === stijl;
      img.classList.toggle("actief", aan);
      if (aan) { img.removeAttribute("aria-hidden"); img.loading = "eager"; } else img.setAttribute("aria-hidden", "true");
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => kies(t, false));
    t.addEventListener("keydown", e => {
      const n = tabs.length;
      const doel = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (doel === undefined) return;
      e.preventDefault();
      kies(tabs[(doel + n) % n], true);
    });
  });
  // Beelden alvast laden zodra de sectie in de buurt komt, zodat de crossfade direct werkt
  if ("IntersectionObserver" in window) {
    const vooraf = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { beelden.forEach(img => { img.loading = "eager"; }); vooraf.disconnect(); }
    }, { rootMargin: "600px" });
    vooraf.observe(tablist);
  }
}

// ---------- Jaartal in de footer ----------
document.querySelectorAll(".jaar").forEach(el => { el.textContent = new Date().getFullYear(); });

// ---------- Film: eigen startknop, daarna gewone bediening ----------
const film = document.querySelector("[data-film]");
if (film) {
  const v = film.querySelector("video");
  film.querySelector(".film-start").addEventListener("click", () => {
    film.classList.add("speelt");
    v.controls = true;
    v.play().catch(() => {});
    v.focus();
  });
}
