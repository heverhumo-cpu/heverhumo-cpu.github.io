/* CZEŚĆ AMIGO · MAPA DE AVENTURA DEL INICIO */
(() => {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const steps=[
  {id:"start",n:"01",emoji:"👋",title:"Primeros pasos",desc:"Aprende a saludar y presentarte.",tag:"A0 · COMIENZA",view:"cursos",tone:"blue"},
  {id:"cafe",n:"02",emoji:"☕",title:"Un café en Polonia",desc:"Pide algo con seguridad en una cafetería.",tag:"MISIÓN · +20 XP",view:"misiones",tone:"orange"},
  {id:"speak",n:"03",emoji:"🗣️",title:"Pierde el miedo a hablar",desc:"Escucha, repite y practica tu pronunciación.",tag:"PRÁCTICA",view:"laboratorio",tone:"violet"},
  {id:"explore",n:"04",emoji:"🗺️",title:"Descubre Polonia",desc:"Conoce ciudades, cultura y lugares reales.",tag:"EXPLORACIÓN",view:"pasaporte",tone:"teal"}
 ];
 function mount(){
  const home=$('[data-screen="inicio"]');
  const welcome=$(".welcome",home);
  if(!home||!welcome||$("#ca-adventure-map"))return;
  const section=document.createElement("section");
  section.id="ca-adventure-map";
  section.className="ca-adventure-map section-block";
  section.innerHTML='<div class="ca-map-heading"><div><span class="eyebrow">TU VIAJE, A TU RITMO</span><h2>Tu camino por Polonia</h2><p>Completa pequeñas aventuras y avanza paso a paso.</p></div><div class="ca-map-stamp">🇵🇱<span>MAPA<br>DE AVENTURA</span></div></div><div class="ca-map-track" role="list"></div><div class="ca-map-footer"><span class="ca-map-encouragement">Cada paso cuenta. ¡Álex te acompaña!</span><button type="button" class="ca-map-all" data-view="misiones">Ver todas las misiones <span>→</span></button></div>';
  const track=$(".ca-map-track",section);
  steps.forEach((step,i)=>{
   const node=document.createElement("button");
   node.type="button";node.className="ca-map-stop ca-tone-"+step.tone;node.dataset.view=step.view;node.setAttribute("role","listitem");
   node.innerHTML='<span class="ca-map-node"><span class="ca-map-emoji">'+step.emoji+'</span><span class="ca-map-number">'+step.n+'</span></span><span class="ca-map-stop-copy"><span class="ca-map-tag">'+step.tag+'</span><strong>'+step.title+'</strong><span>'+step.desc+'</span></span><span class="ca-map-arrow" aria-hidden="true">↗</span>';
   track.append(node);
  });
  welcome.insertAdjacentElement("afterend",section);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
