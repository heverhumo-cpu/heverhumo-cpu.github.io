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

 function renderProgressCompanion(){
  const home=$('[data-screen="inicio"]');
  const snapshot=window.CzeAmigoProgress?.getSnapshot?.();
  const panel=$("#ca-progress-companion");
  if(!home||!snapshot)return;
  const now=new Date();
  const monday=new Date(now);
  monday.setHours(0,0,0,0);
  monday.setDate(now.getDate()-((now.getDay()+6)%7));
  const names=["L","M","X","J","V","S","D"];
  const active=new Set(Array.isArray(snapshot.activeDates)?snapshot.activeDates:[]);
  const days=names.map((label,i)=>{
   const date=new Date(monday);date.setDate(monday.getDate()+i);
   const key=[date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
   const isActive=active.has(key);
   const isToday=key===[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
   return '<div class="ca-week-day'+(isActive?' is-active':'')+(isToday?' is-today':'')+'"><span>'+label+'</span><b>'+(isActive?'✓':'·')+'</b></div>';
  }).join("");
  const count=days?names.filter((_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);const k=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");return active.has(k);}).length:0;
  const target=3;
  const pct=Math.min(100,Math.round(count/target*100));
  const streak=Number(snapshot.streak)||0;
  const badgeCount=Array.isArray(snapshot.badges)?snapshot.badges.length:0;
  const places=Array.isArray(snapshot.discoveredDestinations)?snapshot.discoveredDestinations.length:0;
  const missions=Array.isArray(snapshot.completedMissions)?snapshot.completedMissions.length:0;
  const xp=Number(snapshot.xp)||0;
  let card=$("#ca-progress-companion");
  if(!card){
   card=document.createElement("section");card.id="ca-progress-companion";card.className="ca-progress-companion";
   const today=$("#ca-today-panel");
   if(today)today.insertAdjacentElement("afterend",card);else home.append(card);
  }
  card.innerHTML='<div class="ca-companion-head"><div><span class="ca-companion-kicker">TU AVENTURA EN DATOS</span><h2>Tu semana de aprendizaje</h2><p>Un vistazo a lo que has conseguido.</p></div><span class="ca-companion-flame">🔥</span></div><div class="ca-week-card"><div class="ca-week-top"><strong>Actividad semanal</strong><span>'+count+' / 3 días</span></div><div class="ca-week-days">'+days+'</div><div class="ca-week-meter"><span style="width:'+pct+'%"></span></div><small>'+(count>=target?'¡Objetivo semanal alcanzado!': 'Activa '+(target-count)+' día'+(target-count===1?'':'s')+' más para completar tu objetivo.')+'</small></div><div class="ca-progress-tiles"><div class="ca-progress-tile"><span>⚡</span><strong>'+xp+'</strong><small>XP acumulados</small></div><div class="ca-progress-tile"><span>🔥</span><strong>'+streak+'</strong><small>Días de racha</small></div><button type="button" class="ca-progress-tile" data-view="perfil"><span>🏅</span><strong>'+badgeCount+'</strong><small>Logros obtenidos</small></button><button type="button" class="ca-progress-tile" data-view="pasaporte"><span>📍</span><strong>'+places+'</strong><small>Lugares descubiertos</small></button></div><div class="ca-companion-footer"><span>🎯 '+missions+' misiones completadas</span><span>¡Sigue sumando experiencias!</span></div>';
 }
 function refreshCompanion(){renderProgressCompanion();}

 const collectibleBadges=[
  {id:"first-conversation",name:"Primera conversación",icon:"💬",category:"Conversación",desc:"Completa tu primera conversación en polaco."},
  {id:"first-coffee",name:"Primer café",icon:"☕",category:"Aventura",desc:"Completa la misión Un café en Polonia."},
  {id:"alphabet-friend",name:"Amigo del alfabeto",icon:"🔤",category:"Pronunciación",desc:"Domina las letras y los sonidos básicos."},
  {id:"consistency",name:"Constancia",icon:"🔥",category:"Hábitos",desc:"Mantén una racha de aprendizaje de 7 días."},
  {id:"discoverer",name:"Descubridor",icon:"🗺️",category:"Cultura",desc:"Descubre varios destinos de Polonia."},
  {id:"word-hawk",name:"Halcón de las palabras",icon:"🦅",category:"Vocabulario",desc:"Supera tu primer desafío de vocabulario."}
 ];
 const rankTreasures=[
  {id:"explorer",name:"Cofre del explorador",xp:100,icon:"🧭",reward:"Marco de explorador"},
  {id:"traveler",name:"Cofre del viajero",xp:250,icon:"🎒",reward:"Sello de viajero"},
  {id:"resident",name:"Cofre del residente",xp:500,icon:"🏅",reward:"Emblema de residente"},
  {id:"friend",name:"Cofre amigo de Polonia",xp:1000,icon:"🦅",reward:"Insignia Amigo de Polonia"}
 ];
 function renderCollectibles(){
  const home=$('[data-screen="inicio"]');
  const snapshot=window.CzeAmigoProgress?.getSnapshot?.();
  if(!home||!snapshot)return;
  let section=$("#ca-collectibles");
  if(!section){
   section=document.createElement("section");section.id="ca-collectibles";section.className="ca-collectibles";
   const progress=$("#ca-progress-companion");
   if(progress)progress.insertAdjacentElement("afterend",section);else home.append(section);
  }
  const earned=new Set(snapshot.badges||[]);
  const badges=collectibleBadges.map(b=>{
   const done=earned.has(b.id);
   return '<article class="ca-badge-item '+(done?'is-earned':'is-locked')+'"><span class="ca-badge-art">'+b.icon+'</span><span class="ca-badge-copy"><small>'+b.category+'</small><strong>'+b.name+'</strong><em>'+b.desc+'</em></span><span class="ca-badge-state">'+(done?'✓':'🔒')+'</span></article>';
  }).join("");
  const xp=Number(snapshot.xp)||0;
  const treasures=rankTreasures.map(t=>{
   const open=xp>=t.xp;
   return '<button type="button" class="ca-treasure '+(open?'is-open':'is-closed')+'" data-treasure="'+t.id+'" aria-expanded="false" '+(open?'':'disabled')+'><span class="ca-treasure-chest">'+(open?'🎁':'🧰')+'</span><span class="ca-treasure-copy"><strong>'+t.name+'</strong><small>'+t.xp.toLocaleString("es-ES")+' XP · '+(open?'Disponible para descubrir':'Te faltan '+(t.xp-xp)+' XP')+'</small><em class="ca-treasure-reward" hidden>Recompensa: '+t.reward+'</em></span><span class="ca-treasure-arrow">'+(open?'＋':'🔒')+'</span></button>';
  }).join("");
  section.innerHTML='<div class="ca-collect-head"><div><span class="ca-collect-kicker">COLECCIÓN DE AVENTURA</span><h2>Tu cofre de recompensas</h2><p>Insignias que ya has ganado y cofres que podrás descubrir con tu XP.</p></div><span class="ca-collect-icon">✨</span></div><div class="ca-collect-summary"><strong>'+earned.size+' / '+collectibleBadges.length+'</strong><span>insignias conseguidas</span><span class="ca-collect-summary-bar"><i style="width:'+Math.round(earned.size/collectibleBadges.length*100)+'%"></i></span></div><div class="ca-badge-grid">'+badges+'</div><div class="ca-treasure-heading"><strong> cofres de rango</strong><small>Se desbloquean con tu experiencia acumulada.</small></div><div class="ca-treasure-list">'+treasures+'</div><p class="ca-collect-note">Los cofres son recompensas visuales de colección: no suman XP ni alteran tu progreso.</p>';
 }
 function toggleTreasure(event){
  const button=event.target.closest("[data-treasure]");
  if(!button||button.disabled)return;
  const opened=button.getAttribute("aria-expanded")==="true";
  button.setAttribute("aria-expanded",String(!opened));
  const reward=button.querySelector(".ca-treasure-reward");
  if(reward)reward.hidden=opened;
  const arrow=button.querySelector(".ca-treasure-arrow");
  if(arrow)arrow.textContent=opened?"＋":"✓";
  button.classList.toggle("is-revealed",!opened);
 }

 function boot(){mount();mascotTalk();renderProgressCompanion();renderCollectibles();}
 window.addEventListener('focus',refreshCompanion);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCompanion();});
 window.addEventListener('czeamigo:progress-updated',()=>{refreshCompanion();renderCollectibles();});
 document.addEventListener('click',toggleTreasure);
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
