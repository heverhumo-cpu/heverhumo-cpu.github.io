(()=>{"use strict";
const numberAliases={"0":"zero","1":"jeden","2":"dwa","3":"trzy","4":"cztery","5":"pięć","6":"sześć","7":"siedem","8":"osiem","9":"dziewięć","10":"dziesięć"};
const normalize=s=>String(s??"").toLocaleLowerCase("pl-PL").normalize("NFC").replace(/[.,!?;:„”'"()]/g," ").replace(/\s+/g," ").trim();
const canonical=s=>{const value=normalize(s);return numberAliases[value]||value;};
function phoneticNormalize(value){
 return canonical(value)
  .replace(/rz/g,"ż")
  .replace(/ch/g,"h")
  .replace(/ó/g,"u"); // ł y w son sonidos distintos en polaco.
}
function distance(a,b){
 const left=Array.from(a),right=Array.from(b);
 const row=Array.from({length:right.length+1},(_,i)=>i);
 for(let i=1;i<=left.length;i++){
  let previous=row[0];row[0]=i;
  for(let j=1;j<=right.length;j++){
   const old=row[j];
   row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(left[i-1]===right[j-1]?0:1));
   previous=old;
  }
 }
 return row[right.length];
}
function compare(target,heard){
 const a=phoneticNormalize(target),b=phoneticNormalize(heard);
 if(!a||!b)return{correct:false,similarity:0};
 if(a===b)return{correct:true,similarity:1};
 const longest=Math.max(Array.from(a).length,Array.from(b).length);
 const edits=distance(a,b),similarity=Math.max(0,1-edits/Math.max(1,longest));
 // Las palabras cortas requieren coincidencia exacta: una sola letra puede
 // cambiar por completo su significado. En palabras largas se tolera un error
 // aislado, sin confundir ł (/w/) con w (/v/).
 const maxEdits = longest <= 7 ? 0 : longest <= 11 ? 1 : Math.min(2, Math.floor(longest * 0.1));
 const correct = edits <= maxEdits;
 return{correct,similarity,edits};
}
const closeEnough=(target,heard)=>compare(target,heard).correct;
let active=null;
function setFeedback(element,message,correct=null){
 if(!element)return;
 element.textContent=message;
 element.classList.toggle("is-correct",correct===true);
 element.classList.toggle("is-incorrect",correct===false);
}
function restoreButton(button,word){
 if(!button)return;
 button.disabled=false;
 button.classList.remove("is-listening");
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"></path></svg>';
 button.setAttribute("aria-label","Practicar pronunciación de "+word);
 button.title="Practicar pronunciación: comprobación aproximada mediante reconocimiento de voz.";
}
function stopActive(){
 if(!active)return;
 const previous=active;
 active=null;
 try{previous.recognition.abort();}catch{}
 restoreButton(previous.button,previous.word);
}
function practice(button){
 const word=button.dataset.practicePronunciation||"";
 const card=button.closest("article")||button.parentElement;
 let feedback=card?.querySelector(".pronunciation-feedback");
 if(!feedback&&card){
  feedback=document.createElement("p");
  feedback.className="pronunciation-feedback";
  feedback.setAttribute("aria-live","polite");
  feedback.setAttribute("role","status");
  const controls=button.parentElement;
  if(controls&&controls!==card)controls.insertAdjacentElement("afterend",feedback);
  else button.insertAdjacentElement("afterend",feedback);
 }
 if(!word){setFeedback(feedback,"No se pudo identificar la palabra que debes practicar.");return;}
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){
  setFeedback(feedback,"Este navegador no admite reconocimiento de voz. Puedes escuchar y repetir la palabra.");
  return;
 }
 stopActive();
 const recognition=new Recognition();
 const session={recognition,button,word,feedback};
 active=session;
 recognition.lang="pl-PL";
 recognition.interimResults=false;
 recognition.maxAlternatives=5;
 recognition.continuous=false;
 button.disabled=true;
 button.classList.add("is-listening");
 button.innerHTML='<span class="mic-listening-dot" aria-hidden="true">●</span>';
 button.setAttribute("aria-label","Escuchando tu pronunciación");
 button.title="Escuchando en polaco";
 setFeedback(feedback,"Escuchando… Pronuncia la palabra.");
 recognition.onresult=event=>{
  if(active!==session)return;
  const alternatives=Array.from(event.results?.[0]||[]).map(item=>({transcript:String(item?.transcript||"").trim(),confidence:Number(item?.confidence)||0})).filter(item=>item.transcript);
  const transcript=alternatives[0]?.transcript||"";
  if(!transcript){
   setFeedback(feedback,"No he podido entender la respuesta. Inténtalo otra vez.",false);
   return;
  }
  const evaluated=alternatives.map(item=>({...item,comparison:compare(word,item.transcript)}));
   const best=evaluated.find(item=>item.comparison.correct)||evaluated.sort((a,b)=>b.comparison.similarity-a.comparison.similarity)[0]||{transcript,comparison:compare(word,transcript)};
  const wordId=button.dataset.wordId||"";
  const growth=window.CzeAmigoGrowth;
  let savedForReview=false;
  if(best.comparison.correct){
   if(wordId)growth?.recordCorrect?.(wordId);
  }else if(wordId){
   savedForReview=Boolean(growth?.recordMistake?.(wordId,word,"pronunciation"));
  }
  setFeedback(feedback,best.comparison.correct
   ?"¡Muy bien! ✓"
   :"El navegador entendió «"+transcript+"»"+(best.transcript!==transcript?" y también probó «"+best.transcript+"»":"")+". No pude confirmar la palabra. Inténtalo otra vez, un poco más despacio."+(savedForReview?" La guardaré para repasar.":""),best.comparison.correct);
 };
 recognition.onnomatch=()=>{
  if(active===session)setFeedback(feedback,"No he reconocido la palabra. Inténtalo otra vez.",false);
 };
 recognition.onerror=event=>{
  if(active!==session)return;
  const messages={
   "not-allowed":"Permite el acceso al micrófono en tu navegador.",
   "service-not-allowed":"El reconocimiento de voz no está disponible.",
   "no-speech":"No he detectado voz. Inténtalo otra vez.",
   "audio-capture":"No encuentro un micrófono disponible.",
   "network":"Falló el reconocimiento. Comprueba tu conexión.",
   "language-not-supported":"Este navegador no dispone de reconocimiento para polaco (pl-PL).",
   "aborted":"La escucha se ha detenido."
  };
  setFeedback(feedback,messages[event.error]||"No se pudo reconocer la pronunciación. Puedes volver a intentarlo.",false);
 };
 recognition.onend=()=>{
  if(active===session)active=null;
  restoreButton(button,word);
 };
 try{recognition.start();}
 catch(error){
  if(active===session)active=null;
  restoreButton(button,word);
  setFeedback(feedback,"No se pudo iniciar el micrófono. Comprueba los permisos y vuelve a intentarlo.",false);
 }
}
document.addEventListener("click",event=>{
 const target=event.target;
 const button=target instanceof Element?target.closest("[data-practice-pronunciation]"):null;
 if(!button)return;
 event.preventDefault();
 practice(button);
});
window.CzeAmigoPronunciation={practice,stop(){stopActive();},compare:closeEnough,evaluate:compare,phoneticNormalize};
})();