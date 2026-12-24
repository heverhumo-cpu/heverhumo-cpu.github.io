/* CZEŚĆ AMIGO · EXPERIENCIA DE APRENDIZAJE */
(() => {
  "use strict";
  const STORE="cze-amigo-experience-v1";
  const NOTEBOOK="cze-amigo-notebook-v1";
  const $=(selector,root=document)=>root.querySelector(selector);
  const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const today=()=>new Date().toLocaleDateString("en-CA");
  const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
  const baseWords=[
    {id:"ex-czesc",pl:"Cześć",es:"Hola",say:"CHÉSHCH",kind:"saludo"},
    {id:"ex-dzien",pl:"Dzień dobry",es:"Buenos días",say:"DYEN DÓ-brɨ",kind:"saludo"},
    {id:"ex-prosze",pl:"Proszę",es:"Por favor / aquí tiene",say:"PRÓ-she",kind:"cortesía"},
    {id:"ex-dziekuje",pl:"Dziękuję",es:"Gracias",say:"dzhyen-KÚ-ye",kind:"cortesía"},
    {id:"ex-kawa",pl:"Kawa",es:"Café",say:"KÁ-va",kind:"comida"},
    {id:"ex-woda",pl:"Woda",es:"Agua",say:"VÓ-da",kind:"comida"},
    {id:"ex-chleb",pl:"Chleb",es:"Pan",say:"JLEP",kind:"comida"},
    {id:"ex-sklep",pl:"Sklep",es:"Tienda",say:"SKLEP",kind:"lugares"},
    {id:"ex-bilet",pl:"Bilet",es:"Billete",say:"BÍ-let",kind:"viajes"},
    {id:"ex-dworzec",pl:"Dworzec",es:"Estación",say:"DVÓ-zhets",kind:"viajes"},
    {id:"ex-dom",pl:"Dom",es:"Casa",say:"DOM",kind:"familia"},
    {id:"ex-rodzina",pl:"Rodzina",es:"Familia",say:"ro-DZÍ-na",kind:"familia"},
    {id:"ex-corka",pl:"Córka",es:"Hija",say:"TSÓR-ka",kind:"familia"},
    {id:"ex-praca",pl:"Praca",es:"Trabajo",say:"PRÁ-tsa",kind:"trabajo"},
    {id:"ex-mleko",pl:"Mleko",es:"Leche",say:"MLE-ko",kind:"comida"},
    {id:"ex-mam",pl:"Mam",es:"Tengo",say:"MAM",kind:"verbos"}
  ];
  const builderSentences=[
    {pl:"Moja córka ma na imię Sofía.",es:"Mi hija se llama Sofía.",say:"MÓ-ya TSÓR-ka ma na Í-mye SO-fya",tokens:["Moja","córka","ma","na","imię","Sofía."]},
    {pl:"Mam na imię Sofía.",es:"Me llamo Sofía.",say:"MAM na Í-mye SO-fya",tokens:["Mam","na","imię","Sofía."]},
    {pl:"Jestem z Kolumbii.",es:"Soy de Colombia.",say:"YES-tem s ko-LUM-byi",tokens:["Jestem","z","Kolumbii."]},
    {pl:"Mieszkam w Polsce.",es:"Vivo en Polonia.",say:"MYÉSH-kam f POL-she",tokens:["Mieszkam","w","Polsce."]},
    {pl:"Lubię kawę.",es:"Me gusta el café.",say:"LÚ-bye KA-ve",tokens:["Lubię","kawę."]},
    {pl:"Gdzie jest przystanek?",es:"¿Dónde está la parada?",say:"GDYE yest PSHɨ-STA-nek",tokens:["Gdzie","jest","przystanek?"]},
    {pl:"Poproszę kawę.",es:"Un café, por favor.",say:"po-PRÓ-she KA-ve",tokens:["Poproszę","kawę."]}
  ];
  const phrases=[
    {pl:"Poproszę bilet do Gdańska.",es:"Un billete a Gdańsk, por favor.",say:"po-PRÓ-she BÍ-let do GDAÑ-ska"},
    {pl:"Gdzie jest najbliższy przystanek?",es:"¿Dónde está la parada más cercana?",say:"GDYE yest nay-BLÍZH-shi PSHɨ-sta-nek"},
    {pl:"Ile to kosztuje?",es:"¿Cuánto cuesta?",say:"Í-le to kosh-TÚ-ye"}
  ];
  const scenarios=[
    {id:"shop",icon:"🛒",title:"En el supermercado",goal:"Quieres preguntar cuánto cuesta el pan.",line:"Przepraszam, ile kosztuje chleb?",say:"pshe-PRÁ-sham Í-le kosh-TÚ-ye JLEP",translation:"Disculpe, ¿cuánto cuesta el pan?",options:[["Ile kosztuje chleb?","¿Cuánto cuesta el pan?",true],["Gdzie jest pociąg?","¿Dónde está el tren?",false],["Mam na imię Sofía.","Me llamo Sofía.",false]],explain:"Para preguntar el precio usamos «Ile kosztuje…?»."},
    {id:"pharmacy",icon:"💊",title:"En la farmacia",goal:"Quieres pedir algo para el dolor de cabeza.",line:"Poproszę coś na ból głowy.",say:"po-PRÓ-she tsosh na BUL GŁÓ-vi",translation:"Quisiera algo para el dolor de cabeza.",options:[["Poproszę coś na ból głowy.","Quisiera algo para el dolor de cabeza.",true],["Poproszę kawę.","Quisiera un café.",false],["O której odjeżdża pociąg?","¿A qué hora sale el tren?",false]],explain:"«Coś na…» significa «algo para…». En una farmacia puedes explicar qué necesitas."},
    {id:"train",icon:"🚆",title:"En la estación",goal:"Necesitas un billete a Gdańsk.",line:"Poproszę bilet do Gdańska.",say:"po-PRÓ-she BÍ-let do GDAÑ-ska",translation:"Un billete a Gdańsk, por favor.",options:[["Poproszę bilet do Gdańska.","Un billete a Gdańsk, por favor.",true],["Gdzie jest apteka?","¿Dónde está la farmacia?",false],["Szukam mieszkania.","Estoy buscando vivienda.",false]],explain:"«Poproszę» es una fórmula cortés muy útil al pedir algo."},
    {id:"work",icon:"🧰",title:"En el trabajo",goal:"No entiendes una instrucción y pides que la repitan.",line:"Czy możesz powtórzyć?",say:"CHɨ MÓ-zhesh pov-TÚ-zhich",translation:"¿Puedes repetir?",options:[["Czy możesz powtórzyć?","¿Puedes repetir?",true],["Gdzie jest mój bilet?","¿Dónde está mi billete?",false],["To jest moja córka.","Esta es mi hija.",false]],explain:"«Czy możesz…?» permite formular una petición de manera natural."},
    {id:"home",icon:"🏠",title:"Buscando vivienda",goal:"Quieres decir que buscas un apartamento.",line:"Szukam mieszkania.",say:"SHÚ-kam myesh-KÁ-nya",translation:"Estoy buscando un apartamento.",options:[["Szukam mieszkania.","Estoy buscando un apartamento.",true],["Szukam kawy.","Estoy buscando café.",false],["Mam bilet.","Tengo un billete.",false]],explain:"«Szukam» significa «busco» y «mieszkania» es la forma usada aquí para apartamento."},
    {id:"city",icon:"🧭",title:"En la ciudad",goal:"Quieres preguntar dónde está el casco antiguo.",line:"Gdzie jest Stare Miasto?",say:"GDYE yest STÁ-re MYÁS-to",translation:"¿Dónde está el casco antiguo?",options:[["Gdzie jest Stare Miasto?","¿Dónde está el casco antiguo?",true],["Ile kosztuje mleko?","¿Cuánto cuesta la leche?",false],["Jestem zmęczony.","Estoy cansado (masculino).",false]],explain:"«Gdzie jest…?» significa «¿Dónde está…?»."}
  ];
  const sounds=[
    ["SZ","szkoła","Escuela","SHKÓ-ua","El sonido se aproxima a una «sh»."],
    ["Ś","środa","Miércoles","SHRÓ-da","Es una consonante más suave y palatal que SZ."],
    ["CZ","czas","Tiempo","CHAS","Se parece a una «ch» más firme."],
    ["Ć","ćwiczyć","Practicar","CHÍ-vich","Es una «ch» suave, con la lengua más adelantada."],
    ["Ł","mały","Pequeño","MÁ-uɨ","Ł suena como una U breve o semivocal, no como la W inglesa."],
    ["Ą","są","Son / están","SON (nasal)","Vocal nasal; su realización cambia según el sonido siguiente."],
    ["Ę","dziękuję","Gracias","dzhyen-KÚ-ye","Vocal nasal; escucha la palabra completa, no la leas como una E española."]
  ];
  const state=read(STORE,{daily:{},mistakes:{},sessions:[],answers:0,correct:0,lastVisit:null});
  state.daily=state.daily||{};state.mistakes=state.mistakes||{};state.sessions=Array.isArray(state.sessions)?state.sessions:[];
  const notebook=read(NOTEBOOK,[]);
  let activeTab="daily",matchState=null,builderState=[],builderIndex=0,builderChecked=false,scenarioId="shop",reviewState=null,quickTest=null,storyId="family";
  let sessionStarted=Date.now(),sessionRecorded=false;
  const root=document.getElementById("learning-experience");
  if(!root)return;
  function getCatalog(){
    const all=[];
    ["CzeAmigoA0","CzeAmigoA1","CzeAmigoA2","CzeAmigoB1","CzeAmigoB2"].forEach(name=>{
      const api=window[name];
      if(api&&typeof api.getVocabularyCatalog==="function"){try{all.push(...api.getVocabularyCatalog());}catch{}}
    });
    const map=new Map(all.map(w=>[w.id,w]));
    baseWords.forEach(w=>{if(!map.has(w.id))map.set(w.id,{id:w.id,word:w.pl,meaning:w.es,pronunciation:w.say});});
    return [...map.values()].map(w=>({id:w.id,pl:w.word,es:w.meaning,say:w.pronunciation||""}));
  }
  function mascot(mood="idle",message="¡Vamos paso a paso! Cada intento te enseña algo."){
    return '<div class="eagle-mascot is-'+esc(mood)+'"><img src="assets/alex-full-body.webp?v=20261218-09" alt="Álex, mascota de Cześć Amigo"></div><div class="eagle-speech" aria-live="polite">'+esc(message)+'</div>';
  }
  function panelButton(text,action,extra=""){return '<button type="button" class="experience-action '+extra+'" data-exp-action="'+action+'">'+text+'</button>';}
  function speak(text,rate=.86){
    if(window.CzeAmigoAudio?.playText)return window.CzeAmigoAudio.playText(text);
    if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){announce("Este navegador no permite reproducir audio.");return false;}
    const synth=window.speechSynthesis,voices=synth.getVoices(),voice=voices.find(v=>/^pl([_-]|$)/i.test(v.lang));
    if(!voice){announce("No hay una voz ni una grabación polaca disponible para esta expresión. Comprueba la conexión e inténtalo de nuevo.");return false;}
    synth.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="pl-PL";utterance.voice=voice;utterance.rate=rate;synth.speak(utterance);return true;
  }
  function announce(message,kind=""){
    const box=$('[data-exp-panel="'+activeTab+'"] .experience-feedback',root);if(box){box.textContent=message;box.className="experience-feedback "+kind;}
    const bird=$(".eagle-mascot",root);if(bird){bird.classList.remove("is-proud","is-thinking","is-sad");bird.classList.add(kind==="good"?"is-proud":kind==="bad"?"is-thinking":"is-idle");}
    const bubble=$(".eagle-speech",root);if(bubble)bubble.textContent=message;
  }
  function saveSession(correct){
    state.answers=(Number(state.answers)||0)+1;
    if(correct)state.correct=(Number(state.correct)||0)+1;
    state.sessions=Array.isArray(state.sessions)?state.sessions:[];
    state.sessions.push({date:today(),correct:Boolean(correct),at:Date.now()});
    state.sessions=state.sessions.slice(-250);
    write(STORE,state);
  }
  function addMistake(id){
    state.mistakes=state.mistakes||{};
    state.mistakes[id]=(Number(state.mistakes[id])||0)+1;
    write(STORE,state);
  }
  function awardDaily(){
    const key=today();
    if(state.daily[key])return false;
    const api=window.CzeAmigoProgress;
    if(!api||typeof api.completeChallenge!=="function")return false;
    const result=api.completeChallenge("eagle-daily-"+key,"Reto diario de Álex");
    if(result&&result.saved){state.daily[key]=true;write(STORE,state);return Boolean(result.awarded);}
    if(result&&result.duplicate){state.daily[key]=true;write(STORE,state);}
    return Boolean(state.daily[key]);
  }
  function renderDaily(){
    const day=Math.floor(new Date(today()+"T00:00:00").getTime()/86400000);
    const item=baseWords[day%baseWords.length];
    const options=[item.es,baseWords[(day+3)%baseWords.length].es,baseWords[(day+7)%baseWords.length].es].sort((a,b)=>((a.charCodeAt(0)+day)%7)-((b.charCodeAt(0)+day)%7));
    const completed=Boolean(state.daily[today()]);
    return '<div class="experience-card"><span class="eyebrow">RETO DIARIO · 10 XP</span><h2>¿Qué significa «'+esc(item.pl)+'»?</h2><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(item.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><p class="experience-pronunciation" data-daily-reveal hidden>Pronunciación: <strong>'+esc(item.say)+'</strong></p><div class="experience-options">'+options.map(o=>'<button class="experience-option" data-exp-action="daily-answer" data-answer="'+esc(o)+'" data-correct="'+esc(item.es)+'">'+esc(o)+'</button>').join("")+'</div><div class="experience-feedback">'+(completed?"Reto de hoy completado. Mañana tendrás otro.":"Una respuesta correcta completa el reto de hoy. Si fallas, podrás volver a intentarlo.")+'</div></div><div class="experience-grid"><article class="experience-card"><h3>Tu objetivo de hoy</h3><p>Aprende una expresión, úsala en una frase y vuelve a recordarla mañana.</p></article><article class="experience-card"><h3>Una frase con Sofía</h3><p><strong>Moja córka ma na imię Sofía.</strong><br>Mi hija se llama Sofía.<br><small>MÓ-ya TSÓR-ka ma na Í-mye SO-fya</small></p><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="Moja córka ma na imię Sofía" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button></article></div>';
  }
  function renderMatch(){
    const words=[baseWords[0],baseWords[2],baseWords[5],baseWords[12]];
    const translations=[...words].reverse();
    matchState={words,translations,selected:null,matched:[]};
    const art={"ex-czesc":"👋","ex-prosze":"🤲","ex-woda":"💧","ex-corka":"👧"};
    return '<h2>Relaciona imagen y palabra</h2><p>Selecciona una palabra polaca y después la ilustración que corresponde a su significado.</p><div class="experience-grid">'+words.map(w=>'<button class="experience-option" data-exp-action="match-pl" data-id="'+w.id+'">'+esc(w.pl)+'</button>').join("")+translations.map(w=>'<button class="experience-option" data-exp-action="match-es" data-id="'+w.id+'">'+art[w.id]+' <strong>'+esc(w.es)+'</strong></button>').join("")+'</div><div class="experience-feedback" id="match-feedback">0 de 4 parejas</div>';
  }
  function renderBuilder(){
    builderState=[];builderChecked=false;
    const item=builderSentences[builderIndex];
    if(!item)return '<div class="experience-card"><span class="eyebrow">CONSTRUCCIÓN DE FRASES</span><h2>¡Has completado las frases!</h2><p>Has practicado siete estructuras útiles del nivel inicial. Repite la actividad para construirlas con más rapidez.</p><button class="experience-action" data-exp-action="builder-restart">Practicar de nuevo</button></div>';
    const tokens=[...item.tokens].sort(()=>Math.random()-.5);
    return '<h2>Construye la frase</h2><p>Frase '+(builderIndex+1)+' de '+builderSentences.length+'. Ordena las palabras para expresar esta idea:</p><div class="experience-card"><strong>'+esc(item.es)+'</strong><div class="experience-answer-line" id="builder-answer"></div><div class="experience-word-bank">'+tokens.map((t,i)=>'<button class="experience-chip" data-exp-action="builder-token" data-token="'+esc(t)+'" data-token-id="'+i+'">'+esc(t)+'</button>').join("")+'</div><button class="experience-action secondary" data-exp-action="builder-reset">Reiniciar frase</button><button class="experience-action" data-exp-action="builder-check">Comprobar frase</button><div class="experience-feedback" id="builder-feedback">Toca las palabras en el orden correcto.</div></div>';
  }
  function renderQuickTest(){
    const pool=[...baseWords].sort(()=>Math.random()-.5).slice(0,5);
    quickTest={pool,index:0,score:0,answered:false,selected:null};
    return quickTestQuestion();
  }
  function quickTestQuestion(){
    if(!quickTest||quickTest.index>=quickTest.pool.length){
      return '<div class="experience-card"><h2>Mini evaluación terminada</h2><p>Resultado: '+(quickTest?quickTest.score:0)+' de 5.</p><p>Es una práctica orientativa; no sustituye las evaluaciones oficiales del curso.</p><button class="experience-action secondary" data-exp-action="open-test">Repetir evaluación</button></div>';
    }
    const q=quickTest.pool[quickTest.index],index=baseWords.findIndex(w=>w.id===q.id);
    const options=[q.es,baseWords[(index+2)%baseWords.length].es,baseWords[(index+5)%baseWords.length].es].sort(()=>Math.random()-.5);
    return '<div class="experience-card"><span class="eyebrow">PREGUNTA '+(quickTest.index+1)+' DE 5</span><h2>¿Qué significa «'+esc(q.pl)+'»?</h2><div class="experience-options">'+options.map(o=>'<button class="experience-option '+(quickTest.answered&&o===q.es?'is-correct':quickTest.answered&&o===quickTest.selected?'is-wrong':'')+'" data-exp-action="test-answer" data-answer="'+esc(o)+'" data-correct="'+esc(q.es)+'" '+(quickTest.answered?'disabled':'')+'>'+esc(o)+'</button>').join("")+'</div>'+(quickTest.answered?'<div class="experience-feedback '+(quickTest.selected===q.es?'good':'bad')+'">'+(quickTest.selected===q.es?'¡Correcto! ':'La respuesta correcta es '+esc(q.es)+'. ')+'<p>Pronunciación: <strong>'+esc(q.say)+'</strong></p><button class="experience-action" data-exp-action="test-next">Siguiente →</button></div>':'<div class="experience-feedback">Responde para continuar.</div>')+'</div>';
  }
  function renderListening(){
    const day=Math.floor(new Date(today()+"T00:00:00").getTime()/86400000);
    const phrase=phrases[day%phrases.length];
    const choices=[phrase.es,"¿Dónde está la farmacia?","¿Cuánto cuesta el café?"];
    return '<h2>Escucha y comprende</h2><p>Escucha la frase sin verla escrita. Después elige lo que has entendido.</p><div class="experience-card"><p class="experience-muted">Frase de hoy</p><button class="experience-action audio-play-button" data-exp-action="listen-phrase" data-text="'+esc(phrase.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><div class="experience-options">'+choices.map(c=>'<button class="experience-option" data-exp-action="listen-answer" data-answer="'+esc(c)+'" data-correct="'+esc(phrase.es)+'" data-polish="'+esc(phrase.pl)+'" data-pron="'+esc(phrase.say)+'">'+esc(c)+'</button>').join("")+'</div><div class="experience-feedback">La frase y su pronunciación aparecerán después de responder. La voz depende de las voces polacas instaladas en tu dispositivo.</div></div>';
  }
  function renderScenario(){
    const item=scenarios.find(s=>s.id===scenarioId)||scenarios[0];
    return '<h2>Resuelve una situación cotidiana</h2><p>Lee el contexto y elige qué dirías en Polonia. Después podrás escuchar la frase y revisar su pronunciación.</p><div class="experience-scenario"><div class="experience-scenario-icon">'+item.icon+'</div><div><h3>'+esc(item.title)+'</h3><p>'+esc(item.goal)+'</p><p>Elige la frase polaca que utilizarías en esta situación.</p></div></div><div class="experience-options">'+item.options.map((o,i)=>'<button class="experience-option" data-exp-action="scenario-answer" data-index="'+i+'">'+esc(o[0])+'</button>').join("")+'</div><div class="experience-feedback" id="scenario-feedback">Elige la respuesta más adecuada.</div><div class="experience-nav-grid">'+scenarios.map(s=>'<button class="experience-nav-card" data-exp-action="scenario-open" data-id="'+s.id+'"><span>'+s.icon+'</span><span><strong>'+esc(s.title)+'</strong><small>Practicar esta situación</small></span></button>').join("")+'</div>';
  }
  function renderPronunciation(){
    return '<h2>Laboratorio de pronunciación</h2><p>Escucha los sonidos y observa cómo se escriben. La guía en español es aproximada: no sustituye al audio polaco.</p>'+sounds.map(s=>'<div class="experience-sound-row"><div><strong>'+esc(s[0])+' · '+esc(s[1])+'</strong><small>'+esc(s[2])+' · '+esc(s[3])+'<br>'+esc(s[4])+'</small></div><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(s[1])+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button></div>').join("")+'<div class="experience-story"><strong>Escucha las diferencias</strong><p><b>kasa</b> (caja registradora) frente a <b>kasza</b> (cereal); <b>sok</b> (zumo) frente a <b>szok</b> (sorpresa fuerte).</p><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="kasa, kasza, sok, szok" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button></div><div class="experience-story"><strong>Un consejo importante</strong><p>El acento polaco suele recaer en la penúltima sílaba, aunque existen excepciones. Por eso destacamos esa sílaba en MAYÚSCULAS en las guías de pronunciación.</p></div>';
  }
  function renderNotebook(){
    const notes=Array.isArray(read(NOTEBOOK,[]))?read(NOTEBOOK,[]):[];
    return '<h2>Mi cuaderno de polaco</h2><p>Guarda expresiones que quieras recordar. El cuaderno se almacena en este dispositivo y no se envía a ningún servidor.</p><div class="experience-field"><label for="exp-note-pl">Palabra o frase en polaco</label><input id="exp-note-pl" maxlength="100" placeholder="Por ejemplo: Dziękuję"></div><div class="experience-field"><label for="exp-note-es">Significado en español</label><input id="exp-note-es" maxlength="140" placeholder="Gracias"></div><div class="experience-field"><label for="exp-note-say">Pronunciación aproximada (opcional)</label><input id="exp-note-say" maxlength="100" placeholder="dzhyen-KÚ-ye"></div>'+panelButton("Añadir al cuaderno","note-add")+'<div class="experience-list">'+(notes.length?notes.map((n,i)=>'<article class="experience-note"><div><strong>'+esc(n.pl)+'</strong><p>'+esc(n.es)+(n.say?" · "+esc(n.say):"")+'</p></div><div><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(n.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button> <button class="experience-action secondary" data-exp-action="note-delete" data-index="'+i+'" aria-label="Eliminar nota">×</button></div></article>').join(""):'<p class="experience-muted">Todavía no has guardado ninguna expresión.</p>')+'</div>';
  }
  function renderReview(){
    const api=window.CzeAmigoProgress;
    let learned=[];
    if(api&&typeof api.getSnapshot==="function"){try{const snap=api.getSnapshot();learned=Array.isArray(snap.learnedWords)?snap.learnedWords:[];}catch{}}
    const catalog=getCatalog(),personal=learned.map(w=>catalog.find(c=>c.id===w.id)).filter(Boolean);
    const mistakes=Object.entries(state.mistakes||{}).sort((a,b)=>b[1]-a[1]).map(([id])=>catalog.find(w=>w.id===id)).filter(Boolean);
    const queue=[...mistakes,...personal.filter(w=>!mistakes.some(m=>m.id===w.id))].slice(0,5);
    reviewState={queue,index:0,score:0,done:false};
    if(!queue.length)return '<h2>Repaso personalizado</h2><p>Cuando añadas palabras a tu vocabulario, aparecerán aquí para practicar su recuerdo.</p><div class="experience-card"><strong>Empieza por guardar algunas palabras</strong><p>Abre Cursos → Vocabulario y añade expresiones a tu colección. Después podrás repasarlas aquí.</p></div>';
    return reviewQuestion();
  }
  function reviewQuestion(){
    const q=reviewState.queue[reviewState.index];
    if(!q)return reviewFinish();
    const others=getCatalog().filter(w=>w.id!==q.id).slice(0,2).map(w=>w.es);
    const opts=[q.es,...others].sort(()=>Math.random()-.5);
    return '<h2>Repaso inteligente · '+(reviewState.index+1)+' de '+reviewState.queue.length+'</h2><p>Intenta recordar el significado antes de mirar las opciones.</p><div class="experience-card"><h3>'+esc(q.pl)+'</h3><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(q.pl)+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button><div class="experience-options">'+opts.map(o=>'<button class="experience-option" data-exp-action="review-answer" data-answer="'+esc(o)+'" data-correct="'+esc(q.es)+'" data-id="'+esc(q.id)+'">'+esc(o)+'</button>').join("")+'</div><div class="experience-feedback">Las palabras con más errores aparecerán antes en futuros repasos.</div></div>';
  }
  function reviewFinish(){
    reviewState.done=true;
    const api=window.CzeAmigoProgress;
    const id="experience-review-"+today();
    let earned=false;
    if(reviewState.queue.length&&api&&typeof api.completeDailyReview==="function"){
      const result=api.completeDailyReview(id,"Repaso personalizado con Álex",5);
      earned=Boolean(result&&result.awarded);
    }
    return '<div class="experience-card"><h2>Repaso terminado</h2><p>Has recordado '+reviewState.score+' de '+reviewState.queue.length+' palabras.</p><p>'+(earned?"Has conseguido 5 XP por completar este repaso diario.":"La recompensa diaria ya se había obtenido o no se pudo guardar.")+'</p>'+panelButton("Volver a empezar","review-start","secondary")+'</div>';
  }
  const stories=[
    {id:"family",title:"Mała rodzina",label:"En casa",lines:[["To jest moja rodzina.","Esta es mi familia.","to yest MÓ-ya ro-DZÍ-na"],["Moja córka ma na imię Sofía.","Mi hija se llama Sofía.","MÓ-ya TSÓR-ka ma na Í-mye SO-fya"],["Rano jemy śniadanie.","Por la mañana desayunamos.","RÁ-no YÉ-mi shnya-DÁ-nye"],["Potem idziemy na spacer.","Después vamos a dar un paseo.","PÓ-tem i-DZYE-mi na SPÁ-tser"]],question:"¿Cómo se llama la hija?",options:["Sofía","Anna","Marta"],answer:"Sofía",explain:"La frase «Moja córka ma na imię Sofía» dice cómo se llama la hija."},
    {id:"workday",title:"Mój dzień",label:"Un día de trabajo",lines:[["Rano wstaję o szóstej.","Por la mañana me levanto a las seis.","RÁ-no FSTÁ-ye o SHÚS-tey"],["Pracuję na drugiej zmianie.","Trabajo en el segundo turno.","pra-TSÚ-ye na DRÚ-ghey ZMYÁ-nye"],["Po pracy odpoczywam.","Después del trabajo descanso.","po PRÁ-tsi ot-po-chi-VAM"]],question:"¿En qué turno trabaja?",options:["En el primero","En el segundo","Por la noche"],answer:"En el segundo",explain:"«Na drugiej zmianie» significa en el segundo turno."},
    {id:"cityday",title:"Dzień w mieście",label:"Un día en la ciudad",lines:[["Jadę autobusem do centrum.","Voy en autobús al centro.","YÁ-de áu-to-BÚ-sem do TSÉN-trum"],["Kupuję bilet.","Compro un billete.","ku-PÚ-ye BÍ-let"],["Potem idę do kawiarni.","Después voy a una cafetería.","PÓ-tem Í-de do ka-VYÁR-ni"]],question:"¿Cómo va al centro?",options:["En tren","En autobús","Caminando"],answer:"En autobús",explain:"«Jadę autobusem» significa voy en autobús."}
  ];
  function renderStory(){
    const story=stories.find(item=>item.id===storyId)||stories[0];
    return '<h2>Historias breves en polaco</h2><p>Lee, escucha y comprueba qué has entendido. Empieza con textos sencillos y reconoce las expresiones dentro de una situación.</p><div class="experience-nav-grid">'+stories.map(item=>'<button class="experience-nav-card" data-exp-action="story-open" data-id="'+item.id+'"><span>📖</span><span><strong>'+esc(item.title)+'</strong><small>'+esc(item.label)+'</small></span></button>').join("")+'</div><div class="experience-story"><span class="eyebrow">LECTURA A1</span><h3>'+esc(story.title)+'</h3>'+story.lines.map(line=>'<p><strong>'+esc(line[0])+'</strong><br>'+esc(line[1])+'<br><small>'+esc(line[2])+'</small><br><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(line[0])+'" aria-label="Escuchar en polaco" title="Reproducir audio en polaco">▶</button></p>').join("")+'</div><div class="experience-card"><h3>Comprueba lo que has entendido</h3><p>'+esc(story.question)+'</p><div class="experience-options">'+story.options.map(option=>'<button class="experience-option" data-exp-action="story-answer" data-answer="'+esc(option)+'" data-correct="'+esc(story.answer)+'">'+esc(option)+'</button>').join("")+'</div><div class="experience-feedback">'+esc(story.explain)+'</div></div>';
  }
  function renderProgress(){
    const api=window.CzeAmigoProgress;let snap={xp:0,learnedWords:[],completedLessons:[],activeDays:[],completedMissions:[]};
    if(api&&typeof api.getSnapshot==="function"){try{snap=api.getSnapshot()||snap;}catch{}}
    const recent=(state.sessions||[]).filter(s=>s.date>=new Date(Date.now()-6*86400000).toLocaleDateString("en-CA")&&typeof s.correct==="boolean");
    const accuracy=state.answers?Math.round(state.correct/state.answers*100):0;
    const mistakes=Object.values(state.mistakes||{}).reduce((a,b)=>a+Number(b||0),0);
    const unitsA0=window.CzeAmigoA0?.getProgressSnapshot?.();
    const unitsA1=window.CzeAmigoA1?.getProgressSnapshot?.();
    return '<h2>Tu progreso real</h2><p>Estas cifras reúnen tu progreso académico y la práctica realizada en este módulo.</p><div class="experience-metrics"><div class="experience-metric"><strong>'+Number(snap.xp||0)+'</strong><span>XP acumulados</span></div><div class="experience-metric"><strong>'+((snap.learnedWords||[]).length)+'</strong><span>Palabras en tu colección</span></div><div class="experience-metric"><strong>'+((snap.completedLessons||[]).length)+'</strong><span>Lecciones completadas</span></div><div class="experience-metric"><strong>'+accuracy+'%</strong><span>Acierto en esta sección</span></div><div class="experience-metric"><strong>'+recent.length+'</strong><span>Respuestas esta semana</span></div><div class="experience-metric"><strong>'+mistakes+'</strong><span>Errores registrados para repasar</span></div></div><h3>Progreso académico</h3>'+[['A0',unitsA0],['A1',unitsA1]].map(([level,p])=>'<div class="experience-card"><strong>'+level+'</strong><p>'+(p?(p.completedUnits||0)+' de '+(p.totalUnits||6)+' unidades completadas':"Aún no hay datos disponibles")+'</p><div class="experience-progress"><span style="width:'+(p?Math.round((p.completedUnits||0)/(p.totalUnits||6)*100):0)+'%"></span></div></div>').join("")+'<p class="experience-muted">Los errores se usan para orientar el repaso, no reducen XP. Las estadísticas reflejan los ejercicios realizados en este dispositivo; los errores sirven para orientar el repaso y no reducen XP.</p>';
  }
  function renderTabs(){
    const tabs=[["daily","Álex · Reto"],["train","🧩 Entrenar"],["speak","💬 Situaciones"],["sounds","🔊 Pronunciar"],["review","🧠 Repasar"],["notebook","📓 Cuaderno"],["story","📖 Historias"],["progress","📊 Progreso"]];
    return '<div class="experience-tabs" role="tablist" aria-label="Herramientas de aprendizaje">'+tabs.map(([id,label])=>'<button class="experience-tab" type="button" role="tab" data-exp-tab="'+id+'" aria-selected="'+(activeTab===id)+'">'+label+'</button>').join("")+'</div>';
  }
  function render(){
    root.innerHTML='<section class="experience-hero"><div><span class="eyebrow">TU ENTRENAMIENTO PERSONAL</span><h1>Aprende haciendo</h1><p>Escucha, elige, construye frases y practica situaciones que puedes vivir en Polonia.</p><div class="experience-offline" id="exp-network-status">Comprobando conexión…</div></div><div>'+mascot("idle","¡Soy tu compañero de viaje! Vamos a hablar polaco juntos.")+'</div></section>'+renderTabs()+
      '<section class="experience-panel '+(activeTab==="daily"?"is-active":"")+'" data-exp-panel="daily">'+renderDaily()+'</section>'+
      '<section class="experience-panel '+(activeTab==="train"?"is-active":"")+'" data-exp-panel="train"><h2>Entrena de distintas maneras</h2><p>Alterna ejercicios de asociación, construcción de frases y comprensión oral.</p><div class="experience-nav-grid"><button class="experience-nav-card" data-exp-action="open-match"><span>🧩</span><span><strong>Une palabra e imagen mental</strong><small>Relaciona expresiones y significados.</small></span></button><button class="experience-nav-card" data-exp-action="open-builder"><span>🧱</span><span><strong>Construye frases</strong><small>Ordena palabras y entiende la estructura.</small></span></button><button class="experience-nav-card" data-exp-action="open-listening"><span>🎧</span><span><strong>Escucha y comprende</strong><small>Identifica el sentido de una frase oral.</small></span></button><button class="experience-nav-card" data-exp-action="open-test"><span>📝</span><span><strong>Mini evaluación</strong><small>Comprueba cinco preguntas variadas.</small></span></button></div><div id="exp-training-task"></div></section>'+
      '<section class="experience-panel '+(activeTab==="speak"?"is-active":"")+'" data-exp-panel="speak">'+renderScenario()+'</section>'+
      '<section class="experience-panel '+(activeTab==="sounds"?"is-active":"")+'" data-exp-panel="sounds">'+renderPronunciation()+'</section>'+
      '<section class="experience-panel '+(activeTab==="review"?"is-active":"")+'" data-exp-panel="review">'+renderReview()+'</section>'+
      '<section class="experience-panel '+(activeTab==="notebook"?"is-active":"")+'" data-exp-panel="notebook">'+renderNotebook()+'</section>'+
      '<section class="experience-panel '+(activeTab==="story"?"is-active":"")+'" data-exp-panel="story">'+renderStory()+'</section>'+
      '<section class="experience-panel '+(activeTab==="progress"?"is-active":"")+'" data-exp-panel="progress">'+renderProgress()+'</section>';
    updateNetwork();
  }
  function updateNetwork(){
    const node=$("#exp-network-status",root);if(!node)return;
    const online=navigator.onLine;
    node.textContent=online?"Con conexión · El contenido de práctica está disponible.":"Sin conexión · Puedes usar las actividades integradas y tus notas guardadas.";
    node.classList.toggle("is-offline",!online);
  }
  function setTab(tab){
    activeTab=tab;render();
    const target=$('[data-exp-panel="'+tab+'"]',root);if(target)target.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }
  function setTask(html){const target=$("#exp-training-task",root);if(target)target.innerHTML=html;}
  root.addEventListener("click",event=>{
    const tab=event.target.closest("[data-exp-tab]");
    if(tab){setTab(tab.dataset.expTab);return;}
    const button=event.target.closest("[data-exp-action]");
    if(!button)return;
    const action=button.dataset.expAction;
    if(action==="speak"||action==="listen-phrase"){speak(button.dataset.text);return;}
    if(action==="daily-answer"){
      if(state.daily[today()]){announce("El reto diario ya está completado. ¡Vuelve mañana!");return;}
      const correct=button.dataset.answer===button.dataset.correct;
      const pronunciation=root.querySelector("[data-daily-reveal]");if(pronunciation)pronunciation.hidden=false;
      if(correct){const earned=awardDaily();saveSession(true);announce(earned?"¡Correcto! Álex celebra contigo. Has ganado 10 XP.":"¡Correcto! El reto se ha resuelto; la recompensa diaria ya estaba registrada o no se pudo guardar.","good");button.classList.add("is-correct");$(".eagle-speech",root).textContent="¡Eso es! ¡Buen trabajo!";$(".eagle-mascot",root).classList.add("is-proud");}
      else{addMistake("daily-"+today());saveSession(false);announce("Casi. Vuelve a intentarlo; equivocarse también forma parte del aprendizaje.","bad");button.classList.add("is-wrong");}
      return;
    }
    if(action==="open-match"){setTask(renderMatch());return;}
    if(action==="open-builder"){builderIndex=0;setTask(renderBuilder());return;}
    if(action==="open-listening"){setTask(renderListening());return;}
    if(action==="open-test"){setTask(renderQuickTest());return;}
    if(action==="test-answer"){if(quickTest.answered)return;const correct=button.dataset.answer===button.dataset.correct;quickTest.answered=true;quickTest.selected=button.dataset.answer;if(correct)quickTest.score++;saveSession(correct);setTask(quickTestQuestion());return;}
    if(action==="test-next"){quickTest.index++;quickTest.answered=false;quickTest.selected=null;setTask(quickTestQuestion());return;}
    if(action==="match-pl"){
      if(!matchState)return;matchState.selected=button.dataset.id;root.querySelectorAll('[data-exp-action="match-pl"]').forEach(b=>b.classList.toggle("is-selected",b.dataset.id===matchState.selected));return;
    }
    if(action==="match-es"){
      if(!matchState||!matchState.selected)return;
      const id=button.dataset.id,correct=id===matchState.selected;
      if(correct&&!matchState.matched.includes(id)){matchState.matched.push(id);button.disabled=true;button.classList.add("is-correct");const matchedWord=root.querySelector('[data-exp-action="match-pl"][data-id="'+CSS.escape(id)+'"]');if(matchedWord){matchedWord.disabled=true;matchedWord.classList.remove("is-selected");matchedWord.classList.add("is-correct");const word=matchState.words.find(item=>item.id===id);if(word)matchedWord.innerHTML=esc(word.pl)+' <small>· '+esc(word.say)+'</small>';}}
      else if(!correct){button.classList.add("is-wrong");addMistake(matchState.selected);saveSession(false);}
      const fb=$("#match-feedback",root);if(fb)fb.textContent=correct?matchState.matched.length+" de 4 parejas":"No coincide. Prueba con otra ilustración.";
      if(matchState.matched.length===4){if(fb)fb.textContent="¡Todas las parejas correctas!";saveSession(true);}
      matchState.selected=null;return;
    }
    if(action==="builder-token"){
      if(builderChecked)return;
      builderState.push({token:button.dataset.token,id:button.dataset.tokenId});button.disabled=true;
      const line=$("#builder-answer",root);if(line)line.innerHTML=builderState.map(x=>'<button class="experience-chip" data-exp-action="builder-remove" data-token-id="'+x.id+'">'+esc(x.token)+' ×</button>').join("");return;
    }
    if(action==="builder-remove"){
      if(builderChecked)return;
      builderState=builderState.filter(x=>x.id!==button.dataset.tokenId);
      const token=root.querySelector('[data-exp-action="builder-token"][data-token-id="'+CSS.escape(button.dataset.tokenId)+'"]');if(token)token.disabled=false;
      const line=$("#builder-answer",root);if(line)line.innerHTML=builderState.map(x=>'<button class="experience-chip" data-exp-action="builder-remove" data-token-id="'+x.id+'">'+esc(x.token)+' ×</button>').join("");return;
    }
    if(action==="builder-reset"){builderState=[];builderChecked=false;setTask(renderBuilder());return;}
    if(action==="builder-check"){
      if(builderChecked)return;
      const item=builderSentences[builderIndex];if(!item)return;
      builderChecked=true;
      const answer=builderState.map(x=>x.token).join(" ");
      const correct=answer===item.tokens.join(" ");
      const fb=$("#builder-feedback",root);if(fb){fb.className="experience-feedback "+(correct?"good":"bad");fb.innerHTML=(correct?"¡Muy bien! Has construido una frase correcta.":"El orden todavía no es correcto. Esta es la construcción correcta:")+'<p lang="pl"><strong>'+esc(item.pl)+'</strong></p><p>Pronunciación: '+esc(item.say)+'</p><button type="button" class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(item.pl)+'" aria-label="Escuchar frase en polaco">▶ Escuchar</button><button type="button" class="experience-action" data-exp-action="builder-next">Siguiente frase →</button>';}
      root.querySelectorAll('[data-exp-action="builder-token"],[data-exp-action="builder-check"]').forEach(control=>control.disabled=true);
      saveSession(correct);if(!correct)addMistake("sentence-"+builderIndex);return;
    }
    if(action==="builder-next"){builderIndex++;setTask(renderBuilder());return;}
    if(action==="builder-restart"){builderIndex=0;setTask(renderBuilder());return;}
    if(action==="listen-answer"||action==="scenario-answer"||action==="story-answer"){
      let correct=false,feedback="";
      if(action==="scenario-answer"){
        const item=scenarios.find(s=>s.id===scenarioId)||scenarios[0],choice=item.options[Number(button.dataset.index)];
        correct=Boolean(choice&&choice[2]);feedback=correct?"¡Buena respuesta! "+item.explain:"Vamos a corregirlo. "+item.explain;
        const panel=button.closest(".experience-panel");
        if(panel){
          panel.querySelectorAll('[data-exp-action="scenario-answer"]').forEach(option=>{option.disabled=true;if(Number(option.dataset.index)===item.options.findIndex(o=>o[2]))option.classList.add("is-correct");else if(option===button)option.classList.add("is-wrong");});
          const detail=panel.querySelector(".experience-feedback");
          if(detail){detail.className="experience-feedback "+(correct?"good":"bad");detail.innerHTML='<strong>'+(correct?"¡Correcto!":"Respuesta correcta:")+'</strong><p lang="pl"><b>'+esc(item.line)+'</b></p><p>'+esc(item.translation)+'</p><p>Pronunciación: '+esc(item.say)+'</p><p>'+esc(item.explain)+'</p><button type="button" class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(item.line)+'" aria-label="Escuchar en polaco">▶ Escuchar</button>';}
        }
      }else{correct=button.dataset.answer===button.dataset.correct;feedback=correct?"¡Exactamente! Has comprendido la frase.":"No es esa. Vuelve a escuchar y compara el significado.";if(action==="listen-answer")feedback+=" Frase: "+button.dataset.polish+" · "+button.dataset.pron+" · "+button.dataset.correct;}
      const fb=button.closest(".experience-panel")?.querySelector(".experience-feedback");if(fb&&action!=="scenario-answer"){fb.textContent=feedback;fb.className="experience-feedback "+(correct?"good":"bad");}
      saveSession(correct);if(!correct)addMistake(action+"-"+(scenarioId||"item"));button.classList.add(correct?"is-correct":"is-wrong");return;
    }
    if(action==="scenario-open"){scenarioId=button.dataset.id;setTab("speak");return;}
    if(action==="story-open"){storyId=button.dataset.id;setTab("story");return;}
    if(action==="review-start"){setTab("review");return;}
    if(action==="review-answer"){
      const q=reviewState.queue[reviewState.index],correct=button.dataset.answer===button.dataset.correct;
      if(correct){reviewState.score++;delete state.mistakes[button.dataset.id];}
      else addMistake(button.dataset.id);
      saveSession(correct);
      const panel=$('[data-exp-panel="review"]',root);
      if(panel)panel.innerHTML='<div class="experience-card"><span class="eyebrow">'+(correct?"RESPUESTA CORRECTA":"REPASEMOS")+'</span><h3>'+esc(q.pl)+'</h3><p><strong>'+esc(q.es)+'</strong></p><p>Pronunciación: '+esc(q.say)+'</p><button class="experience-action secondary audio-play-button" data-exp-action="speak" data-text="'+esc(q.pl)+'" aria-label="Escuchar en polaco">▶</button><div class="experience-feedback">'+(correct?"¡Bien recordado!":"Esta es la respuesta correcta. Vuelve a intentarlo en el próximo repaso.")+'</div><button class="experience-action" data-exp-action="review-next">Siguiente →</button></div>';
      return;
    }
    if(action==="review-next"){
      reviewState.index++;const panel=$('[data-exp-panel="review"]',root);if(panel)panel.innerHTML=reviewState.index>=reviewState.queue.length?reviewFinish():reviewQuestion();return;
    }
    if(action==="note-add"){
      const pl=$("#exp-note-pl",root)?.value.trim(),es=$("#exp-note-es",root)?.value.trim(),say=$("#exp-note-say",root)?.value.trim();
      if(!pl||!es){announce("Escribe la expresión en polaco y su significado en español.","bad");return;}
      const notes=read(NOTEBOOK,[]);notes.unshift({pl,es,say,created:Date.now()});if(write(NOTEBOOK,notes.slice(0,100))){setTab("notebook");}else announce("No se pudo guardar. Comprueba el espacio disponible del dispositivo.","bad");return;
    }
    if(action==="note-delete"){
      const notes=read(NOTEBOOK,[]);notes.splice(Number(button.dataset.index),1);write(NOTEBOOK,notes);setTab("notebook");return;
    }
  });
  document.addEventListener("click",event=>{
    const nav=event.target.closest('[data-view="laboratorio"]');
    if(nav){activeTab="daily";setTimeout(render,0);}
  });
  window.addEventListener("online",updateNetwork);window.addEventListener("offline",updateNetwork);
  document.addEventListener("visibilitychange",()=>{
    if(document.visibilityState==="hidden"&&!sessionRecorded){
      const seconds=Math.round((Date.now()-sessionStarted)/1000);
      if(seconds>=30){state.sessions=Array.isArray(state.sessions)?state.sessions:[];state.sessions.push({date:today(),correct:null,seconds});state.sessions=state.sessions.slice(-250);write(STORE,state);sessionRecorded=true;}
    }
  });
  window.CzeAmigoExperience={refresh:render,open(tab="daily"){activeTab=tab;location.hash="#laboratorio";render();},getStats(){return{answers:state.answers||0,correct:state.correct||0,mistakes:{...state.mistakes},dailyCompleted:Boolean(state.daily[today()])};}};
  render();
  const companion=document.createElement("aside");
  companion.className="eagle-companion";
  companion.innerHTML='<button type="button" class="eagle-companion-toggle" aria-label="Abrir el asistente Álex" aria-expanded="false"><img src="assets/alex-full-body.webp?v=20261218-09" alt="Álex, mascota de Cześć Amigo"><span class="alex-companion-dot" aria-hidden="true"></span></button><section class="eagle-companion-bubble" aria-label="Asistente Álex" hidden><div class="alex-bubble-heading"><strong>¡Cześć! Soy Álex</strong><button type="button" data-alex-action="close" aria-label="Cerrar">×</button></div><p class="alex-message" aria-live="polite">Estoy contigo en toda tu aventura. ¿Qué hacemos?</p><div class="alex-actions"><button type="button" data-alex-action="hint">💡 Pista</button><button type="button" data-alex-action="cheer">⭐ Ánimo</button><button type="button" data-alex-action="phrase">🔊 Frase polaca</button><button type="button" data-alex-action="quiz">🎯 Mini reto</button></div><div class="alex-quiz" hidden><strong>¿Qué significa esta expresión?</strong><p class="alex-quiz-word"></p><div class="alex-quiz-options"></div><small class="alex-quiz-feedback" aria-live="polite"></small></div><a class="alex-practice-link" href="#laboratorio">Practicar con Álex →</a></section>';
  document.body.appendChild(companion);
  const companionToggle=$(".eagle-companion-toggle",companion),companionBubble=$(".eagle-companion-bubble",companion);
  const alexMessage=$(".alex-message",companion),alexQuiz=$(".alex-quiz",companion);
  const alexQuizData=[
    {pl:"Cześć!",es:"¡Hola!",options:["¡Hola!","Gracias","Hasta mañana"]},
    {pl:"Dziękuję.",es:"Gracias.",options:["Por favor","Gracias","Perdón"]},
    {pl:"Nie rozumiem.",es:"No entiendo.",options:["Estoy cansado","No entiendo","¿Cuánto cuesta?"]},
    {pl:"Poproszę wodę.",es:"Quisiera agua, por favor.",options:["Quisiera agua, por favor","¿Dónde está el baño?","Tengo hambre"]}
  ];
  let alexQuizIndex=0;
  const alexSay=(message)=>{if(alexMessage)alexMessage.textContent=message;};
  const alexReact=(mood="excited")=>{companionToggle.classList.remove("is-excited","is-thinking","is-proud");companionToggle.classList.add("is-"+mood);};
  const alexCurrentScreen=()=>{const visible=[...document.querySelectorAll("[data-screen]")].find(node=>!node.hidden&&getComputedStyle(node).display!=="none");return visible?.getAttribute("data-screen")||"inicio";};
  const alexHint=()=>{const screen=alexCurrentScreen();const hints={inicio:"¡Buen comienzo! Elige una unidad corta y practica un poco cada día. La constancia vale más que correr.",cursos:"Consejo: escucha primero la frase, repítela en voz alta y después intenta recordarla sin mirar la traducción.",misiones:"En las misiones, piensa qué dirías en una situación real. No pasa nada si te equivocas: puedes volver a intentarlo.",pasaporte:"Tu pasaporte recoge lo que vas descubriendo. Cada lugar nuevo es una oportunidad para aprender palabras y cultura.",perfil:"Mira tu progreso con calma. Los errores también forman parte del aprendizaje.",laboratorio:"Escucha la frase completa, fíjate en el acento y repítela intentando mantener el ritmo del polaco."};return hints[screen]||"Divide la actividad en pasos pequeños: comprende, escucha, repite y luego responde."};
  const renderAlexQuiz=()=>{const item=alexQuizData[alexQuizIndex%alexQuizData.length];$(".alex-quiz-word",companion).textContent="«"+item.pl+"»";$(".alex-quiz-options",companion).innerHTML=item.options.map(option=>'<button type="button" data-alex-choice="'+esc(option)+'">'+esc(option)+'</button>').join("");$(".alex-quiz-feedback",companion).textContent="";};
  companionToggle.addEventListener("click",()=>{
    const open=companionBubble.hidden;
    companionBubble.hidden=!open;
    companionToggle.setAttribute("aria-expanded",String(open));
    alexReact(open?"excited":"idle");
    if(open){alexSay("¡Hola! Soy Álex. Puedo darte pistas, animarte y practicar expresiones contigo.");speak("Cześć! Czy rozumiesz zadanie?");}
  });
  companion.addEventListener("click",event=>{
    const action=event.target.closest("[data-alex-action]")?.dataset.alexAction;
    if(action==="close"){companionBubble.hidden=true;companionToggle.setAttribute("aria-expanded","false");return;}
    if(action==="hint"){alexQuiz.hidden=true;alexSay(alexHint());alexReact("thinking");return;}
    if(action==="cheer"){alexQuiz.hidden=true;alexSay("¡Tú puedes! No necesitas hablar perfecto hoy. Una frase nueva cada día ya es un avance.");alexReact("proud");return;}
    if(action==="phrase"){alexQuiz.hidden=true;alexSay("«Dobrze, dziękuję» significa «Bien, gracias». ¡Una expresión útil para cada día!");speak("Dobrze, dziękuję.");alexReact("excited");return;}
    if(action==="quiz"){alexQuiz.hidden=false;alexSay("¡Vamos con un mini reto! Elige el significado correcto.");renderAlexQuiz();return;}
    const choice=event.target.closest("[data-alex-choice]");
    if(choice){const item=alexQuizData[alexQuizIndex%alexQuizData.length];const good=choice.dataset.alexChoice===item.es;$(".alex-quiz-feedback",companion).textContent=good?"¡Muy bien! «"+item.pl+"» significa «"+item.es+"».":"Casi. La respuesta correcta es «"+item.es+"». ¡Inténtalo otra vez!";alexSay(good?"¡Eso es! ¡Estoy orgulloso de ti!":"No pasa nada, aprender es practicar. ¡Vamos otra vez!");alexReact(good?"proud":"thinking");if(good){speak(item.pl);alexQuizIndex++;setTimeout(()=>{if(!alexQuiz.hidden)renderAlexQuiz();},1100);}return;}
  });
  if("serviceWorker" in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("./service-worker.js").catch(error=>console.info("La caché sin conexión no se pudo activar:",error));}
})();