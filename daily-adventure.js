/* CZEŚĆ AMIGO · RETO DIARIO */
(() => {
 "use strict";
 const questions=[{"pl":"Dzień dobry","es":"Buenos días","opts":["Buenas noches","Buenos días","Hasta luego"],"correct":1,"tip":"Se utiliza como saludo formal durante el día."},{"pl":"Dziękuję","es":"Gracias","opts":["Por favor","Perdón","Gracias"],"correct":2,"tip":"Dziękuję se usa para dar las gracias."},{"pl":"Poproszę kawę","es":"Un café, por favor","opts":["Un café, por favor","¿Cuánto cuesta?","Tengo hambre"],"correct":0,"tip":"Poproszę es una forma cortés de pedir algo."},{"pl":"Gdzie jest dworzec?","es":"¿Dónde está la estación?","opts":["¿Dónde está la estación?","¿A qué hora sale?","¿Dónde vives?"],"correct":0,"tip":"Gdzie pregunta por un lugar: ¿dónde?"}];
 const $=(s,r=document)=>r.querySelector(s);
 const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
 function mount(){
  const home=$('[data-screen="inicio"]');
  if(!home||$("#daily-adventure"))return;
  const day=dateKey();
  const q=questions[Math.abs([...day].reduce((n,c)=>n+c.charCodeAt(0),0))%questions.length];
  const section=document.createElement("section");
  section.id="daily-adventure";section.className="daily-adventure section-block";
  section.innerHTML='<div class="daily-adventure-head"><div><span class="eyebrow">UN MINUTO DE POLACO</span><h2>Reto diario</h2></div><span class="daily-adventure-reward">⚡ +10 XP</span></div><div class="daily-adventure-card"><div class="daily-adventure-mascot" aria-hidden="true">🦅</div><div class="daily-adventure-content"><p class="daily-adventure-intro">Álex tiene una pregunta para ti:</p><h3 class="daily-adventure-question"></h3><div class="daily-adventure-options" role="group" aria-label="Elige la traducción"></div><p class="daily-adventure-feedback" aria-live="polite"></p><div class="daily-adventure-foot"><span>Una oportunidad al día · sin perder XP</span><span class="daily-adventure-date"></span></div></div></div>';
  $(".daily-adventure-question",section).textContent="¿Qué significa «"+q.pl+"»?";
  $(".daily-adventure-date",section).textContent=day.split("-").reverse().join("/");
  const options=$(".daily-adventure-options",section);
  const feedback=$(".daily-adventure-feedback",section);
  const key="ca-daily-challenge-"+day;
  const saved=localStorage.getItem(key);
  function finish(already=false){
   options.querySelectorAll("button").forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add("is-right");});
   feedback.className="daily-adventure-feedback is-success";
   feedback.textContent=already?"¡Reto de hoy completado! Vuelve mañana para otro.":"¡Correcto! "+q.tip+" Has ganado 10 XP.";
   $(".daily-adventure-reward",section).textContent=already?"✓ COMPLETADO":"🎉 +10 XP";
   if(window.CzeAmigoMascot?.say)window.CzeAmigoMascot.say("¡Muy bien! Has superado el reto diario.","proud");
  }
  q.opts.forEach((label,i)=>{
   const b=document.createElement("button");b.type="button";b.className="daily-adventure-option";b.textContent=label;
   b.addEventListener("click",()=>{
    if(localStorage.getItem(key))return;
    if(i===q.correct){
     const result=window.CzeAmigoProgress?.award("daily-"+day,10,"Reto diario","daily-challenge");
     if(result?.awarded){localStorage.setItem(key,"done");finish(false);}
     else if(result?.duplicate){localStorage.setItem(key,"done");finish(true);}
     else{feedback.textContent="No se pudo guardar el progreso. Comprueba tu conexión e inténtalo de nuevo.";feedback.className="daily-adventure-feedback is-error";}
    }else{
     b.classList.add("is-wrong");b.disabled=true;feedback.textContent="Casi. Prueba otra respuesta; todavía puedes conseguir los XP.";feedback.className="daily-adventure-feedback is-error";
     if(window.CzeAmigoMascot?.say)window.CzeAmigoMascot.say("No pasa nada. Prueba otra vez, ¡tú puedes!","thinking");
    }
   });
   options.append(b);
  });
  if(saved==="done")finish(true);
  const progress=home.querySelector(".section-block .home-xp-card")?.closest(".section-block");
  if(progress)progress.insertAdjacentElement("afterend",section);else home.prepend(section);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
