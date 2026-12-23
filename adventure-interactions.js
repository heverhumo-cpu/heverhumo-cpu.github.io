/* CZEŚĆ AMIGO · MICROINTERACCIONES DE AVENTURA */
(() => {
  "use strict";
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  document.addEventListener("pointerdown", event => {
    const card = event.target.closest(".feature-card,.mission-card,.level-card,.daily-adventure-option,.primary-button");
    if (!card || reduced || card.disabled) return;
    const rect = card.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "ca-tap-ripple";
    dot.style.left = (event.clientX - rect.left) + "px";
    dot.style.top = (event.clientY - rect.top) + "px";
    card.append(dot);
    dot.addEventListener("animationend", () => dot.remove(), {once:true});
  }, {passive:true});

  function watchXp(){
    const xp = document.getElementById("home-xp");
    const panel = document.querySelector("#inicio .home-xp-card");
    if (!xp || !panel || xp.dataset.caWatched) return;
    xp.dataset.caWatched = "true";
    let previous = xp.textContent.trim();
    new MutationObserver(() => {
      const current = xp.textContent.trim();
      if (current === previous) return;
      previous = current;
      panel.classList.remove("ca-xp-updated");
      void panel.offsetWidth;
      panel.classList.add("ca-xp-updated");
      window.setTimeout(() => panel.classList.remove("ca-xp-updated"), 1100);
    }).observe(xp,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watchXp,{once:true});
  else watchXp();
  document.addEventListener("click", event => {
    const option = event.target.closest(".daily-adventure-option");
    if (!option || reduced) return;
    option.classList.add("ca-answer-pressed");
    window.setTimeout(()=>option.classList.remove("ca-answer-pressed"),240);
  });
})();
