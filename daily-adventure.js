/* CZEŚĆ AMIGO · RETO DIARIO CON BANCO AMPLIADO Y ÁLEX */
(() => {
 "use strict";
 const questions=[
  {pl:"Dzień dobry",opts:["Buenas noches","Buenos días","Hasta luego"],correct:1,tip:"Se utiliza como saludo formal durante el día.",level:"A0"},
  {pl:"Dziękuję",opts:["Por favor","Perdón","Gracias"],correct:2,tip:"Dziękuję se usa para dar las gracias.",level:"A0"},
  {pl:"Poproszę kawę",opts:["Un café, por favor","¿Cuánto cuesta?","Tengo hambre"],correct:0,tip:"Poproszę es una forma cortés de pedir algo.",level:"A0"},
  {pl:"Gdzie jest dworzec?",opts:["¿Dónde está la estación?","¿A qué hora sale?","¿Dónde vives?"],correct:0,tip:"Gdzie pregunta por un lugar: ¿dónde?",level:"A0"},
  {pl:"Przepraszam",opts:["Gracias","Disculpe / Perdón","Buenos días"],correct:1,tip:"Se utiliza para disculparse o llamar educadamente la atención.",level:"A0"},
  {pl:"Ile to kosztuje?",opts:["¿Cuánto cuesta?","¿Dónde está?","¿Qué hora es?"],correct:0,tip:"Ile pregunta por una cantidad: ¿cuánto?",level:"A1"},
  {pl:"Nie rozumiem",opts:["No recuerdo","No entiendo","No quiero"],correct:1,tip:"Nie niega la acción; rozumiem significa «entiendo».",level:"A1"},
  {pl:"Mówię po hiszpańsku",opts:["Hablo español","Vivo en España","Aprendo inglés"],correct:0,tip:"Mówię significa «hablo» y po hiszpańsku indica el idioma.",level:"A1"},
  {pl:"Do widzenia",opts:["Hasta mañana","Buenas noches","Adiós"],correct:2,tip:"Es una despedida formal y habitual.",level:"A0"},
  {pl:"Czy mogę zapłacić kartą?",opts:["¿Puedo pagar con tarjeta?","¿Puedo entrar?","¿Puedo sentarme?"],correct:0,tip:"Czy introduce una pregunta; kartą significa «con tarjeta».",level:"A2"},
  {pl:"Potrzebuję pomocy",opts:["Necesito ayuda","Busco trabajo","Estoy cansado"],correct:0,tip:"Potrzebuję significa «necesito» y pomocy, «ayuda».",level:"A1"},
  {pl:"Mam na imię Anna",opts:["Me llamo Anna","Tengo una hija","Soy de Anna"],correct:0,tip:"La expresión mam na imię se utiliza para decir cómo te llamas.",level:"A0"},
  {pl:"Jestem z Kolumbii",opts:["Estoy en Colombia","Soy de Colombia","Voy a Colombia"],correct:1,tip:"Jestem z expresa procedencia: «soy de».",level:"A1"},
  {pl:"Która jest godzina?",opts:["¿Qué día es hoy?","¿Qué hora es?","¿Cuándo salimos?"],correct:1,tip:"Es la forma habitual de preguntar la hora.",level:"A1"},
  {pl:"Nie mam gotówki",opts:["No tengo tiempo","No tengo efectivo","No tengo cambio"],correct:1,tip:"Gotówka significa «dinero en efectivo».",level:"A2"},
  {pl:"Chciałbym umówić wizytę",opts:["Quisiera pedir una cita","Quisiera cancelar la cita","Quisiera pagar"],correct:0,tip:"Chciałbym es una forma cortés masculina de «quisiera».",level:"A2"},
  {pl:"Czy może pan powtórzyć?",opts:["¿Puede repetir?","¿Puede esperar?","¿Puede ayudarme?"],correct:0,tip:"Powtórzyć significa «repetir». La frase se dirige formalmente a un hombre.",level:"A2"},
  {pl:"Szukam apteki",opts:["Estoy en la farmacia","Busco una farmacia","Trabajo en una farmacia"],correct:1,tip:"Szukam significa «busco» y apteki es «farmacia» en este contexto.",level:"A1"},
  {pl:"Jest mi zimno",opts:["Tengo frío","Tengo calor","Tengo sueño"],correct:0,tip:"En polaco se expresa el frío con la construcción jest mi zimno.",level:"A2"},
  {pl:"Wysiadam tutaj",opts:["Subo aquí","Me bajo aquí","Espero aquí"],correct:1,tip:"Wysiadam significa «me bajo» de un vehículo.",level:"A2"},
  {pl:"Nie mogę dzisiaj przyjść",opts:["No puedo venir hoy","No quiero salir hoy","No trabajo hoy"],correct:0,tip:"Mogę es «puedo» y przyjść, «venir».",level:"A2"},
  {pl:"Zarezerwowałem pokój",opts:["He reservado una habitación","He limpiado la habitación","Busco una habitación"],correct:0,tip:"Zarezerwowałem es «he reservado», en forma masculina.",level:"B1"},
  {pl:"Czy mogłaby mi pani pomóc?",opts:["¿Podría ayudarme?","¿Me puede llamar?","¿Me puede esperar?"],correct:0,tip:"Mogłaby es una forma condicional y cortés; pani se dirige formalmente a una mujer.",level:"B1"},
  {pl:"Zanim wyjdę, zamknę okno",opts:["Cuando salga, abriré la ventana","Antes de salir, cerraré la ventana","Después de salir, cerraré la puerta"],correct:1,tip:"Zanim significa «antes de que» y zamknę, «cerraré».",level:"B1"},
  {pl:"Gdybym wiedział, zadzwoniłbym wcześniej",opts:["Si lo hubiera sabido, habría llamado antes","Cuando lo sepa, llamaré","No sabía que debía llamar"],correct:0,tip:"Gdybym wiedział y zadzwoniłbym forman una estructura condicional.",level:"B2"},
  {pl:"Mimo że pada, idziemy na spacer",opts:["Como llueve, nos quedamos","Aunque llueve, vamos a pasear","Cuando llueva, pasearemos"],correct:1,tip:"Mimo że significa «aunque» y pada, «llueve».",level:"B1"},
  {pl:"Zależy mi na czasie",opts:["Tengo mucho tiempo","El tiempo no importa","El tiempo es importante para mí"],correct:2,tip:"Zależy mi na expresa que algo es importante o nos importa.",level:"B2"},
  {pl:"Nie zdążyłem na autobus",opts:["No alcancé a llegar al autobús","No encontré la parada","El autobús llegó tarde"],correct:0,tip:"Nie zdążyłem indica que no llegaste a tiempo; es una forma masculina.",level:"B1"},
  {pl:"Czy mógłby pan wyjaśnić to jeszcze raz?",opts:["¿Puede escribirlo?","¿Podría explicarlo una vez más?","¿Puede decirlo más rápido?"],correct:1,tip:"Wyjaśnić significa «explicar» y jeszcze raz, «una vez más».",level:"B2"},
  {pl:"Im dłużej mieszkam w Polsce, tym lepiej mówię po polsku",opts:["Cuanto más tiempo vivo en Polonia, mejor hablo polaco","Desde que vivo en Polonia, no hablo polaco","Vivo en Polonia porque hablo polaco"],correct:0,tip:"La estructura im…, tym… equivale a «cuanto más…, más…».",level:"B2"}
 ];
 const $=(s,r=document)=>r.querySelector(s);
 const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");};
 function mount(){
  const home=$('[data-screen="inicio"]');if(!home||$("#daily-adventure"))return;
  const day=dateKey(),key="ca-daily-challenge-"+day,shownKey="ca-daily-challenge-shown-"+day;
  if(localStorage.getItem(key)==="done"||localStorage.getItem(shownKey)==="shown")return;
  localStorage.setItem(shownKey,"shown");
  const snapshot=window.CzeAmigoProgress?.getSnapshot?.()||{};
  const levelOrder=["A0","A1","A2","B1","B2"];
  const savedLevel=String(snapshot.selectedLevel||localStorage.getItem("cze-amigo-selected-level-v1")||"A0").toUpperCase();
  const learnerLevel=levelOrder.includes(savedLevel)?savedLevel:"A0";
  const levelQuestions=questions.filter(item=>item.level===learnerLevel);
  const questionPool=levelQuestions.length?levelQuestions:questions.filter(item=>item.level==="A0");
  const seed=[...day].reduce((n,c)=>((n*31)+c.charCodeAt(0))>>>0,7);
  const q=questionPool[seed%questionPool.length];
  const overlay=document.createElement("div");overlay.id="daily-adventure";overlay.dataset.level=learnerLevel;overlay.className="daily-adventure-overlay";
  overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-labelledby","daily-adventure-title");
  overlay.innerHTML='<section class="daily-adventure"><div class="daily-adventure-head"><div><span class="eyebrow">UN MINUTO DE POLACO</span><h2 id="daily-adventure-title">Reto diario</h2><p>Una pregunta rápida para empezar tu día.</p></div><span class="daily-adventure-reward">⚡ +10 XP</span></div><div class="daily-adventure-card"><div class="daily-adventure-mascot"><img src="assets/alex-icon.svg?v=20261219-03" alt="Álex, mascota de Cześć Amigo"></div><div class="daily-adventure-content"><p class="daily-adventure-intro">Álex tiene una pregunta para ti · nivel ' + learnerLevel + '</p><h3 class="daily-adventure-question"></h3><div class="daily-adventure-options" role="group" aria-label="Elige la traducción"></div><p class="daily-adventure-feedback" aria-live="polite"></p><div class="daily-adventure-foot"><span>Completa el reto y gana 10 XP</span><span class="daily-adventure-date"></span></div></div></div></section>';
  document.body.append(overlay);document.body.classList.add("daily-adventure-open");
  $(".daily-adventure-question",overlay).textContent="¿Qué significa «"+q.pl+"»?";
  $(".daily-adventure-date",overlay).textContent=day.split("-").reverse().join("/");
  const options=$(".daily-adventure-options",overlay),feedback=$(".daily-adventure-feedback",overlay);
  function close(){overlay.classList.add("is-closing");window.setTimeout(()=>{overlay.remove();document.body.classList.remove("daily-adventure-open");},320);}
  function finish(already=false){
   options.querySelectorAll("button").forEach((b,i)=>{b.disabled=true;if(i===q.correct)b.classList.add("is-right");});
   feedback.className="daily-adventure-feedback is-success";feedback.textContent=already?"¡Reto de hoy completado!":"¡Correcto! "+q.tip+" Has ganado 10 XP.";
   $(".daily-adventure-reward",overlay).textContent=already?"✓ COMPLETADO":"🎉 +10 XP";
   if(window.CzeAmigoMascot?.say&&!already)window.CzeAmigoMascot.say("¡Muy bien! Has superado el reto diario.","proud");
   window.setTimeout(close,already?450:1250);
  }
  q.opts.forEach((label,i)=>{const b=document.createElement("button");b.type="button";b.className="daily-adventure-option";b.textContent=label;
   b.addEventListener("click",()=>{if(localStorage.getItem(key)==="done")return;
    if(i===q.correct){const result=window.CzeAmigoProgress?.award("daily-"+day,10,"Reto diario","daily-challenge");
     if(result?.awarded){localStorage.setItem(key,"done");finish(false);}
     else if(result?.duplicate){localStorage.setItem(key,"done");finish(true);}
     else{feedback.textContent="No se pudo guardar el progreso. Comprueba tu conexión e inténtalo de nuevo.";feedback.className="daily-adventure-feedback is-error";}
    }else{b.classList.add("is-wrong");b.disabled=true;feedback.textContent="Casi. Prueba otra respuesta; todavía puedes conseguir los XP.";feedback.className="daily-adventure-feedback is-error";if(window.CzeAmigoMascot?.say)window.CzeAmigoMascot.say("No pasa nada. Prueba otra vez, ¡tú puedes!","thinking");}
   });options.append(b);
  });
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();