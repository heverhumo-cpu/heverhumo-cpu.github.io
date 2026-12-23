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

  // Panel de acción inmediata: el usuario elige cómo quiere practicar hoy.
  if(!$("#ca-today-panel")){
   const panel=document.createElement("section");
   panel.id="ca-today-panel";
   panel.className="ca-today-panel";
   panel.innerHTML='<div class="ca-today-top"><div><span class="ca-today-kicker">TU SIGUIENTE PASO</span><h2>¿Qué te apetece practicar?</h2><p>Elige una actividad y continúa tu aventura.</p></div><span class="ca-today-spark" aria-hidden="true">✦</span></div><div class="ca-today-actions"><button type="button" class="ca-today-action ca-today-course" data-view="cursos"><span class="ca-today-icon">📘</span><span><strong>Aprender algo nuevo</strong><small>Continúa con tus cursos</small></span><b>→</b></button><button type="button" class="ca-today-action ca-today-mission" data-view="misiones"><span class="ca-today-icon">🎯</span><span><strong>Resolver una misión</strong><small>Practica una situación real</small></span><b>→</b></button><button type="button" class="ca-today-action ca-today-speak" data-view="laboratorio"><span class="ca-today-icon">🎙️</span><span><strong>Entrenar pronunciación</strong><small>Escucha y habla en polaco</small></span><b>→</b></button></div>';
   section.insertAdjacentElement("afterend",panel);
  }
 }
 function mascotTalk(){
  const mascot=$(".welcome-mascot");
  if(!mascot||mascot.dataset.caTalkReady)return;
  mascot.dataset.caTalkReady="true";
  const lines=["¡Cześć! ¿Listo para tu próxima aventura?","Un poquito de polaco cada día hace la diferencia. ¡Vamos!","¡Toca una misión y ganemos XP juntos!","Nie bój się mówić. ¡No tengas miedo de hablar!"];
  const bubble=document.createElement("span");
  bubble.className="ca-alex-speech";bubble.setAttribute("role","status");bubble.hidden=true;mascot.append(bubble);
  const speak=()=>{
   bubble.textContent=lines[Math.floor(Math.random()*lines.length)];bubble.hidden=false;
   mascot.classList.remove("ca-alex-cheer");void mascot.offsetWidth;mascot.classList.add("ca-alex-cheer");
   window.clearTimeout(mascot._caBubbleTimer);mascot._caBubbleTimer=window.setTimeout(()=>{bubble.hidden=true;},4200);
  };
  mascot.addEventListener("click",speak);
  mascot.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();speak();}});
 }
 function boot(){mount();mascotTalk();}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
