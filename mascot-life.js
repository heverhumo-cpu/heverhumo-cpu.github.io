/* CZEŚĆ AMIGO · ÁLEX, COMPAÑERO INTERACTIVO */
(() => {
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const phrases=[
  {pl:"Cześć!",es:"¡Hola!",pron:"CHÉSHCH"},
  {pl:"Dzień dobry!",es:"¡Buenos días!",pron:"DYÉÑ DÓ-bri"},
  {pl:"Dziękuję!",es:"Gracias.",pron:"dyén-KÚ-ye"},
  {pl:"Proszę.",es:"Por favor / De nada.",pron:"PRÓ-she"}
 ];
 const contextual={
  inicio:"¡Qué bueno verte! Soy Álex. ¿Qué aventura vamos a explorar hoy?",
  misiones:"¡A la aventura! Lee la situación y piensa cómo responderías en Polonia.",
  cursos:"Estoy aquí para acompañarte. Escucha, observa la pronunciación y prueba.",
  pasaporte:"¡Vamos a descubrir Polonia! Cada ciudad tiene algo nuevo que enseñarte.",
  perfil:"¡Buen trabajo! Mira todo lo que has avanzado. Cada paso cuenta.",
  laboratorio:"¡Hora de practicar! Equivocarse también forma parte del aprendizaje.",
  polonia:"¡Explorador en marcha! Vamos a conocer Polonia palabra por palabra."
 };
 let toggle,bubble,message,quizArea,quizIndex=0,currentQuiz=phrases[0],idleTimer;
 function mood(value="calm"){
  if(!toggle)return;
  toggle.classList.remove("is-excited","is-thinking","is-proud","is-idle","alex-pose-hello","alex-pose-correct","alex-pose-win","alex-pose-xp","alex-pose-think","alex-pose-study","alex-pose-explore","alex-pose-cheer","alex-pose-award");
  toggle.classList.add("is-"+value);
  const poseMap={calm:1,idle:1,excited:8,thinking:5,proud:2,study:6,explore:7};
  const poseNumber=poseMap[value]||1;
  toggle.classList.add("alex-pose-"+({1:"hello",2:"correct",3:"win",4:"xp",5:"think",6:"study",7:"explore",8:"cheer",9:"award"}[poseNumber]));
  const alexImage=$("img",toggle);
  if(alexImage){
   const nextSrc="assets/alex-pose-"+poseNumber+".webp?v=20261224-hd-poses-02";
   if(!alexImage.src.endsWith(nextSrc))alexImage.src=nextSrc;
   alexImage.style.display="block";
  }
  document.querySelectorAll(".eagle-mascot").forEach(el=>{
   el.classList.remove("mood-excited","mood-thinking","mood-proud","mood-calm");
   el.classList.add("mood-"+(value==="idle"?"calm":value));
  });
 }
 function say(text,value="calm",open=true){
  if(message)message.textContent=text;
  mood(value);
  if(open&&bubble){bubble.hidden=false;toggle.setAttribute("aria-expanded","true");}
  resetIdle();
 }
 function resetIdle(){
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>{if(bubble?.hidden)mood("idle");},90000);
 }
 function speak(text){
  if(window.CzeAmigoAudio?.playText){window.CzeAmigoAudio.playText(text);mood("excited");return true;}
  if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){say("Este navegador no permite reproducir audio. Puedes leer la pronunciación en pantalla.","thinking");return false;}
  const synth=window.speechSynthesis,voice=synth.getVoices().find(v=>/^pl([-_]|$)/i.test(v.lang));
  if(!voice){say("No hay una grabación ni una voz polaca disponible para esta expresión.","thinking");return false;}
  synth.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="pl-PL";utterance.voice=voice;utterance.rate=.88;utterance.pitch=1.08;
  utterance.onstart=()=>mood("excited");utterance.onend=()=>mood("proud");synth.speak(utterance);return true;
 }
 function renderQuiz(){
  currentQuiz=phrases[quizIndex++%phrases.length];
  quizArea.replaceChildren();
  const prompt=document.createElement("p");prompt.className="alex-quiz-prompt";
  prompt.textContent="¿Qué significa «"+currentQuiz.pl+"»?";
  const choices=document.createElement("div");choices.className="alex-quiz-options";
  const distractors=phrases.filter(x=>x!==currentQuiz).slice(0,2).map(x=>x.es);
  [currentQuiz.es,...distractors].sort(()=>Math.random()-.5).forEach(option=>{
   const b=document.createElement("button");b.type="button";b.textContent=option;b.dataset.alexAnswer=option;choices.append(b);
  });
  const hint=document.createElement("small");hint.className="alex-quiz-hint";hint.textContent="Pronunciación: "+currentQuiz.pron;
  quizArea.append(prompt,choices,hint);
 }
 function build(){
  if($(".eagle-companion"))return;
  const root=document.createElement("aside");root.className="eagle-companion";root.setAttribute("aria-label","Álex, tu compañero de polaco");
  root.innerHTML=`
   <section class="eagle-companion-bubble" id="alex-companion-panel" hidden aria-live="polite">
    <div class="alex-bubble-heading"><strong>Álex · Tu compañero</strong><button type="button" class="alex-close" aria-label="Cerrar">×</button></div>
    <p class="alex-message">¡Hola! Soy Álex. Estoy aquí para aprender polaco contigo.</p>
    <div class="alex-quiz" hidden></div>
    <div class="alex-actions">
     <button type="button" data-alex-action="phrase">🇵🇱 Una palabra</button>
     <button type="button" data-alex-action="quiz">🧠 Mini reto</button>
     <button type="button" data-alex-action="voice">🔊 Escuchar saludo</button>
     <button type="button" data-alex-action="cheer">💚 Dame ánimo</button>
    </div>
    <small class="alex-companion-tip">Tócame cuando quieras para practicar.</small>
   </section>
   <button type="button" class="eagle-companion-toggle is-idle" aria-controls="alex-companion-panel" aria-expanded="false" aria-label="Hablar con Álex">
    <img src="assets/alex-pose-1.webp?v=20261224-hd-poses-02" alt="" draggable="false"><span class="alex-companion-dot" aria-hidden="true"></span>
   </button>`;
  document.body.append(root);
  toggle=$(".eagle-companion-toggle",root);bubble=$(".eagle-companion-bubble",root);
  message=$(".alex-message",root);quizArea=$(".alex-quiz",root);
  toggle.addEventListener("click",()=>{
   const opening=bubble.hidden;bubble.hidden=!opening;toggle.setAttribute("aria-expanded",String(opening));
   if(opening)say(contextual[activeView()]||contextual.inicio,"excited");else mood("idle");
  });
  $(".alex-close",root).addEventListener("click",()=>{bubble.hidden=true;toggle.setAttribute("aria-expanded","false");mood("idle");});
  root.addEventListener("click",event=>{
   const action=event.target.closest("[data-alex-action]");
   if(action){
    if(action.dataset.alexAction==="phrase"){
     const item=phrases[quizIndex++%phrases.length];say(item.pl+" — "+item.es+" Pronunciación: "+item.pron+".","proud");
    }else if(action.dataset.alexAction==="quiz"){
     quizArea.hidden=false;renderQuiz();say("¡Vamos con un reto! ¿Qué significa esta expresión?","thinking");
    }else if(action.dataset.alexAction==="voice"){
     say("¡Escucha cómo suena mi saludo!","excited");speak("Cześć! Czy rozumiesz zadanie?");
    }else if(action.dataset.alexAction==="cheer"){
     say("¡Tú puedes! No necesitas hacerlo perfecto. Un pequeño paso cada día te acerca a hablar polaco.","proud");
    }
   }
   const answer=event.target.closest("[data-alex-answer]");
   if(answer){
    if(answer.dataset.alexAnswer===currentQuiz.es){
     answer.classList.add("is-correct");say("¡Exacto! "+currentQuiz.pl+" significa «"+currentQuiz.es+"». ¡Muy bien!","proud");quizArea.hidden=true;
    }else{answer.classList.add("is-wrong");say("Casi. No pasa nada: vuelve a mirar la pista y prueba otra vez.","thinking");}
   }
  });
  resetIdle();
 }
 function bindHeroAlex(){
  const hero=$(".welcome-mascot");
  if(!hero||hero.dataset.alexTapBound)return;
  hero.dataset.alexTapBound="true";
  const animate=()=>{
   hero.classList.remove("alex-tapped");
   void hero.offsetWidth;
   hero.classList.add("alex-tapped");
   hero.setAttribute("aria-pressed","true");
   clearTimeout(hero._alexTapTimer);
   hero._alexTapTimer=setTimeout(()=>{
    hero.classList.remove("alex-tapped");
    hero.setAttribute("aria-pressed","false");
   },900);
   say("¡Je, je! ¡Vamos a aprender polaco juntos!","excited");
  };
  hero.addEventListener("click",animate);
  hero.addEventListener("keydown",event=>{
   if(event.key==="Enter"||event.key===" "){event.preventDefault();animate();}
  });
 }
 function celebrateMission(detail={}){
  if(!toggle)return;
  const title=String(detail.title||"");
  if(message)message.textContent="¡Misión completada"+(title?": "+title:"")+"! ¡Lo hiciste genial! ¡Vamos por la siguiente aventura!";
  if(bubble){bubble.hidden=false;toggle.setAttribute("aria-expanded","true");}
  toggle.classList.remove("alex-pose-hello","alex-pose-correct","alex-pose-xp","alex-pose-think","alex-pose-study","alex-pose-explore","alex-pose-cheer","alex-pose-award","alex-pose-win","alex-celebrating");
  const img=$("img",toggle);
  if(img){img.src="assets/alex-pose-3.webp?v=20261224-mission-celebration-01";img.style.display="block";}
  toggle.classList.add("alex-pose-win","alex-celebrating");
  void toggle.offsetWidth;
  clearTimeout(toggle._alexMissionTimer);
  toggle._alexMissionTimer=setTimeout(()=>{toggle.classList.remove("alex-pose-win","alex-celebrating");mood("calm");},2600);
 }
 function celebrateLesson(detail={}){
  const level=String(detail.level||"");
  const title=String(detail.title||"");
  if(message)message.textContent="¡Lección superada! "+(title?title+". ":"")+"¡Estoy orgulloso de ti! Sigue avanzando, cada palabra cuenta.";
  mood("proud");
  if(toggle){
   toggle.classList.remove("alex-celebrating","alex-pose-win");
   toggle.classList.add("alex-pose-win");
   void toggle.offsetWidth;
   toggle.classList.add("alex-celebrating");
   clearTimeout(toggle._alexCelebrateTimer);
   toggle._alexCelebrateTimer=setTimeout(()=>toggle.classList.remove("alex-celebrating"),1500);
  }
  document.querySelectorAll(".alex-completion-mascot,.alex-result-mascot").forEach(node=>{
   node.classList.remove("alex-celebrating");
   void node.offsetWidth;
   node.classList.add("alex-celebrating");
  });
 }
 function activeView(){return document.querySelector(".app-screen:not([hidden])")?.dataset.screen||"inicio";}
 function bindReactions(){
  document.addEventListener("click",event=>{
   if(event.target.closest(".eagle-companion"))return;
   const view=event.target.closest("[data-view]");
   if(view&&contextual[view.dataset.view]){const viewMood={inicio:"calm",misiones:"excited",cursos:"study",pasaporte:"explore",perfil:"proud",laboratorio:"thinking",polonia:"explore"};say(contextual[view.dataset.view],viewMood[view.dataset.view]||"calm");}
   if(event.target.closest("[data-level]"))say("¡Buena elección! Puedes empezar por este nivel y avanzar a tu ritmo.","proud");
   if(event.target.closest("[data-mission-start]"))say("¡Misión aceptada! Lee la situación con calma; te acompaño.","excited");
   if(event.target.closest("[data-lesson], [data-a1-action], [data-course-action]"))say("¡Una lección más! Primero comprende la frase y luego intenta recordarla sin mirar.","thinking");
   if(event.target.closest(".is-correct,[data-correct='true'],.answer-correct"))say("¡Lo conseguiste! ¡Estoy muy orgulloso de ti!","proud");
   else if(event.target.closest(".is-wrong,[data-correct='false'],.answer-wrong"))say("No pasa nada. Los errores nos enseñan; inténtalo otra vez.","thinking");
  });
  ["pointerdown","keydown","touchstart"].forEach(type=>document.addEventListener(type,resetIdle,{passive:true}));
 }

 function freezeAlexAfterGreeting(){
  const selectors='.welcome-mascot img[src*="alex-full-body.webp"]';
  const images=[...document.querySelectorAll(selectors)];
  images.forEach(img=>{
   if(img.dataset.alexFreezeBound)return;
   img.dataset.alexFreezeBound="true";
   const freeze=()=>{
    if(img.dataset.alexFrozen==="true"||!img.isConnected)return;
    const width=img.naturalWidth||512,height=img.naturalHeight||512;
    if(!width||!height)return;
    try{
     const canvas=document.createElement("canvas");
     canvas.width=width;canvas.height=height;
     const context=canvas.getContext("2d",{alpha:true});
     context.drawImage(img,0,0,width,height);
     img.src=canvas.toDataURL("image/png");
     img.dataset.alexFrozen="true";
     img.closest(".eagle-mascot,.eagle-companion-toggle")?.classList.add("is-greeting-done");
    }catch(error){
     img.closest(".eagle-mascot,.eagle-companion-toggle")?.classList.add("is-greeting-done");
    }
   };
   if(img.complete&&img.naturalWidth)setTimeout(freeze,1900);
   else img.addEventListener("load",()=>setTimeout(freeze,1900),{once:true});
  });
 }
 window.CzeAmigoMascot = {
  say(text,value="calm",open=true){say(String(text||""),value,open);},
  mood(value="calm"){mood(value);},
  celebrate(detail={}){celebrateLesson(detail);}
 };
 window.addEventListener("czeamigo:lesson-completed",event=>celebrateLesson(event.detail||{}));
 window.addEventListener("czeamigo:mission-completed",event=>celebrateMission(event.detail||{}));
 window.addEventListener("czeamigo:achievement-unlocked",()=>{if(toggle){toggle.classList.add("alex-pose-award");setTimeout(()=>toggle.classList.remove("alex-pose-award"),1500);}});
 window.addEventListener("czeamigo:course-opened",()=>mood("proud"));
 window.addEventListener("czeamigo:mission-started",()=>mood("excited"));
 window.addEventListener("czeamigo:xp-awarded",event=>{
  const detail=event.detail||{};
  const amount=Number(detail.amount)||0;
  if(!amount)return;
  const xpMessage=detail.rankUp
   ? "¡Nuevo rango: "+detail.rankUp+"! ¡Tu esfuerzo está dando frutos!"
   : "¡+"+amount+" XP! "+(detail.title?"Has avanzado en "+detail.title+".":"Cada paso cuenta.");
  say(xpMessage,"proud",false);
  if(toggle){
   toggle.classList.remove("alex-pose-xp");
   void toggle.offsetWidth;
   toggle.classList.add("alex-pose-xp");
   clearTimeout(toggle._alexXpTimer);
   toggle._alexXpTimer=setTimeout(()=>toggle.classList.remove("alex-pose-xp"),1200);
  }
 });
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{build();bindReactions();bindHeroAlex();freezeAlexAfterGreeting();});
 else{build();bindReactions();bindHeroAlex();freezeAlexAfterGreeting();}
})();