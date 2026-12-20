(()=>{"use strict";
const LEVELS={
 A0:{label:"Primer contacto",listen:[
  {pl:"Dzień dobry",es:"Buenos días",options:["Buenos días","Buenas noches","Hasta mañana"]},
  {pl:"Cześć",es:"Hola / Adiós informal",options:["Por favor","Hola / Adiós informal","Gracias"]},
  {pl:"Dobranoc",es:"Buenas noches (al despedirse)",options:["Buenos días","Buenas noches (al despedirse)","Hasta luego"]},
  {pl:"Ile masz lat?",es:"¿Cuántos años tienes?",options:["¿Dónde vives?","¿Cómo te llamas?","¿Cuántos años tienes?"]}
 ],speak:{repeat:"Dzień dobry",question:"Przedstaw się po polsku: powiedz, jak masz na imię i skąd jesteś.",hint:"Preséntate: di cómo te llamas y de dónde eres."},write:{prompt:"Escribe una presentación de 2–3 frases: saludo, nombre y país.",minimum:8,model:"Dzień dobry! Mam na imię Anna. Jestem z Kolumbii.",criteria:["Incluí un saludo","Dije mi nombre","Dije de dónde soy"]}},
 A1:{label:"Comunicación básica",listen:[
  {pl:"Mam na imię",es:"Me llamo",options:["Me llamo","Vivo en","Trabajo como"]},
  {pl:"Często gotuję w domu.",es:"A menudo cocino en casa.",options:["Nunca como en casa.","A menudo cocino en casa.","Trabajo desde casa."]},
  {pl:"Lubię to miejsce, ponieważ jest spokojne.",es:"Me gusta este lugar porque es tranquilo.",options:["Me gusta este lugar porque es tranquilo.","No conozco este lugar.","Este lugar está muy lejos."]},
  {pl:"Jakie dokumenty są potrzebne do wniosku?",es:"¿Qué documentos se necesitan para la solicitud?",options:["¿Cuándo cierra la oficina?","¿Quién presenta la solicitud?","¿Qué documentos se necesitan para la solicitud?"]}
 ],speak:{repeat:"Często gotuję w domu.",question:"Opowiedz krótko o swoim dniu: gdzie mieszkasz, co robisz i co lubisz.",hint:"Habla de tu día, dónde vives, qué haces y qué te gusta."},write:{prompt:"Escribe 4–5 frases sobre tu rutina diaria. Incluye al menos dos expresiones de frecuencia.",minimum:25,model:"Zwykle wstaję rano. Potem jem śniadanie i idę do pracy. Często gotuję w domu. Wieczorem odpoczywam.",criteria:["Usé el presente","Incluí dos expresiones de frecuencia","Ordené las actividades"]}},
 A2:{label:"Situaciones cotidianas",listen:[
  {pl:"Wczoraj pracowałem do późna.",es:"Ayer trabajé hasta tarde.",options:["Mañana empezaré temprano.","Ayer trabajé hasta tarde.","Trabajo aquí desde hace años."]},
  {pl:"Jutro będę pracować z domu.",es:"Mañana trabajaré desde casa.",options:["Ayer trabajé desde casa.","Mañana trabajaré desde casa.","Mañana volveré a la oficina."]},
  {pl:"Chciałabym umówić wizytę u lekarza.",es:"Quisiera pedir una cita con el médico.",options:["Quisiera pedir una cita con el médico.","Necesito comprar medicamentos.","Quisiera cancelar la cita."]}
 ],speak:{repeat:"Czy możesz powtórzyć ostatnią instrukcję?",question:"Explica en polaco un problema cotidiano y pide ayuda o una solución.",hint:"Explica un problema y pide ayuda o una solución."},write:{prompt:"Escribe un mensaje de 5–7 frases para explicar un problema y proponer una solución.",minimum:40,model:"Dzień dobry. Mam problem z ogrzewaniem. Nie działa od wczoraj. Czy ktoś może to sprawdzić? Proponuję umówić termin naprawy. Dziękuję za pomoc.",criteria:["Expliqué qué ocurre","Indiqué desde cuándo","Pedí ayuda o propuse una solución"]}},
 B1:{label:"Comunicación independiente",listen:[
  {pl:"Mam doświadczenie w pracy na produkcji.",es:"Tengo experiencia trabajando en producción.",options:["Busco mi primer empleo.","Tengo experiencia trabajando en producción.","Quiero cambiar de profesión."]},
  {pl:"Maszyna nie działa od rana.",es:"La máquina no funciona desde esta mañana.",options:["La máquina funciona correctamente.","La máquina no funciona desde esta mañana.","La máquina llegará mañana."]},
  {pl:"Moje wynagrodzenie zależy od liczby przepracowanych godzin.",es:"Mi remuneración depende del número de horas trabajadas.",options:["Mi horario depende del transporte.","Mi remuneración depende del número de horas trabajadas.","Mi contrato termina la próxima semana."]},
  {pl:"Ogrzewanie nie działa od wczoraj, dlatego zgłosiłem awarię.",es:"La calefacción no funciona desde ayer, por eso comuniqué la avería.",options:["La calefacción se reparó ayer.","La calefacción no funciona desde ayer, por eso comuniqué la avería.","Ayer cambié el sistema de calefacción."]}
 ],speak:{repeat:"Najpierw ustalmy priorytety, a dopiero potem podzielmy zadania.",question:"Describe una dificultad que hayas tenido en el trabajo y explica cómo la resolviste.",hint:"Narra una dificultad laboral y explica cómo la resolviste."},write:{prompt:"Redacta un correo formal de 8–10 frases para informar de un problema, explicar sus consecuencias y proponer medidas.",minimum:65,model:"Szanowni Państwo, chciałbym poinformować o problemie, który wystąpił podczas dzisiejszej zmiany. Linia produkcyjna zatrzymała się z powodu awarii urządzenia. W rezultacie powstało opóźnienie. Proponuję sprawdzić przyczynę usterki i ustalić nowy harmonogram. Dziękuję za uwzględnienie tej propozycji. Z poważaniem.",criteria:["Mantuve un registro formal","Expliqué causas y consecuencias","Propuse medidas concretas","Organicé el texto en párrafos"]}},
 B2:{label:"Comunicación avanzada",listen:[
  {pl:"Gdybym miał więcej czasu, zapisałbym się na kurs.",es:"Si tuviera más tiempo, me apuntaría a un curso.",options:["Si tuviera más tiempo, me apuntaría a un curso.","Cuando tenga tiempo, dejaré el curso.","Aunque tengo tiempo, no quiero estudiar."]},
  {pl:"Rozumiem twój punkt widzenia, chociaż nie zgadzam się z wnioskiem.",es:"Entiendo tu punto de vista, aunque no estoy de acuerdo con la conclusión.",options:["No entiendo tu argumento.","Entiendo tu punto de vista, aunque no estoy de acuerdo con la conclusión.","Estoy totalmente de acuerdo con la conclusión."]},
  {pl:"Nie można podważać wyników bez przedstawienia wiarygodnych danych.",es:"No se pueden cuestionar los resultados sin presentar datos fiables.",options:["Los resultados siempre son fiables.","No se pueden cuestionar los resultados sin presentar datos fiables.","Los datos no son necesarios para evaluar resultados."]},
  {pl:"Osiągnęliśmy porozumienie, mimo że początkowo nasze stanowiska znacznie się różniły.",es:"Alcanzamos un acuerdo, aunque al principio nuestras posturas diferían considerablemente.",options:["Alcanzamos un acuerdo, aunque al principio nuestras posturas diferían considerablemente.","No llegamos a hablar de nuestras diferencias.","Nuestras posturas nunca fueron distintas."]}
 ],speak:{repeat:"Rozumiem twój punkt widzenia, chociaż nie zgadzam się z wnioskiem.",question:"Defiende una opinión sobre un tema social o laboral. Presenta dos argumentos, reconoce una objeción y responde a ella.",hint:"Expón una opinión, argumenta, reconoce una objeción y respóndela."},write:{prompt:"Redacta un texto argumentativo de 120–150 palabras. Formula una tesis, desarrolla dos argumentos, considera una objeción y concluye.",minimum:120,model:"Moim zdaniem elastyczny czas pracy może przynieść wiele korzyści, pod warunkiem że zasady są jasno określone i jednakowe dla wszystkich członków zespołu. Po pierwsze, pracownicy mogą lepiej dostosować obowiązki do swoich potrzeb rodzinnych, zdrowotnych oraz organizacyjnych. Dzięki temu łatwiej im zachować równowagę między życiem zawodowym a prywatnym. Po drugie, większa autonomia często zwiększa motywację i odpowiedzialność za wyniki. Z drugiej strony brak wspólnych godzin dostępności może utrudniać współpracę, opóźniać podejmowanie decyzji i powodować nieporozumienia. Ten argument jest istotny, jednak można mu przeciwdziałać poprzez ustalenie godzin zespołowych, jasny podział zadań oraz regularne spotkania. Warto również określić sposób przekazywania pilnych informacji. Nie oznacza to, że każdy powinien pracować o dowolnej porze bez żadnych ograniczeń. Podsumowując, elastyczność jest korzystna, jeśli towarzyszą jej przejrzyste reguły, wzajemne zaufanie i odpowiedzialność.",criteria:["La tesis es clara","Desarrollé argumentos con ejemplos","Consideré una objeción","La conclusión se deriva del análisis","Usé conectores variados"]}}
};
const DAILY_PROMPTS={
 A0:["Saluda y di tu nombre. Añade de dónde eres.","Preséntate y di qué idioma estás aprendiendo.","Di dónde vives y una cosa que te gusta."],
 A1:["Describe tu rutina de la mañana y de la noche.","Cuenta qué haces normalmente después del trabajo o los estudios.","Habla de tu casa y de las tareas que haces durante la semana."],
 A2:["Cuenta qué hiciste ayer y qué planes tienes para mañana.","Explica un problema cotidiano y pide una solución concreta.","Describe un plan para el fin de semana y explica por qué lo elegiste."],
 B1:["Explica una dificultad en el trabajo o los estudios y cómo la resolviste.","Compara dos opciones y justifica cuál elegirías.","Resume una experiencia que te haya enseñado algo importante."],
 B2:["Defiende una postura sobre la flexibilidad laboral y responde a una objeción.","Analiza una ventaja y un riesgo de las redes sociales.","Presenta una propuesta, justifica sus beneficios y anticipa posibles críticas."]
};
const DAILY_KEY="cze-amigo-communication-progress-v1";
function localDateKey(date=new Date()){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}
function getDailyChallenge(level,date=new Date()){const prompts=DAILY_PROMPTS[level]||[];if(!prompts.length)return null;const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);return {date:localDateKey(date),index:((day%prompts.length)+prompts.length)%prompts.length,prompt:prompts[((day%prompts.length)+prompts.length)%prompts.length]};}
function readProgress(){try{return JSON.parse(localStorage.getItem(DAILY_KEY)||"{}");}catch{return {};}}
function getProgress(level){const item=readProgress()[level]||{};return {sessions:Number(item.sessions)||0,days:Array.isArray(item.days)?item.days:[],dailyDate:item.dailyDate||""};}
function recordProgress(level,{daily=false}={}){try{const all=readProgress(),item=all[level]||{sessions:0,days:[],dailyDate:""},today=localDateKey();item.sessions=(Number(item.sessions)||0)+1;item.days=Array.from(new Set([...(Array.isArray(item.days)?item.days:[]),today])).sort().slice(-120);if(daily)item.dailyDate=today;all[level]=item;localStorage.setItem(DAILY_KEY,JSON.stringify(all));return getProgress(level);}catch{return getProgress(level);}}
function countConsecutiveDays(days,today=localDateKey()){const set=new Set(days);let cursor=new Date(today+"T12:00:00");let streak=0;while(set.has(localDateKey(cursor))){streak++;cursor.setDate(cursor.getDate()-1);}return streak;}
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const normalize=value=>String(value??"").normalize("NFC").toLocaleLowerCase("pl-PL").replace(/[.,!?;:()[\]{}"„”]/g," ").replace(/\s+/g," ").trim();
const compareText=(expected,heard)=>{const a=normalize(expected),b=normalize(heard);if(!a||!b)return 0;const aw=a.split(" "),bw=b.split(" ");const used=new Set();let hits=0;for(const word of aw){const index=bw.findIndex((candidate,i)=>!used.has(i)&&candidate===word);if(index>=0){used.add(index);hits++;}}return Math.round(hits/Math.max(aw.length,bw.length,1)*100);};
const state=new Map();let audioMap=null,activeRecognition=null,activeAudio=null;
function getState(level){if(!state.has(level))state.set(level,{tab:"listen",listenIndex:0,dictIndex:0,constructIndex:0,chosen:[],dictDraft:"",writeDraft:"",feedback:"",modelVisible:false});return state.get(level);}
function getAudioMap(){if(audioMap)return Promise.resolve(audioMap);return fetch("./assets/audio/vocabulary-manifest.json",{cache:"no-cache"}).then(response=>{if(!response.ok)throw new Error("No se pudo cargar el catálogo de audio.");return response.json();}).then(data=>(audioMap=data));}
function playPhrase(phrase,feedback,button){
 if(window.CzeAmigoAudio?.playText){
  const started=window.CzeAmigoAudio.playText(phrase,button);
  if(feedback&&started)feedback.textContent="Reproduciendo audio en polaco. Puedes pulsar otra vez para pausarlo o reanudarlo.";
  return;
 }
 if(feedback)feedback.textContent="El reproductor de audio no está disponible. Actualiza la página e inténtalo de nuevo.";
}
function tabsMarkup(s){return '<div class="comm-tabs" role="tablist" aria-label="Habilidades de comunicación">'+[["listen","🎧 Escucha"],["dictation","✍️ Dictado"],["build","🧩 Construye"],["speak","🎙️ Habla"],["write","📝 Escribe"]].map(([id,label])=>'<button type="button" role="tab" class="comm-tab '+(s.tab===id?"is-active":"")+'" aria-selected="'+(s.tab===id)+'" data-comm-tab="'+id+'">'+label+'</button>').join("")+'</div>';}
function listenMarkup(level,s){const items=LEVELS[level].listen,item=items[s.listenIndex%items.length];return '<article class="comm-task"><span class="comm-eyebrow">COMPRENSIÓN AUDITIVA · '+level+'</span><h3>Escucha y selecciona</h3><p>Oirás una frase en polaco. Elige el significado que corresponde; el texto original permanecerá oculto.</p><button type="button" class="comm-audio" data-comm-audio="'+esc(item.pl)+'" aria-label="Reproducir audio en polaco" title="Reproducir audio en polaco">▶ Reproducir audio</button><div class="comm-options">'+item.options.map((option,i)=>'<button type="button" class="comm-option" data-comm-answer="'+i+'">'+esc(option)+'</button>').join("")+'</div><p class="comm-feedback" aria-live="polite">'+esc(s.feedback||"Escucha las veces que necesites antes de responder.")+'</p><div class="comm-task-actions"><button type="button" class="secondary-button" data-comm-action="listen-next">Siguiente audio →</button></div></article>';}
function dictationMarkup(level,s){const items=LEVELS[level].listen,item=items[s.dictIndex%items.length];return '<article class="comm-task"><span class="comm-eyebrow">ORTOGRAFÍA Y ESCUCHA · '+level+'</span><h3>Escucha y escribe</h3><p>Escribe exactamente lo que escuchas. Presta atención a las letras polacas: ą, ć, ę, ł, ń, ó, ś, ź y ż.</p><button type="button" class="comm-audio" data-comm-audio="'+esc(item.pl)+'">▶ Reproducir dictado</button><label class="comm-label" for="comm-dictation">Tu transcripción</label><textarea id="comm-dictation" class="comm-textarea" rows="3" placeholder="Escribe aquí la frase en polaco...">'+esc(s.dictDraft||"")+'</textarea><div class="comm-task-actions"><button type="button" class="primary-button" data-comm-action="dict-check">Comprobar</button><button type="button" class="secondary-button" data-comm-action="dict-next">Otra frase →</button></div><p class="comm-feedback" aria-live="polite">'+esc(s.feedback||"La corrección ignora mayúsculas y puntuación, pero respeta la ortografía polaca.")+'</p></article>';}
function buildMarkup(level,s){const items=LEVELS[level].listen,item=items[s.constructIndex%items.length],words=item.pl.split(" ");const order=words.map((word,index)=>({word,index})).sort((a,b)=>((a.index*7+3)%words.length)-((b.index*7+3)%words.length));return '<article class="comm-task"><span class="comm-eyebrow">GRAMÁTICA Y PRODUCCIÓN · '+level+'</span><h3>Construye la frase</h3><p>Ordena las palabras para reconstruir la frase que has aprendido. Después podrás escucharla.</p><div class="comm-word-bank">'+order.map(x=>'<button type="button" class="comm-word" data-comm-tile="'+x.index+'" '+(s.chosen.includes(x.index)?"disabled":"")+'>'+esc(x.word)+'</button>').join("")+'</div><div class="comm-built" aria-live="polite">'+(s.chosen.map(index=>esc(words[index])).join(" ")||"Toca las palabras en el orden correcto.")+'</div><div class="comm-task-actions"><button type="button" class="primary-button" data-comm-action="build-check">Comprobar frase</button><button type="button" class="secondary-button" data-comm-action="build-undo">Deshacer</button><button type="button" class="secondary-button" data-comm-action="build-next">Otra frase →</button></div><p class="comm-feedback" aria-live="polite">'+esc(s.feedback||"")+'</p></article>';}
function speakMarkup(level,s){
 const item=LEVELS[level].speak,challenge=getDailyChallenge(level),progress=getProgress(level),done=progress.dailyDate===challenge.date;
 const feedback=s.speechFeedback||{};
 const status=(mode,fallback)=>esc(feedback[mode]||fallback);
 return '<article class="comm-task"><span class="comm-eyebrow">EXPRESIÓN ORAL · '+level+'</span><h3>Entrena tu voz</h3>'+
 '<div class="comm-speech-block"><strong>1. Imita el modelo</strong><p class="comm-polish">'+esc(item.repeat)+'</p><button type="button" class="comm-audio" data-comm-audio="'+esc(item.repeat)+'">▶ Escuchar modelo</button><div class="comm-mic-actions"><button type="button" class="primary-button comm-mic-start" data-comm-action="speak-repeat" data-mode="repeat">🎙️ Repetir con micrófono</button><button type="button" class="secondary-button comm-mic-stop" data-comm-action="speak-stop" data-mode="repeat" hidden>Detener</button></div><p class="comm-feedback comm-speech-feedback" data-speech-feedback="repeat" aria-live="polite">'+status("repeat","Cuando pulses el micrófono, verás aquí si está escuchando y qué palabras reconoce.")+'</p></div>'+
 '<div class="comm-speech-block"><strong>2. Responde sin guion</strong><p>'+esc(item.hint)+'</p><p class="comm-polish">'+esc(item.question)+'</p><div class="comm-mic-actions"><button type="button" class="primary-button comm-mic-start" data-comm-action="speak-free" data-mode="free">🎙️ Responder libremente</button><button type="button" class="secondary-button comm-mic-stop" data-comm-action="speak-stop" data-mode="free" hidden>Detener</button></div><p class="comm-feedback comm-speech-feedback" data-speech-feedback="free" aria-live="polite">'+status("free","Tu respuesta reconocida aparecerá aquí.")+'</p></div>'+
 '<div class="comm-daily-card"><span class="comm-eyebrow">RETO ORAL DEL DÍA</span><p class="comm-daily-prompt">'+esc(challenge.prompt)+'</p><div class="comm-mic-actions"><button type="button" class="primary-button comm-mic-start" data-comm-action="speak-daily" data-mode="daily" '+(done?"disabled":"")+'>🎙️ Practicar este reto</button><button type="button" class="secondary-button comm-mic-stop" data-comm-action="speak-stop" data-mode="daily" hidden>Detener</button></div><p class="comm-feedback comm-speech-feedback" data-speech-feedback="daily" aria-live="polite">'+status("daily",done?"Reto de hoy completado. ¡Buen trabajo!":"El resultado de este reto aparecerá aquí, no en los ejercicios anteriores.")+'</p><p class="comm-small" data-speech-progress>Sesiones registradas: '+progress.sessions+' · Días activos: '+progress.days.length+' · Racha actual: '+countConsecutiveDays(progress.days)+' días</p></div>'+
 '<p class="comm-small">El navegador convierte la voz en texto. La coincidencia de palabras es orientativa: no mide fonemas, acento ni entonación. El reconocimiento puede depender de la conexión y de los permisos del micrófono.</p></article>';
}
function writeMarkup(level,s){const item=LEVELS[level].write;return '<article class="comm-task"><span class="comm-eyebrow">EXPRESIÓN ESCRITA · '+level+'</span><h3>Escribe para comunicarte</h3><p>'+esc(item.prompt)+'</p><label class="comm-label" for="comm-writing">Tu texto en polaco</label><textarea id="comm-writing" class="comm-textarea comm-long-text" rows="7" placeholder="Redacta aquí tu respuesta...">'+esc(s.writeDraft||"")+'</textarea><p class="comm-counter" id="comm-word-count">0 palabras · objetivo orientativo: '+item.minimum+' o más</p><div class="comm-task-actions"><button type="button" class="secondary-button" data-comm-action="write-model">'+(s.modelVisible?"Ocultar modelo":"Ver ejemplo orientativo")+'</button></div>'+(s.modelVisible?'<div class="comm-model"><strong>Ejemplo orientativo</strong><p>'+esc(item.model)+'</p><strong>Revisa tu texto</strong><ul>'+item.criteria.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>':"")+'<p class="comm-small">El contador orienta la extensión; no sustituye una corrección gramatical. Compara tu texto con los criterios y el modelo, sin copiarlo.</p></article>';}
function render(level){const root=document.querySelector('[data-screen="curso-'+level.toLowerCase()+'"] #communication-lab-content');if(!root)return;const s=getState(level);let body=s.tab==="listen"?listenMarkup(level,s):s.tab==="dictation"?dictationMarkup(level,s):s.tab==="build"?buildMarkup(level,s):s.tab==="speak"?speakMarkup(level,s):writeMarkup(level,s);root.innerHTML=tabsMarkup(s)+body;}
function mountAll(){["A0","A1","A2","B1","B2"].forEach(level=>{const screen=document.querySelector('[data-screen="curso-'+level.toLowerCase()+'"]');if(!screen||screen.querySelector("#communication-lab"))return;const section=document.createElement("section");section.id="communication-lab";section.className="communication-lab section-block";section.innerHTML='<div class="comm-heading"><span class="eyebrow">PRACTICA LAS CUATRO HABILIDADES</span><h2>Laboratorio de comunicación</h2><p>'+esc(LEVELS[level].label)+': escucha, escribe, construye frases y habla en polaco. Estas prácticas no bloquean las unidades ni modifican tus XP.</p></div><div id="communication-lab-content"></div><div class="comm-conversation-link"><div><strong>Practica con situaciones reales</strong><p>Continúa con los diálogos guiados de Polonia interactiva. Escucha a los personajes y elige cómo responder.</p></div><div class="comm-conversation-actions"><button type="button" class="secondary-button" data-view="polonia" data-pw-open="talk">Abrir diálogos guiados →</button></div></div>';screen.appendChild(section);render(level);});}
function rootFrom(target){return target.closest("#communication-lab");}
function stopRecognition(){
 const current=activeRecognition;
 activeRecognition=null;
 if(current){
  const root=document.querySelector('[data-screen="curso-'+current.level.toLowerCase()+'"] #communication-lab');
  const startButton=root?.querySelector('.comm-mic-start[data-mode="'+current.mode+'"]');
  const stopButton=root?.querySelector('.comm-mic-stop[data-mode="'+current.mode+'"]');
  if(startButton){startButton.disabled=false;startButton.textContent=current.mode==="repeat"?"🎙️ Repetir con micrófono":current.mode==="free"?"🎙️ Responder libremente":"🎙️ Practicar este reto";}
  if(stopButton)stopButton.hidden=true;
  const previous=state.get(current.level)?.speechFeedback?.[current.mode]||"";
  if(!current.hasResult&&/Escuchando|Solicitando/.test(previous))setSpeechFeedback(current.level,current.mode,"Escucha detenida. Puedes volver a intentarlo cuando quieras.");
  try{current.rec.stop();}catch{try{current.rec.abort();}catch{}}
 }
}
function setSpeechFeedback(level,mode,message){
 const root=document.querySelector('[data-screen="curso-'+level.toLowerCase()+'"] #communication-lab');
 const box=root?.querySelector('[data-speech-feedback="'+mode+'"]');
 const state=getState(level);state.speechFeedback=state.speechFeedback||{};state.speechFeedback[mode]=message;
 if(box)box.textContent=message;
}
function updateSpeechProgress(level){
 const root=document.querySelector('[data-screen="curso-'+level.toLowerCase()+'"] #communication-lab');
 if(!root)return;
 const p=getProgress(level);
 const box=root.querySelector("[data-speech-progress]");
 if(box)box.textContent="Sesiones registradas: "+p.sessions+" · Días activos: "+p.days.length+" · Racha actual: "+countConsecutiveDays(p.days)+" días";
 const challenge=getDailyChallenge(level);
 if(p.dailyDate===challenge.date){
  const button=root.querySelector('[data-comm-action="speak-daily"]');
  if(button){button.disabled=true;button.textContent="✓ Reto completado";}
 }
}
function startRecognition(level,mode){
 const root=document.querySelector('[data-screen="curso-'+level.toLowerCase()+'"] #communication-lab');
 const feedback=root?.querySelector('[data-speech-feedback="'+mode+'"]');
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){setSpeechFeedback(level,mode,"Este navegador no ofrece reconocimiento de voz. Puedes escuchar el modelo y repetirlo, pero no habrá transcripción automática.");return;}
 stopRecognition();
 try{
  const rec=new Recognition();
  const session={rec,level,mode,hasResult:false};
  activeRecognition=session;
  rec.lang="pl-PL";rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=3;
  const startButton=root?.querySelector('.comm-mic-start[data-mode="'+mode+'"]');
  const stopButton=root?.querySelector('.comm-mic-stop[data-mode="'+mode+'"]');
  if(startButton){startButton.disabled=true;startButton.textContent="🎙️ Micrófono activo…";}
  if(stopButton)stopButton.hidden=false;
  setSpeechFeedback(level,mode,"Solicitando el micrófono… acepta el permiso si Chrome lo pregunta.");
  rec.onstart=()=>{if(activeRecognition!==session)return;setSpeechFeedback(level,mode,"🔴 Escuchando en polaco… habla ahora. Pulsa «Detener» cuando termines.");};
  rec.onresult=event=>{
   if(activeRecognition!==session)return;
   let interim="",finalText="";
   for(let i=event.resultIndex;i<event.results.length;i++){
    const text=String(event.results[i][0]?.transcript||"").trim();
    if(event.results[i].isFinal)finalText+=(finalText?" ":"")+text;
    else interim+=(interim?" ":"")+text;
   }
   if(finalText){
    session.hasResult=true;
    const transcript=finalText.trim();
    const item=LEVELS[level].speak;
    if(mode==="repeat"){
     const score=compareText(item.repeat,transcript);
     setSpeechFeedback(level,mode,"Texto reconocido: «"+transcript+"». Coincidencia de palabras: "+score+"%. Es una comparación textual, no una nota de pronunciación.");
    }else{
     const count=normalize(transcript).split(" ").filter(Boolean).length;
     setSpeechFeedback(level,mode,"Tu respuesta reconocida: «"+transcript+"». Palabras detectadas: "+count+". Comprueba que respondiste a la consigna. La app no califica automáticamente tu gramática ni tu pronunciación.");
    }
    if(!session.recorded){recordProgress(level,{daily:mode==="daily"});session.recorded=true;updateSpeechProgress(level);}
   }else if(interim){
    setSpeechFeedback(level,mode,"Te estoy escuchando… «"+interim+"»");
   }
  };
  rec.onerror=event=>{
   if(activeRecognition!==session)return;
   const messages={"not-allowed":"Permiso denegado. En Chrome, permite el micrófono para este sitio y vuelve a intentarlo.","no-speech":"No se detectó voz. Comprueba el volumen y habla después de que aparezca «Escuchando».","audio-capture":"No se encontró un micrófono disponible en el dispositivo.","network":"El reconocimiento de voz necesita conexión y ha fallado. Comprueba Internet.","language-not-supported":"El servicio de reconocimiento no admite polaco (pl-PL) en este navegador.","service-not-allowed":"El navegador o el sistema ha bloqueado el reconocimiento de voz.","aborted":"La escucha se ha detenido."};
   setSpeechFeedback(level,mode,messages[event.error]||"No se pudo reconocer la voz ("+event.error+").");
  };
  rec.onend=()=>{
   if(activeRecognition!==session)return;
   activeRecognition=null;
   if(startButton){startButton.disabled=false;startButton.textContent=mode==="repeat"?"🎙️ Repetir con micrófono":mode==="free"?"🎙️ Responder libremente":"🎙️ Practicar este reto";}
   if(stopButton)stopButton.hidden=true;
   const current=state.get(level)?.speechFeedback?.[mode]||"";
   if(!session.hasResult&&(!current||/Escuchando|Solicitando/.test(current)))setSpeechFeedback(level,mode,"La escucha terminó sin una transcripción. Inténtalo otra vez y habla después del indicador «Escuchando».");
  };
  rec.start();
 }catch(error){
  activeRecognition=null;
  if(startButton){startButton.disabled=false;startButton.textContent=mode==="repeat"?"🎙️ Repetir con micrófono":mode==="free"?"🎙️ Responder libremente":"🎙️ Practicar este reto";}
  if(stopButton)stopButton.hidden=true;
  setSpeechFeedback(level,mode,"No se pudo iniciar el micrófono. Comprueba que la página está abierta por HTTPS y que Chrome tiene permiso para usarlo.");
 }
}
document.addEventListener("click",event=>{const target=event.target instanceof Element?event.target:null;if(!target)return;if(target.closest("[data-view]")&&activeRecognition)stopRecognition();const tab=target.closest("[data-comm-tab]");if(tab){const root=rootFrom(tab);const level=root?.closest("[data-screen]")?.dataset.screen?.replace("curso-","").toUpperCase();if(!LEVELS[level])return;getState(level).tab=tab.dataset.commTab;getState(level).feedback="";stopRecognition();render(level);return;}const root=rootFrom(target);if(!root)return;const level=root.closest("[data-screen]")?.dataset.screen?.replace("curso-","").toUpperCase();if(!LEVELS[level])return;const s=getState(level);const audio=target.closest("[data-comm-audio]");if(audio){const feedback=root.querySelector(".comm-feedback");playPhrase(audio.dataset.commAudio,feedback,audio);return;}const answer=target.closest("[data-comm-answer]");if(answer){const item=LEVELS[level].listen[s.listenIndex%LEVELS[level].listen.length];const correct=item.options[Number(answer.dataset.commAnswer)]===item.es;root.querySelectorAll("[data-comm-answer]").forEach(button=>{button.disabled=true;if(button.textContent===item.es)button.classList.add("is-correct");else if(button===answer)button.classList.add("is-wrong");});s.feedback=correct?"¡Correcto! Has identificado el significado.":"No es esa opción. La respuesta es: "+item.es+".";const feedback=root.querySelector(".comm-feedback");if(feedback)feedback.textContent=s.feedback;return;}const tile=target.closest("[data-comm-tile]");if(tile&&!tile.disabled){const index=Number(tile.dataset.commTile);if(!s.chosen.includes(index)){s.chosen.push(index);render(level);}return;}const action=target.closest("[data-comm-action]")?.dataset.commAction;if(!action)return;if(action==="listen-next"){s.listenIndex=(s.listenIndex+1)%LEVELS[level].listen.length;s.feedback="";render(level);}else if(action==="dict-next"){s.dictIndex=(s.dictIndex+1)%LEVELS[level].listen.length;s.dictDraft="";s.feedback="";render(level);}else if(action==="dict-check"){const item=LEVELS[level].listen[s.dictIndex%LEVELS[level].listen.length];const input=root.querySelector("#comm-dictation");const answer=input?.value||"";s.dictDraft=answer;s.feedback=normalize(answer)===normalize(item.pl)?"¡Muy bien! La transcripción coincide.":"Revisa la escritura. Respuesta esperada: "+item.pl;const feedback=root.querySelector(".comm-feedback");if(feedback)feedback.textContent=s.feedback;}else if(action==="build-check"){const item=LEVELS[level].listen[s.constructIndex%LEVELS[level].listen.length];const words=item.pl.split(" ");const answer=s.chosen.map(i=>words[i]).join(" ");s.feedback=normalize(answer)===normalize(item.pl)?"¡Frase construida correctamente!":"Todavía no coincide. Comprueba el orden y la puntuación.";render(level);}else if(action==="build-undo"){s.chosen.pop();s.feedback="";render(level);}else if(action==="build-next"){s.constructIndex=(s.constructIndex+1)%LEVELS[level].listen.length;s.chosen=[];s.feedback="";render(level);}else if(action==="speak-repeat")startRecognition(level,"repeat");else if(action==="speak-free")startRecognition(level,"free");else if(action==="speak-daily")startRecognition(level,"daily");else if(action==="speak-stop"){if(activeRecognition&&activeRecognition.level===level&&activeRecognition.mode===target.closest("[data-mode]")?.dataset.mode){try{activeRecognition.rec.stop();}catch{stopRecognition();}}}else if(action==="write-model"){s.modelVisible=!s.modelVisible;render(level);}});
document.addEventListener("input",event=>{const target=event.target;if(!(target instanceof HTMLTextAreaElement))return;const level=target.closest("[data-screen]")?.dataset.screen?.replace("curso-","").toUpperCase();if(!level||!state.has(level))return;if(target.id==="comm-dictation"){state.get(level).dictDraft=target.value;return;}if(target.id!=="comm-writing")return;state.get(level).writeDraft=target.value;const count=target.value.trim().split(/\s+/).filter(Boolean).length;const label=document.getElementById("comm-word-count");if(label)label.textContent=count+" palabras · objetivo orientativo: "+(LEVELS[level]?.write.minimum||0)+" o más";});
document.addEventListener("visibilitychange",()=>{if(document.hidden){stopRecognition();if(activeAudio){activeAudio.pause();activeAudio=null;}}});
window.addEventListener("hashchange",()=>{if(activeRecognition)stopRecognition();});
document.addEventListener("DOMContentLoaded",mountAll);
window.addEventListener("load",mountAll);
window.CzeAmigoCommunicationLab={levels:LEVELS,normalize,compareText,getDailyChallenge,countConsecutiveDays,mount:mountAll};
})();