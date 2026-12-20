/* Cześć Amigo · Carga controlada de Google AdSense */
(() => {
  "use strict";
  if (new URLSearchParams(location.search).get("app") === "android") return;
  let started = false;

  function start() {
    if (started) return;
    started = true;
    const config = window.CZE_AMIGO_ADS_CONFIG || {};
    const publisherId = String(config.publisherId || "");
    if (config.enabled !== true || !/^ca-pub-\d{16}$/.test(publisherId)) return;

    const placements = [...document.querySelectorAll("[data-ad-slot-key]")].map(node => ({
      node,
      slot: String(config.slots?.[node.dataset.adSlotKey] || "")
    })).filter(item => /^\d{6,}$/.test(item.slot));

    if (!placements.length) return;

    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(publisherId);
    script.onload = () => {
      placements.forEach(({node, slot}) => {
        const ad = document.createElement("ins");
        ad.className = "adsbygoogle";
        ad.style.display = "block";
        ad.dataset.adClient = publisherId;
        ad.dataset.adSlot = slot;
        ad.dataset.adFormat = "auto";
        ad.dataset.fullWidthResponsive = "true";
        node.appendChild(ad);
        node.hidden = false;
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (error) {
          console.warn("No se pudo inicializar un espacio publicitario.", error);
          node.hidden = true;
        }
      });
    };
    script.onerror = () => console.warn("Google AdSense no se pudo cargar.");
    document.head.appendChild(script);
  }

  let ageAccepted = false;
  try { ageAccepted = localStorage.getItem("ca-age-16-v1") === "accepted"; } catch (_) {}
  if (ageAccepted) start();
  else window.addEventListener("ca:age-confirmed", start, {once: true});
})();
