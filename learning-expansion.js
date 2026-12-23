/* CZEŚĆ AMIGO · SEIS PILARES DE APRENDIZAJE
   Complementa los módulos existentes. No reemplaza los motores
   de progreso, vocabulario, misiones ni pasaporte. */
(() => {
  "use strict";
  const KEYS={
    guide:"cze-amigo-guided-lessons-v1",
    memory:"cze-amigo-spaced-memory-v1",
    capstone:"cze-amigo-a1-capstone-v1",
    culture:"cze-amigo-culture-challenge-v1"
  };
  const $=(s,r=document)=>r.querySelector(s);
  const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
  const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
  const isValidDate=s=>{if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const [y,m,d]=s.split("-").map(Number);const date=new Date(y,m-1,d);return date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d;};
  const parseDate=s=>{if(!isValidDate(s))return new Date();const p=s.split("-").map(Number);return new Date(p[0],p[1]-1,p[2]);};
  const addDays=(date,n)=>{const d=parseDate(date);d.setDate(d.getDate()+n);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
  const normalize=s=>String(s||"").toLocaleLowerCase("pl-PL").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[łŁ]/g,"l").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
  const api=()=>window.CzeAmigoProgress;
  const guideState=read(KEYS.guide,{});
  let capstone={index:0,score:0,byUnit:{},writing:"",oral:false,listening:false,listeningMode:"audio",recognized:"",phase:"quiz"};
  let memorySession=null;
  let cultureSession=null;
  let recognition=null;
  let mascotTipIndex=-1;

  /* 1. MASCOTA: expresiones y ayuda contextual sin interrumpir al alumno. */
  const mascotMessages={
    inicio:["¡Cześć! Hoy podemos aprender una expresión nueva.","Un paso pequeño cada día también es progreso."],
    cursos:["Primero entiende la frase; después observa cómo se construye.","Escucha el polaco más de una vez. Tu oído necesita práctica."],
    misiones:["En una misión no buscamos perfección: buscamos comunicarnos.","Si no entiendes algo, puedes pedir que lo repitan."],
    pasaporte:["Cada ciudad tiene palabras, sabores e historias propias.","Aprender una costumbre también es aprender a comunicarte."],
    perfil:["Tu progreso se mide por lo que ya puedes hacer.","Repetir una lección también es aprender."],
    laboratorio:["Prueba en voz alta. El error no resta puntos.","Escucha, intenta, comprueba y vuelve a probar."]
  };
  function setMascotMood(mood){
    document.querySelectorAll(".eagle-mascot,.eagle-companion-toggle").forEach(node=>{
      node.classList.remove("mood-proud","mood-thinking","mood-excited","mood-calm");
      node.classList.add("mood-"+mood);
    });
  }
  function speakPolish(text){
    if(window.CzeAmigoAudio?.playText)return window.CzeAmigoAudio.playText(text);
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined")return false;
    const synth=window.speechSynthesis,voice=synth.getVoices().find(v=>/^pl([_-]|$)/i.test(v.lang));
    if(!voice)return false;
    synth.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="pl-PL";utterance.voice=voice;utterance.rate=.86;synth.speak(utterance);return true;
  }
  function refreshMascot(){
    const companion=$(".eagle-companion");
    if(!companion)return;
    const bubble=$(".eagle-companion-bubble",companion);
    if(!bubble)return;
    if(!$(".eagle-companion-tip",bubble)){
      const tip=document.createElement("p");
      tip.className="eagle-companion-tip";
      tip.textContent="Consejo del águila: escucha, repite y usa la frase en una situación real.";
      bubble.appendChild(tip);
      const actions=document.createElement("div");
      actions.className="eagle-companion-actions";
      actions.innerHTML='<button type="button" class="experience-action secondary" data-growth-action="mascot-tip">Otro consejo</button><button type="button" class="experience-action audio-play-button" data-growth-action="mascot-say" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button>';
      bubble.appendChild(actions);
    }
  }
  document.addEventListener("click",event=>{
    const nav=event.target.closest("[data-view]");
    if(nav){
      const view=nav.dataset.view||"inicio";
      if(view==="memoria"){
        event.preventDefault();
        if(location.hash!=="#memoria")location.hash="memoria";
        else{document.querySelectorAll(".app-screen").forEach(screen=>{screen.hidden=screen.dataset.screen!=="memoria";});renderMemoryPage();}
      }
      const messages=mascotMessages[view]||mascotMessages.inicio;
      const bubble=$(".eagle-companion-bubble");
      const tip=$(".eagle-companion-tip",bubble||document);
      if(tip)tip.textContent=messages[Math.floor(Math.random()*messages.length)];
      setMascotMood(view==="misiones"?"excited":view==="perfil"?"proud":"calm");
    }
    const action=event.target.closest("[data-growth-action]");
    if(action){
      if(action.dataset.growthAction==="mascot-tip"){
        const tips=["La sílaba en MAYÚSCULAS marca el acento aproximado.","Ł suena como una U breve, no como la W inglesa.","Aprende «Poproszę…» como una fórmula completa para pedir algo.","No traduzcas palabra por palabra: observa la frase entera."];
        mascotTipIndex=(mascotTipIndex+1)%tips.length;
        const tip=$(".eagle-companion-tip");
        if(tip){tip.textContent=tips[mascotTipIndex];tip.setAttribute("aria-live","polite");}
        setMascotMood("thinking");
      }
      if(action.dataset.growthAction==="mascot-say"){
        if(!speakPolish("Cześć! Uczymy się polskiego. Dasz radę!")){const tip=$(".eagle-companion-tip");if(tip)tip.textContent="Este dispositivo no tiene una voz polaca disponible. Puedes leer la frase y practicarla."; }
        setMascotMood("excited");
      }
    }
  });
  const mascotObserver=new MutationObserver(refreshMascot);
  mascotObserver.observe(document.body,{childList:true,subtree:true});
  refreshMascot();

  /* 2. RUTA DIDÁCTICA DE CINCO ETAPAS EN CADA LECCIÓN A1. */
  const lessonSteps=[
    {title:"Descubre",hint:"Lee la explicación y comprende la idea principal.",selector:".lesson-explanation-carousel"},
    {title:"Observa",hint:"Explora la escena visual y relaciona palabras con significados.",selector:".visual-vocabulary-section,.vocabulary-match-section"},
    {title:"Escucha",hint:"Escucha el vocabulario y repite las expresiones en voz alta.",selector:".a1-word-grid"},
    {title:"Usa la frase",hint:"Lee los ejemplos completos y fíjate en cómo se utilizan.",selector:".a1-example-grid"},
    {title:"Demuestra",hint:"Resuelve los ejercicios. Necesitas dos aciertos de tres.",selector:".a1-evaluation-panel"}
  ];
  function findLessonTargets(screen){
    const sections=[];
    lessonSteps.forEach((step,index)=>{
      let target=null;
      const selectors=step.selector.split(",");
      for(const selector of selectors){target=$(selector,screen);if(target)break;}
      if(target){
        let section=target.closest("section")||target;
        if(index===1&&target.classList.contains("vocabulary-match-game"))section=target.closest("section")||target;
        sections.push({index,section});
      }
    });
    return sections;
  }
  function enhanceA1Lesson(){
    const screen=$('[data-screen="curso-a1"]');
    if(!screen)return;
    const heading=$(".page-heading",screen);
    const lessonTitle=heading&&$("h1",heading);
    const isLesson=Boolean(lessonTitle&&findLessonTargets(screen).length>=4&&$(".a1-evaluation-panel",screen));
    if(!isLesson)return;
    const lessonId=(screen.querySelector('[data-a1-action="start-lesson"]')||{}).dataset?.lesson||normalize(lessonTitle.textContent).replace(/\s/g,"-");
    if($("#guided-lesson-path",screen))return;
    const saved=guideState[lessonId]||[];
    const panel=document.createElement("section");
    panel.id="guided-lesson-path";panel.className="guided-lesson-path";
    panel.innerHTML='<div class="guided-path-heading"><span class="eyebrow">TU RUTA DE APRENDIZAJE</span><h2>Cinco pasos para dominar esta lección</h2><p>No hay prisa: puedes volver a cualquier etapa y repetirla.</p></div><div class="guided-path-steps">'+lessonSteps.map((step,index)=>'<button type="button" class="guided-path-step '+(saved.includes(index)?"is-done":"")+'" data-guided-step="'+index+'"><span class="guided-step-number">'+(saved.includes(index)?"✓":index+1)+'</span><span><strong>'+step.title+'</strong><small>'+step.hint+'</small></span></button>').join("")+'</div><p class="guided-path-status" aria-live="polite">'+saved.length+' de 5 etapas visitadas · Las etapas son una guía, no un bloqueo.</p>';
    if(heading)heading.insertAdjacentElement("afterend",panel);else screen.prepend(panel);
    panel.addEventListener("click",event=>{
      const button=event.target.closest("[data-guided-step]");
      if(!button)return;
      const index=Number(button.dataset.guidedStep);
      const targets=findLessonTargets(screen);
      const match=targets.find(item=>item.index===index)||targets.find(item=>item.index>index)||targets[targets.length-1];
      if(index===4){
        const start=$('[data-a1-action="start-lesson"]',screen);
        if(start)start.click();
      }else if(match&&match.section){
        match.section.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
      }
      const list=guideState[lessonId]||[];
      if(!list.includes(index))list.push(index);
      guideState[lessonId]=list;write(KEYS.guide,guideState);
      button.classList.add("is-done");$(".guided-step-number",button).textContent="✓";
      const status=$(".guided-path-status",panel);
      if(status)status.textContent+="";
      if(status)status.textContent=list.length+" de 5 etapas visitadas · Puedes repetir cualquiera de ellas.";
      setMascotMood(index===4?"proud":"calm");
    });
  }

  /* 3. PRÁCTICA ORAL EN EL CENTRO DE PRÁCTICA.
     SpeechRecognition compara transcripción, no mide fonética ni acento. */
  const oralItems=[
    {pl:"Mam na imię Anna.",es:"Me llamo Anna.",say:"mam na Í-mye AN-na"},
    {pl:"Mieszkam w Polsce.",es:"Vivo en Polonia.",say:"MYESH-kam f PÓL-she"},
    {pl:"Pracuję na drugiej zmianie.",es:"Trabajo en el segundo turno.",say:"pra-TSÚ-ye na DRÚ-ghey ZMYÁ-nye"},
    {pl:"Poproszę kawę z mlekiem.",es:"Un café con leche, por favor.",say:"po-PRÓ-she KÁ-ve s MLE-kyem"},
    {pl:"Gdzie jest dworzec?",es:"¿Dónde está la estación?",say:"GDYE yest DVÓ-zhets"},
    {pl:"Lubię czytać książki.",es:"Me gusta leer libros.",say:"LÚ-bye CHɨ-tach KSHONSH-ki"}
  ];
  let oralIndex=0;
  function oralPanel(){
    const item=oralItems[oralIndex%oralItems.length];
    return '<section class="growth-card oral-coach"><div class="growth-card-heading"><span class="eyebrow">HABLA EN POLACO</span><h2>Entrenador de voz</h2><p>Escucha la frase, dilo con tu voz y compara lo que reconoce el navegador.</p></div><div class="oral-prompt"><span class="oral-index">FRASE '+(oralIndex+1)+' DE '+oralItems.length+'</span><h3>'+esc(item.pl)+'</h3><p>'+esc(item.es)+'</p><small>Pronunciación orientativa: '+esc(item.say)+'</small></div><div class="oral-actions"><button type="button" class="experience-action secondary audio-play-button" data-growth-action="oral-listen" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><button type="button" class="experience-action" data-growth-action="oral-record">🎙️ Hablar</button><button type="button" class="experience-action secondary" data-growth-action="oral-next">Otra frase →</button></div><div class="oral-feedback" id="oral-feedback" aria-live="polite">La práctica oral no da ni quita XP.</div><p class="growth-note">La comprobación depende del reconocimiento de voz del navegador. No evalúa con precisión la pronunciación, el acento ni la articulación. Si el micrófono no está disponible, puedes practicar escuchando y repitiendo.</p></section>';
  }
  function mountOralCoach(){
    const lab=$("#laboratorio");
    if(!lab||$("#growth-oral-coach"))return;
    const wrap=document.createElement("div");wrap.id="growth-oral-coach";wrap.innerHTML=oralPanel();
    const root=$("#learning-experience",lab);
    if(root)root.insertAdjacentElement("afterend",wrap);else lab.appendChild(wrap);
  }
  function startOralRecognition(){
    const feedback=$("#oral-feedback");
    const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!Speech){if(feedback)feedback.textContent="Este navegador no ofrece reconocimiento de voz. Escucha la frase y repítela en voz alta; puedes probar el micrófono en otro navegador compatible.";return;}
    if(!navigator.mediaDevices&&location.protocol!=="https:"){if(feedback)feedback.textContent="El micrófono requiere una conexión segura (HTTPS) y permiso del dispositivo.";return;}
    try{
      if(recognition){recognition.abort();recognition=null;}
      recognition=new Speech();recognition.lang="pl-PL";recognition.interimResults=false;recognition.maxAlternatives=3;
      if(feedback)feedback.textContent="Escuchando… di la frase completa en polaco.";
      recognition.onresult=event=>{
        const item=oralItems[oralIndex%oralItems.length];
        const transcript=event.results[0][0].transcript;
        const expected=normalize(item.pl),heard=normalize(transcript);
        const words=expected.split(" ");
        const hits=words.filter(word=>heard.includes(word)).length;
        const ratio=hits/Math.max(words.length,1);
        if(feedback)feedback.textContent='El navegador entendió: «'+transcript+'». Coincidencia aproximada: '+Math.round(ratio*100)+'%. '+(ratio>=.7?"¡Buen trabajo! La frase se reconoció de forma suficiente.":"Vuelve a escucharla, habla despacio y prueba otra vez.");
        setMascotMood(ratio>=.7?"proud":"thinking");
        const memory=read(KEYS.memory,{cards:{},oral:[]});
        memory.oral=Array.isArray(memory.oral)?memory.oral:[];
        memory.oral.push({date:today(),phrase:item.pl,match:Math.round(ratio*100)});
        memory.oral=memory.oral.slice(-60);write(KEYS.memory,memory);
      };
      recognition.onerror=event=>{if(feedback)feedback.textContent="No se pudo completar el reconocimiento ("+event.error+"). Comprueba el permiso del micrófono y vuelve a intentarlo.";};
      recognition.onend=()=>{recognition=null;};
      recognition.start();
    }catch(error){if(feedback)feedback.textContent="No se pudo iniciar el micrófono. Comprueba los permisos del navegador.";}
  }

  /* 4. RETO INTEGRADOR A1: comprensión, lectura, escritura e interacción oral. */
  const capstoneQuestions=[
    {u:1,q:"¿Qué expresión significa «Soy de otro país»?",o:["Mieszkam w innym kraju.","Jestem z innego kraju.","Mówię po polsku."],a:1},
    {u:1,q:"¿Cómo dices «Mi amiga se llama Marta»?",o:["Moja koleżanka ma na imię Marta.","Mój córka jest Anna.","Mam Anna córka."],a:0},
    {u:2,q:"¿Qué significa «Wstaję o siódmej»?",o:["Me acuesto a las siete.","Me levanto a las siete.","Trabajo hasta las siete."],a:1},
    {u:2,q:"¿Cómo dices «Trabajo en el segundo turno»?",o:["Pracuję na drugiej zmianie.","Odpoczywam w weekend.","Zaczynam o szóstej."],a:0},
    {u:3,q:"¿Cómo pides agua de forma natural?",o:["Poproszę woda.","Poproszę wodę.","Mam wodą."],a:1},
    {u:3,q:"¿Qué significa «Ile kosztuje kilogram jabłek?»?",o:["¿Cuánto pesa una manzana?","¿Cuánto cuesta un kilo de manzanas?","¿Dónde compro manzanas?"],a:1},
    {u:4,q:"¿Qué significa «w kuchni»?",o:["En la cocina.","En el dormitorio.","En el jardín."],a:0},
    {u:4,q:"Completa: «To jest … mieszkanie» (Este es un apartamento nuevo).",o:["nowy","nowa","nowe"],a:2},
    {u:5,q:"¿Qué significa «Na którym peronie?»?",o:["¿A qué hora?","¿En qué andén?","¿Cuánto cuesta el billete?"],a:1},
    {u:5,q:"¿Cómo dices «Gire a la izquierda, por favor»?",o:["Proszę skręcić w lewo.","Proszę iść w prawo.","Proszę jechać prosto."],a:0},
    {u:6,q:"¿Qué significa «Lubię słuchać muzyki»?",o:["Tengo música.","Me gusta escuchar música.","Voy a comprar música."],a:1},
    {u:6,q:"¿Qué significa «Tak, chętnie!»?",o:["No, gracias.","Sí, con gusto.","No tengo tiempo."],a:1}
  ];
  function a1IsComplete(){
    const snapshot=window.CzeAmigoA1?.getProgressSnapshot?.();
    return Boolean(snapshot&&Number(snapshot.completedUnits)>=6&&Number(snapshot.totalUnits)>=6);
  }
  function capstonePassed(){return Boolean(read(KEYS.capstone,{}).passed);}
  function renderCapstoneCard(){
    const screen=$('[data-screen="curso-a1"]');
    if(!screen||!$(".a1-roadmap-grid",screen))return;
    let host=$("#a1-integrative-challenge",screen);
    if(!host){host=document.createElement("section");host.id="a1-integrative-challenge";host.className="section-block";$(".a1-roadmap-grid",screen).closest("section")?.insertAdjacentElement("afterend",host);}
    const done=a1IsComplete(),passed=capstonePassed();
    const signature=(done?"ready":"locked")+"-"+(passed?"passed":"pending");
    if(passed){const status=$(".a1-level-pending",screen);if(status){status.className="a1-level-earned";status.textContent="✓ Has completado el nivel A1 en Cześć Amigo.";} }
    if(host.dataset.state===signature)return;
    host.dataset.state=signature;
    host.innerHTML='<article class="growth-card capstone-card"><span class="eyebrow">EVALUACIÓN FINAL A1</span><h2>Tu reto integrador</h2><p>Una evaluación final para reunir lo aprendido en las seis unidades: presentarte, hablar de tu día, comprar, describir tu casa, moverte por la ciudad y hablar de tus planes.</p><div class="capstone-competencies"><span>🎧 Comprensión</span><span>📖 Lectura</span><span>✍️ Escritura</span><span>🗣️ Expresión oral</span></div>'+(passed?'<p class="capstone-success">✓ Reto superado. Tu reconocimiento interno A1 está conseguido.</p>':done?'<p>Necesitas al menos 9 de 12 respuestas, una presentación escrita y completar la práctica oral o su autoevaluación.</p><button type="button" class="primary-button" data-growth-action="capstone-start">Comenzar evaluación final →</button>':'<p class="capstone-locked">Completa las 18 lecciones y las seis evaluaciones de unidad para desbloquear este reto.</p><button type="button" class="primary-button" disabled>Reto todavía no disponible</button>')+'</article>';
  }
  function capstoneMarkup(){
    if(capstone.phase==="quiz"){
      const q=capstoneQuestions[capstone.index];
      if(!q){capstone.phase="writing";return capstoneMarkup();}
      return '<div class="growth-card capstone-card"><span class="eyebrow">RETO FINAL A1 · PREGUNTA '+(capstone.index+1)+' DE 12</span><h2>'+esc(q.q)+'</h2><div class="capstone-options">'+q.o.map((o,i)=>'<button type="button" class="experience-option" data-capstone-answer="'+i+'">'+esc(o)+'</button>').join("")+'</div><p class="growth-note">Unidad '+q.u+' de 6 · Respuestas correctas: '+capstone.score+'</p><div class="capstone-feedback" aria-live="polite"></div></div>';
    }
    if(capstone.phase==="listening"){
      return '<div class="growth-card capstone-card"><span class="eyebrow">COMPRENSIÓN AUDITIVA</span><h2>Escucha y comprende</h2><p>Pulsa escuchar y elige qué está pidiendo la persona.</p><button type="button" class="experience-action secondary audio-play-button" data-growth-action="capstone-listening-audio" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><div class="capstone-options"><button type="button" class="experience-option" data-capstone-listening-answer="0">Está preguntando dónde está la estación.</button><button type="button" class="experience-option" data-capstone-listening-answer="1">Está pidiendo un billete a Warszawa.</button><button type="button" class="experience-option" data-capstone-listening-answer="2">Está preguntando cuánto cuesta el café.</button></div><div class="capstone-feedback" id="capstone-listening-feedback" aria-live="polite">La frase no aparece escrita: escucha con atención.</div><p class="growth-note">Si tu dispositivo no tiene voz polaca, podrás utilizar una alternativa de lectura; quedará identificada como tal.</p></div>';
    }
    if(capstone.phase==="writing"){
      return '<div class="growth-card capstone-card"><span class="eyebrow">EXPRESIÓN ESCRITA</span><h2>Preséntate en polaco</h2><p>Escribe dos o tres frases. Puedes incluir tu nombre, dónde vives y algo que te gusta hacer.</p><textarea id="capstone-writing" rows="4" maxlength="400" placeholder="Mam na imię… Mieszkam w… Lubię…">'+esc(capstone.writing)+'</textarea><p class="growth-note">Ejemplo de estructura: Mam na imię… · Mieszkam w… · Lubię…</p><button type="button" class="primary-button" data-growth-action="capstone-writing-next">Continuar →</button><div class="capstone-feedback" aria-live="polite"></div></div>';
    }
    return '<div class="growth-card capstone-card"><span class="eyebrow">EXPRESIÓN ORAL</span><h2>Di esta frase en voz alta</h2><p><strong>Mieszkam w Polsce i lubię czytać.</strong></p><p>Vivo en Polonia y me gusta leer.</p><div class="oral-actions"><button type="button" class="experience-action secondary audio-play-button" data-growth-action="capstone-listen" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><button type="button" class="experience-action" data-growth-action="capstone-record">🎙️ Comprobar mi voz</button></div><div class="capstone-feedback" id="capstone-oral-feedback" aria-live="polite">'+esc(capstone.recognized||"Pulsa el micrófono y repite la frase. Si tu navegador no ofrece reconocimiento, podrás hacer una autoevaluación explícita.")+'</div><label class="capstone-self-check"><input type="checkbox" id="capstone-self-check" '+(capstone.oral?"checked":"")+'> He dicho la frase en voz alta y he comprobado que puedo reproducirla.</label><button type="button" class="primary-button" data-growth-action="capstone-finish">Finalizar reto A1 →</button><p class="growth-note">El reconocimiento automático compara palabras transcritas; no mide con precisión acento ni pronunciación. La autoevaluación se identifica como tal.</p></div>';
  }
  function startCapstone(){
    if(!a1IsComplete()){renderCapstoneCard();return;}
    capstone={index:0,score:0,byUnit:{},writing:"",oral:false,listening:false,listeningMode:"audio",recognized:"",phase:"quiz"};
    showCapstone();
  }
  function showCapstone(){
    const screen=$('[data-screen="curso-a1"]');
    if(!screen)return;
    let host=$("#a1-integrative-challenge",screen);
    if(!host){renderCapstoneCard();host=$("#a1-integrative-challenge",screen);}
    if(!host)return;
    host.innerHTML=capstoneMarkup();
    host.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function completeCapstone(){
    const feedback=$("#capstone-oral-feedback");
    const written=normalize(capstone.writing);
    const patterns=[/mam na imie/ ,/mieszkam/ ,/jestem/ ,/lubie/ ,/pracuje/].filter(re=>re.test(written)).length;
    const words=written.split(" ").filter(Boolean).length;
    if(words<7||patterns<2){if(feedback)feedback.textContent="Tu presentación necesita al menos dos estructuras (por ejemplo, mam na imię y mieszkam) y unas siete palabras. Puedes volver a escribirla.";return;}
    if(!capstone.listening){if(feedback)feedback.textContent="Completa primero la actividad de comprensión auditiva.";return;}
    if(!capstone.oral){if(feedback)feedback.textContent="Completa la práctica oral o marca la autoevaluación después de decir la frase en voz alta.";return;}
    const saved=api()?.completeSpecialEvaluation?.("a1-integrative-capstone","Evaluación integradora final A1",25);
    if(!saved||saved.saved!==true){if(feedback)feedback.textContent="No se pudo guardar la evaluación. Comprueba el almacenamiento y vuelve a intentarlo.";return;}
    const record={passed:true,score:capstone.score,total:capstoneQuestions.length, listening:true,listeningMode:capstone.listeningMode,writing:true,oral:true,completedAt:new Date().toISOString()};
    if(!write(KEYS.capstone,record)){if(feedback)feedback.textContent="La evaluación se ha registrado, pero no se pudo guardar el reconocimiento local. No cierres esta pantalla y vuelve a intentarlo.";return;}
    window.dispatchEvent(new Event("czeamigo:academic-progress"));
    const host=$("#a1-integrative-challenge");
    if(host)host.innerHTML='<article class="growth-card capstone-card"><span class="eyebrow">A1 · RETO SUPERADO</span><h2>¡Gratulacje!</h2><p>Has demostrado conocimientos de las seis unidades y has completado las tareas escrita y oral.</p><strong class="capstone-success">Reconocimiento interno A1 conseguido · +25 XP si era tu primera evaluación.</strong><p>Este reconocimiento pertenece a Cześć Amigo y no sustituye un certificado oficial.</p><button type="button" class="primary-button" data-growth-action="capstone-back">Volver al nivel A1</button></article>';
    setMascotMood("proud");
  }

  /* 5. MEMORIA ESPACIADA: usa el vocabulario guardado por el motor central. */
  function getCatalog(){
    const all=[];
    ["CzeAmigoA0","CzeAmigoA1","CzeAmigoA2","CzeAmigoB1","CzeAmigoB2"].forEach(name=>{
      const source=window[name];
      if(source&&typeof source.getVocabularyCatalog==="function"){try{all.push(...source.getVocabularyCatalog());}catch{}}
    });
    return new Map(all.map(item=>[item.id,{id:item.id,pl:item.word,es:item.meaning,say:item.pronunciation||""}]));
  }
  function getLearned(){
    const snapshot=api()?.getSnapshot?.();
    return snapshot&&Array.isArray(snapshot.learnedWords)?snapshot.learnedWords:[];
  }
  function ensureMemory(){
    let data=read(KEYS.memory,{});
    if(!data||typeof data!=="object"||Array.isArray(data))data={};
    if(!data.cards||typeof data.cards!=="object"||Array.isArray(data.cards))data.cards={};
    if(!Array.isArray(data.oral))data.oral=[];
    if(!data.mistakes||typeof data.mistakes!=="object"||Array.isArray(data.mistakes))data.mistakes={};
    const catalog=getCatalog();
    getLearned().forEach(word=>{
      if(!data.cards[word.id])data.cards[word.id]={interval:0,due:isValidDate(word.date)?word.date:today(),last:null,repetitions:0};
    });
    Object.keys(data.cards).forEach(id=>{
      if(!catalog.has(id)){delete data.cards[id];return;}
      const saved=data.cards[id];
      const card=saved&&typeof saved==="object"&&!Array.isArray(saved)?saved:{};
      const interval=Number.isInteger(card.interval)&&card.interval>=0&&card.interval<=90?card.interval:0;
      const repetitions=Number.isInteger(card.repetitions)&&card.repetitions>=0&&card.repetitions<=100000?card.repetitions:0;
      data.cards[id]={interval,due:isValidDate(card.due)?card.due:today(),last:isValidDate(card.last)?card.last:null,repetitions,lastRating:["again","hard","good","easy"].includes(card.lastRating)?card.lastRating:null};
    });
    Object.keys(data.mistakes).forEach(id=>{
      if(!catalog.has(id)){delete data.mistakes[id];return;}
      const saved=data.mistakes[id]&&typeof data.mistakes[id]==="object"?data.mistakes[id]:{};
      data.mistakes[id]={
        count:Number.isInteger(saved.count)?Math.max(0,Math.min(100000,saved.count)):0,
        priority:Number.isInteger(saved.priority)?Math.max(0,Math.min(5,saved.priority)):0,
        streak:Number.isInteger(saved.streak)?Math.max(0,Math.min(100000,saved.streak)):0,
        lastWrong:isValidDate(saved.lastWrong)?saved.lastWrong:null,
        lastCorrect:isValidDate(saved.lastCorrect)?saved.lastCorrect:null,
        source:["exercise","pronunciation","review"].includes(saved.source)?saved.source:"exercise"
      };
    });
    data.oral=data.oral.filter(item=>item&&typeof item==="object"&&isValidDate(item.date)&&typeof item.phrase==="string"&&Number.isFinite(Number(item.match))).map(item=>({date:item.date,phrase:item.phrase,match:Math.max(0,Math.min(100,Math.round(Number(item.match))))})).slice(-60);
    write(KEYS.memory,data);return{data,catalog};
  }
  function recordMistake(wordId,word,source="exercise"){
    if(typeof wordId!=="string"||!wordId)return false;
    const catalog=getCatalog(),entry=catalog.get(wordId);
    if(!entry)return false;
    const progress=api();
    if(typeof progress?.registerWord!=="function")return false;
    progress.registerWord(wordId,word||entry.pl);
    const learned=progress.getSnapshot?.()?.learnedWords?.some(item=>item.id===wordId);
    if(!learned)return false;
    const {data}=ensureMemory(),previous=data.mistakes[wordId]||{count:0,priority:0,streak:0,lastWrong:null,lastCorrect:null,source:"exercise"};
    data.mistakes[wordId]={count:Math.min(100000,previous.count+1),priority:Math.min(5,previous.priority+1),streak:0,lastWrong:today(),lastCorrect:previous.lastCorrect,source:["exercise","pronunciation","review"].includes(source)?source:"exercise"};
    const card=data.cards[wordId]||{interval:0,due:today(),last:null,repetitions:0,lastRating:null};
    data.cards[wordId]={...card,interval:0,due:today(),lastRating:"again"};
    return write(KEYS.memory,data);
  }
  function recordCorrect(wordId){
    if(typeof wordId!=="string"||!wordId)return false;
    const {data}=ensureMemory(),previous=data.mistakes[wordId];
    if(!previous)return false;
    const streak=Math.min(100000,previous.streak+1);
    data.mistakes[wordId]={...previous,priority:streak>=2?Math.max(0,previous.priority-1):previous.priority,streak:streak>=2?0:streak,lastCorrect:today()};
    return write(KEYS.memory,data);
  }
  function renderMemoryPage(){
    const screen=$("#memoria");
    if(!screen)return;
    const {data,catalog}=ensureMemory();
    const learned=getLearned();
    const due=learned.filter(word=>!data.cards[word.id]||String(data.cards[word.id].due||"")<=today()).sort((a,b)=>(data.mistakes[b.id]?.priority||0)-(data.mistakes[a.id]?.priority||0)||String(data.cards[a.id]?.due||"").localeCompare(String(data.cards[b.id]?.due||"")));
    const focus=Object.entries(data.mistakes||{}).filter(([id,item])=>item.priority>0&&catalog.has(id)).sort((a,b)=>b[1].priority-a[1].priority||b[1].count-a[1].count).slice(0,5);
    const focusHtml='<section class="section-block"><h2>Palabras que necesitas reforzar</h2><div class="memory-word-list">'+(focus.length?focus.map(([id,item])=>{const word=catalog.get(id);return '<article class="memory-word-row"><div><strong>'+esc(word.pl)+'</strong><p>'+esc(word.es)+'</p><small>Errores registrados: '+item.count+' · Prioridad: '+item.priority+'/5</small></div><button type="button" class="text-button audio-play-button" data-memory-speak="'+esc(word.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button></article>';}).join(""):'<p class="growth-note">Todavía no hay palabras marcadas para reforzar. Los errores en ejercicios y micrófono aparecerán aquí.</p>')+'</div></section>';
    const oral=data.oral||[];
    const last=oral.length?oral[oral.length-1]:null;
    screen.innerHTML='<section class="page-heading"><button type="button" class="back-button" data-growth-action="memory-back">← Volver al centro de práctica</button><span class="eyebrow">TU MEMORIA DE APRENDIZAJE</span><h1>Lo que ya estás aprendiendo</h1><p>Las palabras que guardas vuelven a aparecer según el tiempo que necesitas para recordarlas. Si fallas una palabra en un ejercicio o con el micrófono, se añade a tu colección y tendrá prioridad en el repaso.</p></section><section class="memory-summary"><article><strong>'+learned.length+'</strong><span>Palabras guardadas</span></article><article><strong>'+due.length+'</strong><span>Pendientes hoy</span></article><article><strong>'+Object.values(data.cards).filter(c=>c.interval>=7).length+'</strong><span>Recordadas a largo plazo</span></article><article><strong>'+focus.length+'</strong><span>A reforzar</span></article></section>'+focusHtml+'<section id="memory-session-area">'+(learned.length?'<article class="growth-card"><h2>Tu siguiente repaso</h2><p>'+(due.length?due.length+' palabras están listas para practicar. Las que más te cuestan aparecen primero. La sesión incluye hasta cinco.':'No tienes tarjetas pendientes hoy. ¡Vuelve mañana!')+'</p><button type="button" class="primary-button" data-growth-action="memory-start" '+(due.length?"":"disabled")+'>'+(due.length?"Empezar repaso →":"Todo al día")+'</button></article>':'<article class="growth-card"><h2>Tu colección está vacía</h2><p>Entra en Cursos → Vocabulario y guarda palabras que quieras aprender. Después aparecerán aquí.</p><button type="button" class="primary-button" data-growth-action="memory-open-vocab">Abrir vocabulario →</button></article>')+'</section><section class="section-block"><h2>Tu calendario de memoria</h2><div class="memory-word-list">'+learned.map(word=>{const item=catalog.get(word.id)||{pl:word.word,es:"",say:""};const card=data.cards[word.id]||{due:today(),interval:0};return '<article class="memory-word-row"><div><strong>'+esc(item.pl)+'</strong><p>'+esc(item.es)+'</p><small>Próximo repaso: '+esc(card.due)+' · Intervalo: '+Number(card.interval||0)+' días</small></div><button type="button" class="text-button audio-play-button" data-memory-speak="'+esc(item.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button></article>';}).join("")+'</div></section><p class="growth-note">Tus datos de memoria se guardan en este dispositivo. El repaso comparte la recompensa diaria de 5 XP con el repaso del centro de práctica: no se puede cobrar dos veces el mismo día.</p>'+(last?'<p class="growth-note">Última práctica oral: '+esc(last.phrase)+' · coincidencia aproximada '+Number(last.match)+'%.</p>':"");
  }
  function startMemorySession(){
    const {data,catalog}=ensureMemory();
    const due=getLearned().filter(word=>!data.cards[word.id]||String(data.cards[word.id].due||"")<=today()).sort((a,b)=>(data.mistakes[b.id]?.priority||0)-(data.mistakes[a.id]?.priority||0)||String(data.cards[a.id]?.due||"").localeCompare(String(data.cards[b.id]?.due||"")));
    memorySession={queue:due.slice(0,5).map(word=>({word,catalog:catalog.get(word.id)||{pl:word.word,es:"",say:""}})),index:0,revealed:false};
    renderMemoryCard();
  }
  function renderMemoryCard(){
    const area=$("#memory-session-area");
    if(!area||!memorySession)return;
    const current=memorySession.queue[memorySession.index];
    if(!current){
      const result=api()?.completeDailyReview?.("experience-review-"+today(),"Repaso inteligente del vocabulario",5);
      area.innerHTML='<article class="growth-card"><h2>Repaso terminado</h2><p>Has practicado '+memorySession.queue.length+' palabras.</p><p>'+(result&&result.awarded?"Has conseguido 5 XP.": "La recompensa diaria ya se había conseguido o no se pudo guardar.")+'</p><button type="button" class="primary-button" data-growth-action="memory-return">Ver mi memoria →</button></article>';
      return;
    }
    const item=current.catalog;
    area.innerHTML='<article class="growth-card memory-flashcard"><span class="eyebrow">TARJETA '+(memorySession.index+1)+' DE '+memorySession.queue.length+'</span><h2>'+esc(item.pl)+'</h2><button type="button" class="experience-action secondary audio-play-button" data-memory-speak="'+esc(item.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button>'+(memorySession.error?'<p class="growth-note" role="alert">'+esc(memorySession.error)+'</p>':"")+(memorySession.revealed?'<div class="memory-answer"><strong>'+esc(item.es)+'</strong><p class="pronunciation">Pronunciación: '+esc(item.say)+'</p><p>¿Con qué facilidad recordaste esta palabra?</p><div class="memory-ratings"><button type="button" data-memory-rate="again">Otra vez</button><button type="button" data-memory-rate="hard">Difícil</button><button type="button" data-memory-rate="good">Bien</button><button type="button" data-memory-rate="easy">Fácil</button></div></div>':'<button type="button" class="primary-button" data-growth-action="memory-reveal">Mostrar significado</button>')+'</article>';
  }
  function rateMemory(rating){
    const current=memorySession&&memorySession.queue[memorySession.index];
    if(!current||!["again","hard","good","easy"].includes(rating))return;
    const {data}=ensureMemory();
    const previous=data.cards[current.word.id]||{interval:0,due:today(),last:null,repetitions:0};
    const base=Math.max(1,Number(previous.interval)||1);
    const intervals={
      again:1,
      hard:Math.min(30,Math.max(2,Math.round(base*1.3))),
      good:previous.interval?Math.min(60,Math.max(3,Math.round(previous.interval*2))):3,
      easy:previous.interval?Math.min(90,Math.max(7,Math.round(previous.interval*3))):7
    };
    const card={...previous,interval:intervals[rating],due:addDays(today(),intervals[rating]),last:today(),lastRating:rating,repetitions:rating==="again"?0:(Number(previous.repetitions)||0)+1};
    data.cards[current.word.id]=card;
    const mistake=data.mistakes[current.word.id];
    if(mistake){
      const priorityChange={again:1,hard:0,good:-1,easy:-2}[rating];
      data.mistakes[current.word.id]={...mistake,count:Math.min(100000,mistake.count+(rating==="again"?1:0)),priority:Math.max(0,Math.min(5,mistake.priority+priorityChange)),streak:rating==="again"?0:Math.min(100000,mistake.streak+1),lastWrong:rating==="again"?today():mistake.lastWrong,lastCorrect:rating==="again"?mistake.lastCorrect:today(),source:"review"};
    }
    if(!write(KEYS.memory,data)){
      memorySession.error="No se pudo guardar el calendario de repaso. Tu tarjeta no ha avanzado; comprueba el espacio disponible y vuelve a intentarlo.";
      renderMemoryCard();
      return;
    }
    memorySession.error=null;
    memorySession.index++;memorySession.revealed=false;renderMemoryCard();
  }

  /* 6. CULTURA: pequeño reto de comprensión integrado en el pasaporte existente. */
  const cultureQuestions=[
    {q:"¿Qué ciudad alberga el castillo de Wawel?",o:["Cracovia","Warszawa","Poznań"],a:0},
    {q:"¿Qué es el piernik de Toruń?",o:["Un queso ahumado","Un pan de jengibre tradicional","Una sopa"],a:1},
    {q:"¿Qué representa la Wigilia?",o:["La cena de Nochebuena","La llegada de la primavera","Una fiesta de verano"],a:0},
    {q:"¿Qué colores tiene la bandera de Polonia?",o:["Azul y amarillo","Blanco y rojo","Verde y blanco"],a:1},
    {q:"¿Dónde se encuentra el famoso castillo de Malbork?",o:["En la región de Pomerania","En los montes Tatra","En el centro de Varsovia"],a:0},
    {q:"¿Qué plato polaco suele prepararse con masa rellena?",o:["Pierogi","Bigos","Żurek"],a:0}
  ];
  function culturePanel(){
    const state=read(KEYS.culture,{passed:false,score:0});
    if(cultureSession){
      const q=cultureQuestions[cultureSession.index];
      if(!q)return '<article class="growth-card culture-quiz"><h2>Reto cultural terminado</h2><p>Resultado: '+cultureSession.score+' de 6.</p><p>'+(cultureSession.score>=5?"¡Has superado el reto! Conoces un poco mejor la cultura polaca.":"Vuelve a explorar las fotografías y los textos y prueba otra vez.")+'</p><button type="button" class="primary-button" data-growth-action="culture-retry">Repetir reto</button></article>';
      return '<article class="growth-card culture-quiz"><span class="eyebrow">RETO CULTURAL · '+(cultureSession.index+1)+' DE 6</span><h2>'+esc(q.q)+'</h2><div class="capstone-options">'+q.o.map((o,i)=>'<button type="button" class="experience-option" data-culture-answer="'+i+'">'+esc(o)+'</button>').join("")+'</div><p class="growth-note">Este reto refuerza lo que has leído en Cultura. No altera tu XP ni tus sellos de ciudades.</p></article>';
    }
    return '<article class="growth-card culture-quiz"><span class="eyebrow">EXPLORA Y COMPRUEBA</span><h2>Reto cultural de Polonia</h2><p>Seis preguntas sobre gastronomía, fiestas, castillos y símbolos. Primero explora las fotografías y después comprueba lo que recuerdas.</p>'+(state.passed?'<p class="capstone-success">✓ Reto superado anteriormente · '+state.score+'/6</p>':'<p>Necesitas cinco respuestas correctas de seis.</p>')+'<button type="button" class="primary-button" data-growth-action="culture-start">'+(state.passed?"Volver a practicar →":"Comenzar reto →")+'</button></article>';
  }
  function mountCultureChallenge(){
    const app=$("#passport-app"),content=$("#passport-content");
    if(!app||!content||app.dataset.activeTab!=="culture")return;
    if($("#passport-culture-growth",content))return;
    const panel=document.createElement("div");panel.id="passport-culture-growth";panel.innerHTML=culturePanel();
    content.appendChild(panel);
  }

  /* Navegación y eventos de los módulos nuevos. */
  function mountMemoryScreen(){
    if($("#memoria"))return;
    const main=$("main");if(!main)return;
    const screen=document.createElement("section");
    screen.id="memoria";screen.className="app-screen";screen.dataset.screen="memoria";screen.hidden=true;
    main.appendChild(screen);
  }
  document.addEventListener("click",event=>{
    const target=event.target instanceof Element?event.target:null;
    const action=target?.closest("[data-growth-action]");
    if(action){
      const name=action.dataset.growthAction;
      if(name==="oral-listen"){const item=oralItems[oralIndex%oralItems.length];if(!speakPolish(item.pl)){const f=$("#oral-feedback");if(f)f.textContent="No hay una voz polaca instalada en este dispositivo.";}return;}
      if(name==="oral-record"){startOralRecognition();return;}
      if(name==="oral-next"){oralIndex=(oralIndex+1)%oralItems.length;const host=$("#growth-oral-coach");if(host)host.innerHTML=oralPanel();return;}
      if(name==="capstone-start"){startCapstone();return;}
      if(name==="capstone-writing-next"){
        capstone.writing=$("#capstone-writing")?.value||"";
        const text=normalize(capstone.writing);
        const patterns=[/mam na imie/,/mieszkam/,/jestem/,/lubie/,/pracuje/].filter(re=>re.test(text)).length;
        if(text.split(" ").filter(Boolean).length<7||patterns<2){const f=$(".capstone-feedback");if(f)f.textContent="Escribe al menos siete palabras y utiliza dos estructuras, por ejemplo «mam na imię» y «mieszkam».";return;}
        capstone.phase="oral";showCapstone();return;
      }
      if(name==="capstone-listening-audio"){if(!speakPolish("Poproszę bilet do Warszawy.")){capstone.listeningMode="text-fallback";const f=$("#capstone-listening-feedback");if(f)f.textContent="No hay una voz polaca instalada. Alternativa de lectura: «Poproszę bilet do Warszawy». Después elige su significado.";}return;}
      if(name==="capstone-listen"){speakPolish("Mieszkam w Polsce i lubię czytać.");return;}
      if(name==="capstone-record"){
        const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
        const feedback=$("#capstone-oral-feedback");
        if(!Speech){if(feedback)feedback.textContent="Este navegador no ofrece reconocimiento. Di la frase en voz alta y, si la has practicado, utiliza la autoevaluación.";return;}
        try{
          const rec=new Speech();rec.lang="pl-PL";rec.interimResults=false;rec.maxAlternatives=2;
          if(feedback)feedback.textContent="Escuchando…";
          rec.onresult=e=>{
            const heard=normalize(e.results[0][0].transcript);
            const required=["mieszkam","polsce","lubie","czytac"];
            const count=required.filter(word=>heard.includes(word)).length;
            capstone.recognized="El navegador entendió: "+e.results[0][0].transcript+" · "+count+"/4 palabras clave.";
            capstone.oral=count>=3;
            if(feedback)feedback.textContent=capstone.recognized+(capstone.oral?" ¡Frase reconocida!":" Vuelve a intentarlo o realiza una autoevaluación después de practicar.");
            const check=$("#capstone-self-check");if(check&&capstone.oral)check.checked=true;
          };
          rec.onerror=e=>{if(feedback)feedback.textContent="No se pudo reconocer la frase ("+e.error+"). Puedes repetir o usar la autoevaluación.";};
          rec.start();
        }catch(error){if(feedback)feedback.textContent="No se pudo iniciar el micrófono. Comprueba los permisos.";}
        return;
      }
      if(name==="capstone-finish"){
        capstone.writing=$("#capstone-writing")?.value||capstone.writing;
        const check=$("#capstone-self-check");
        if(check&&check.checked)capstone.oral=true;
        completeCapstone();return;
      }
      if(name==="capstone-back"){const screen=$('[data-screen="curso-a1"]');if(screen)screen.scrollTo({top:0,behavior:"smooth"});renderCapstoneCard();return;}
      if(name==="memory-back"){location.hash="laboratorio";return;}
      if(name==="memory-open-vocab"){location.hash="vocabulario";return;}
      if(name==="memory-start"){startMemorySession();return;}
      if(name==="memory-reveal"){memorySession.revealed=true;renderMemoryCard();return;}
      if(name==="memory-return"){renderMemoryPage();return;}
      if(name==="culture-start"){cultureSession={index:0,score:0};mountCultureChallenge();const p=$("#passport-culture-growth");if(p)p.innerHTML=culturePanel();return;}
      if(name==="culture-retry"){cultureSession={index:0,score:0};const p=$("#passport-culture-growth");if(p)p.innerHTML=culturePanel();return;}
    }
    const rate=event.target.closest("[data-memory-rate]");
    if(rate){rateMemory(rate.dataset.memoryRate);return;}
    const speech=event.target.closest("[data-memory-speak]");
    if(speech){speakPolish(speech.dataset.memorySpeak);return;}
    const answer=event.target.closest("[data-capstone-answer]");
    if(answer){
      const card=answer.closest(".capstone-card");
      if(card?.dataset.answerLocked==="true")return;
      if(card)card.dataset.answerLocked="true";
      const q=capstoneQuestions[capstone.index],choice=Number(answer.dataset.capstoneAnswer);
      const correct=choice===q.a;
      if(correct){capstone.score++;capstone.byUnit[q.u]=(capstone.byUnit[q.u]||0)+1;}
      card?.querySelectorAll("[data-capstone-answer]").forEach(button=>{
        button.disabled=true;
        const selected=Number(button.dataset.capstoneAnswer);
        if(selected===q.a)button.classList.add("answer-correct");
        else if(selected===choice)button.classList.add("answer-incorrect");
      });
      const feedback=card?.querySelector(".capstone-feedback");
      if(feedback)feedback.textContent=correct?"¡Correcto! Muy bien.":"No es esa. La respuesta correcta está marcada en verde.";
      window.setTimeout(()=>{
        capstone.index++;
        if(capstone.index===capstoneQuestions.length){
          const unitCoverage=Object.keys(capstone.byUnit).length;
          if(capstone.score<9||unitCoverage<6){
            const host=$("#a1-integrative-challenge");
            if(host)host.innerHTML='<article class="growth-card capstone-card"><h2>Necesitas un poco más de práctica</h2><p>Resultado: '+capstone.score+'/12. Debes alcanzar 9 aciertos y responder al menos una pregunta de cada unidad.</p><button type="button" class="primary-button" data-growth-action="capstone-start">Repetir evaluación →</button></article>';
            return;
          }
          capstone.phase="listening";
        }
        showCapstone();
      },560);
      return;
    }
    const listeningAnswer=event.target.closest("[data-capstone-listening-answer]");
    if(listeningAnswer){
      if(Number(listeningAnswer.dataset.capstoneListeningAnswer)===1){
        capstone.listening=true;capstone.phase="writing";showCapstone();
      }else{
        const feedback=$("#capstone-listening-feedback");
        if(feedback)feedback.textContent="No es esa respuesta. Escucha otra vez: «Poproszę bilet do Warszawy» significa que pide un billete a Warszawa.";
      }
      return;
    }
    const cultureAnswer=event.target.closest("[data-culture-answer]");
    if(cultureAnswer&&cultureSession){
      const card=cultureAnswer.closest(".culture-quiz");
      if(card?.dataset.answerLocked==="true")return;
      if(card)card.dataset.answerLocked="true";
      const q=cultureQuestions[cultureSession.index],choice=Number(cultureAnswer.dataset.cultureAnswer);
      const correct=choice===q.a;
      if(correct)cultureSession.score++;
      card?.querySelectorAll("[data-culture-answer]").forEach(button=>{
        button.disabled=true;
        const selected=Number(button.dataset.cultureAnswer);
        if(selected===q.a)button.classList.add("answer-correct");
        else if(selected===choice)button.classList.add("answer-incorrect");
      });
      const note=card?.querySelector(".growth-note");
      if(note)note.textContent=correct?"¡Correcto! Has sumado un acierto.":"La respuesta correcta está marcada en verde.";
      window.setTimeout(()=>{
        cultureSession.index++;
        if(cultureSession.index>=cultureQuestions.length){
          const result={passed:cultureSession.score>=5,score:cultureSession.score,completedAt:new Date().toISOString()};
          write(KEYS.culture,result);
        }
        const panel=$("#passport-culture-growth");
        if(panel)panel.innerHTML=culturePanel();
      },560);
      return;
    }
  });
  document.addEventListener("change",event=>{
    if(event.target.id==="capstone-self-check"&&event.target.checked)capstone.oral=true;
  });

  function mountNavigation(){
    mountMemoryScreen();
    const lab=$("#laboratorio");
    if(lab&&!$("#open-learning-memory",lab)){
      const button=document.createElement("button");
      button.id="open-learning-memory";button.type="button";button.className="memory-launch-button";button.dataset.view="memoria";
      button.innerHTML='<span>🧠</span><span><strong>Mi memoria de aprendizaje</strong><small>Palabras pendientes, repasos y progreso personal</small></span><span>→</span>';
      const root=$("#learning-experience",lab);
      if(root)root.insertAdjacentElement("afterend",button);else lab.appendChild(button);
    }
    const profile=$('[data-screen="perfil"]');
    if(profile&&!$("#profile-memory-link",profile)){
      const section=document.createElement("section");section.className="section-block";section.id="profile-memory-link";
      section.innerHTML='<article class="growth-card"><h2>Tu memoria de aprendizaje</h2><p>Consulta las palabras que has guardado y organiza tus repasos.</p><button type="button" class="primary-button" data-view="memoria">Abrir mi memoria →</button></article>';
      const academic=$("#academic-levels-progress",profile)?.closest("section");
      if(academic)academic.insertAdjacentElement("afterend",section);
    }
  }
  function refresh(){
    mountNavigation();refreshMascot();enhanceA1Lesson();renderCapstoneCard();mountOralCoach();mountCultureChallenge();
  }
  const observer=new MutationObserver(()=>refresh());
  function init(){
    mountNavigation();refreshMascot();enhanceA1Lesson();renderCapstoneCard();mountOralCoach();mountCultureChallenge();
    observer.observe(document.body,{childList:true,subtree:true});
    document.addEventListener("click",event=>{
      if(event.target.closest('[data-view="memoria"]'))setTimeout(renderMemoryPage,0);
      if(event.target.closest('[data-view="curso-a1"]'))setTimeout(renderCapstoneCard,0);
    });
    window.addEventListener("hashchange",()=>{if(location.hash==="#memoria")renderMemoryPage();});
    window.addEventListener("czeamigo:academic-progress",()=>{renderCapstoneCard();});
    window.CzeAmigoGrowth={refresh,openMemory(){location.hash="#memoria";renderMemoryPage();},recordMistake,recordCorrect,getMemorySnapshot(){const {data}=ensureMemory();return{cards:Object.keys(data.cards).length,due:Object.values(data.cards).filter(c=>String(c.due||"")<=today()).length,mistakes:Object.values(data.mistakes).reduce((sum,item)=>sum+item.count,0),focusWords:Object.values(data.mistakes).filter(item=>item.priority>0).length,capstonePassed:capstonePassed(),culturePassed:Boolean(read(KEYS.culture,{}).passed)};}};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();