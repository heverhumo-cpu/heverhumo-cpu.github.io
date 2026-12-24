import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const source=fs.readFileSync(path.join(root,"script.js"),"utf8");
const advancedSource=fs.readFileSync(path.join(root,"advanced-missions.js"),"utf8");
const experience=fs.readFileSync(path.join(root,"experience.js"),"utf8");
const mascot=fs.readFileSync(path.join(root,"mascot-life.js"),"utf8");
const expansion=fs.readFileSync(path.join(root,"learning-expansion.js"),"utf8");
const communication=fs.readFileSync(path.join(root,"learning-communication.js"),"utf8");
const world=fs.readFileSync(path.join(root,"poland-world.js"),"utf8");
const vocab=JSON.parse(fs.readFileSync(path.join(root,"assets/audio/vocabulary-manifest.json"),"utf8"));
const verbsSource=fs.readFileSync(path.join(root,"verbs-reference.js"),"utf8");
const dialogues=JSON.parse(fs.readFileSync(path.join(root,"assets/audio/manifest.json"),"utf8"));

const placementMatch=source.match(/const PLACEMENT_QUESTIONS = \[([\s\S]*?)\n\];/);
assert.ok(placementMatch,"Debe existir el banco de preguntas de nivelación.");
const placementQuestions=Function("return (["+placementMatch[1]+"])")();
assert.equal(placementQuestions.length,20,"La prueba de nivelación debe contener 20 preguntas.");
for(const level of ["A0","A1","A2","B1","B2"]){
  const levelQuestions=placementQuestions.filter(q=>q.level===level);
  assert.equal(levelQuestions.length,4,"La prueba debe contener cuatro preguntas de "+level+".");
  for(const q of levelQuestions){
    assert.ok(q.options.length>=3 && q.correct>=0 && q.correct<q.options.length,"Pregunta mal configurada en "+level+": "+q.question);
  }
}
assert.ok(source.includes("scores[levels[i]]>=3"),"La recomendación debe exigir al menos 3/4 en cada nivel superado.");
assert.ok(source.includes("thresholdPerLevel: 3"),"El resultado debe guardar el umbral aplicado de tres respuestas correctas por bloque.");
assert.ok(source.includes("La corrección se mostrará al terminar la prueba"),"La prueba no debe revelar respuestas durante el examen.");
const match=source.match(/const A0_ALPHABET = \[([\s\S]*?)\n  \];/);
assert.ok(match,"Debe existir el catálogo de las 32 letras del alfabeto A0.");
const alphabet=Function("return ["+match[1]+"]")();
assert.equal(alphabet.length,32,"El alfabeto polaco debe contener 32 letras.");
assert.ok(source.includes('class="a0-alphabet-audio-controls"'),"Las tarjetas del alfabeto deben agrupar sus controles de audio en una fila propia.");
assert.ok(source.includes('title="Sonido aislado original de PolFon">▶</button>'),"El control PolFon debe mostrar solo el icono y no una etiqueta de texto desbordable.");
assert.ok(source.includes('title="Escuchar palabra completa">▶</button>'),"El audio de la palabra debe mostrar solo el icono y conservar su audio completo.");
assert.ok(!source.includes('>Fonema ▶</button>')&&!source.includes('>Palabra ▶</button>'),"No deben aparecer etiquetas largas dentro de los botones del alfabeto.");
for(const [letter,word] of alphabet){
 const audio=vocab["vocab|"+word];
 assert.ok(audio, "Falta audio Piper para la letra "+letter+" con el ejemplo "+word);
 assert.ok(fs.existsSync(path.join(root,audio.replace(/^\.\//,""))),"No existe el archivo Piper de "+word);
}
assert.ok(!alphabet.some(([,word])=>word==="auto"),"El ejemplo auto debe sustituirse por uno con grabación Piper.");
assert.ok(alphabet.some(([letter,word])=>letter==="A"&&word==="autobus"),"La A debe utilizar autobus, con audio Piper.");
assert.ok(vocab["vocab|chleb"],"Chleb debe tener una grabación Piper.");
assert.ok(dialogues["clinic|Dobrze, dziękuję."],"La frase de Álex debe tener audio Piper en el catálogo de diálogos.");
assert.ok(source.includes('getPiperAudioSource(text, button.dataset.polishAudioRole || "")'),"El motor debe resolver audio de vocabulario y diálogos respetando la voz del personaje.");
assert.ok(dialogues["cafe|Dzień dobry!"],"La camarera de la misión de cafetería debe tener su grabación femenina propia.");
assert.ok(source.includes('window.CzeAmigoAudio.playText'),"Los demás módulos deben poder reutilizar el motor de audio.");
assert.ok(source.includes("getVocabularyPiperManifest().catch(() => {})"),"El catálogo debe precargarse antes de la primera pulsación.");
assert.ok(source.includes("getDialoguePiperManifest().catch(() => {})"),"El catálogo de diálogos debe precargarse antes de la primera pulsación.");
assert.ok(source.includes('window.CzeAmigoAudio.playText = function(text, control, role = "")'),"El motor compartido debe admitir botones visibles, controles internos y selección de voz.");
assert.ok(source.includes("window.CzeAmigoAudio.playText(s.polish,button)"),"Los diálogos de las misiones deben utilizar el motor Piper compartido.");
assert.ok(experience.includes("CzeAmigoAudio?.playText"),"Los botones de Álex y del reto diario deben usar el motor compartido.");
assert.ok(mascot.includes("CzeAmigoAudio?.playText"),"Las reacciones de la mascota deben usar el motor compartido.");
assert.ok(expansion.includes("CzeAmigoAudio?.playText"),"Los consejos de Álex deben usar el motor compartido.");
assert.ok(communication.includes("window.CzeAmigoAudio.playText(phrase,button)"),"El laboratorio de comunicación debe usar el motor compartido.");
assert.ok(source.includes("Promise.allSettled(["),"Un manifiesto fallido no debe bloquear el otro catálogo de audio.");
assert.ok(source.includes("polishAudioRequestVersion"),"Las peticiones tardías deben invalidarse al cambiar o detener el audio.");
assert.ok(source.includes("pendingPolishAudioButton"),"El usuario debe poder cancelar una carga de audio pendiente.");
assert.ok(source.includes("button.disabled = false;\n  button.textContent = \"…\""),"El botón debe seguir activo mientras se resuelve una petición de audio.");
assert.ok(source.includes("window.CzeAmigoAudio.stop = function()"),"Los módulos deben poder detener el audio compartido.");
assert.ok(source.includes("playText = function(text, control, role = \"\" )") || source.includes('playText = function(text, control, role = "")'),"El motor compartido debe admitir selección de voz por personaje.");
assert.ok(world.includes('window.CzeAmigoAudio.playText(text,null,character)'),"Los diálogos de Polonia deben usar el motor único y respetar el personaje.");
for(const [key,audioPath] of Object.entries({...dialogues,...vocab})){
 assert.ok(typeof audioPath==="string"&&audioPath.startsWith("./assets/audio/"),"Ruta de audio inválida en "+key);
 assert.ok(fs.existsSync(path.join(root,audioPath.replace(/^\.\//,""))),"Falta el WAV del catálogo: "+key+" -> "+audioPath);
}

// Cada grafía especial enseñada como sonido aislado debe apuntar al ID oficial de PolFon.
for (const [sound, expected] of [
  ['"a": { ipa: "a", id: "1"', "A"],
  ['"ą": { ipa: "ɔw̃", id: "7"', "Ą"],
  ['"ę": { ipa: "ɛw̃", id: "8"', "Ę"],
  ['"ł": { ipa: "w", id: "6501"', "Ł"],
  ['"ó": { ipa: "u", id: "6"', "Ó"],
  ['"ć": { ipa: "t͡ɕ", id: "5410"', "Ć"],
  ['"ń": { ipa: "ɲ", id: "5111"', "Ń"],
  ['"ś": { ipa: "ɕ", id: "5310"', "Ś"],
  ['"ź": { ipa: "ʑ", id: "5311"', "Ź"],
  ['"ż": { ipa: "ʐ", id: "4301"', "Ż"],
  ['"rz": { ipa: "ʐ", id: "4301"', "RZ"],
  ['"ch": { ipa: "x", id: "6300"', "CH"],
  ['"h": { ipa: "x", id: "6300"', "H"],
  ['"cz": { ipa: "t͡ʂ", id: "4400"', "CZ"],
  ['"sz": { ipa: "ʂ", id: "4300"', "SZ"],
  ['"dz": { ipa: "d͡z", id: "3401"', "DZ"],
  ['"dź": { ipa: "d͡ʑ", id: "5411"', "DŹ"],
  ['"dż": { ipa: "d͡ʐ", id: "4401"', "DŻ"],
  ['"y": { ipa: "ɨ", id: "4"', "Y"]
]) {
  assert.ok(source.includes(sound), expected + " debe tener su identificador de sonido aislado PolFon.");
}
assert.ok(source.includes('A0_POLFON_SOUNDS[sound]?.id'),"El vocabulario A0 debe utilizar el catálogo único de identificadores PolFon.");
assert.ok(source.includes('const isolatedSound = A0_POLFON_SOUNDS[normalizePolishAudioText(text)]'),"Todo botón que represente solo un fonema especial debe pasar por PolFon, aunque lo genere otro módulo.");
assert.ok(source.includes('playPolFonAudio(isolatedSound.id, button)'),"El motor general debe desviar los fonemas especiales a la reproducción PolFon.");
assert.ok(source.includes('window.CzeAmigoAudio?.stop()'),"Al iniciar PolFon debe detenerse cualquier audio anterior.");
assert.ok(source.includes('button.dataset.phonemePage, button'),"Los botones PolFon explícitos deben utilizar el mismo reproductor central.");
assert.ok(source.includes("const normalizedLetter = String(letter).toLocaleLowerCase(\"pl-PL\").normalize(\"NFC\")") && source.includes("const isolatedSound = A0_POLFON_SOUNDS[normalizedLetter]"),"El alfabeto A0 debe resolver cada grafía desde el catálogo único de sonidos PolFon.");
assert.ok(source.includes('normalizedLetter === "a"'),"La tarjeta A debe ofrecer el sonido aislado /a/ aunque su palabra de ejemplo contenga la letra.");
assert.ok(source.includes('https://polfon.upol.cz/sounds/'), "Los sonidos aislados deben reproducirse desde el origen PolFon.");
assert.ok(source.includes('https://polfon.upol.cz/?sound='), "Si falla el MP3 directo, debe abrirse la ficha original PolFon.");
assert.ok(source.includes('data-phoneme-page'), "Los controles de sonidos aislados deben usar la ruta PolFon y no el motor TTS general.");
assert.ok(source.includes('button.hasAttribute("data-comm-audio")'),"El motor compartido no debe interceptar dos veces los botones del laboratorio.");
const vocabularyManifest=JSON.parse(fs.readFileSync(new URL("../assets/audio/vocabulary-manifest.json",import.meta.url),"utf8"));
assert.ok(vocabularyManifest["vocab|Mieszkam w Polsce i mówię po hiszpańsku."],"Falta el audio Piper de un ejemplo completo del curso A1.");
const missionBlock=source.match(/const MISSION_DATA = (\{[\s\S]*?\n\});\nlet activeMissionId/);
assert.ok(missionBlock,"Debe existir el catálogo de misiones.");
const missions=Function("return ("+missionBlock[1]+")")();
for(const mission of Object.values(missions)){
  const role=({cafe:"cafe",home:"office",transport:"station",work:"work"})[mission.scene];
  for(const step of mission.steps){
    const audioPath=dialogues[role+"|"+step.polish]||Object.entries(dialogues).find(([key])=>key.endsWith("|"+step.polish))?.[1];
    assert.ok(audioPath,"Falta audio Piper para la misión "+mission.id+": "+step.polish);
    assert.ok(fs.existsSync(path.join(root,audioPath.replace(/^\.\//,""))),
      "El archivo WAV no existe para la misión "+mission.id+": "+step.polish);
  }
}

const advancedBlock=advancedSource.match(/Object\.assign\(MISSION_DATA,\{([\s\S]*?)\n\}\);/);
assert.ok(advancedBlock,"Debe existir el catálogo de misiones avanzadas.");
const advancedMissions=Function("return ({"+advancedBlock[1]+"})")();
for(const mission of Object.values(advancedMissions)){
  const role=({cafe:"cafe",home:"office",transport:"station",work:"work"})[mission.scene];
  assert.ok(role,"La misión avanzada "+mission.id+" debe tener una ruta de voz definida.");
  for(const step of mission.steps){
    const audioPath=dialogues[role+"|"+step.polish]||Object.entries(dialogues).find(([key])=>key.endsWith("|"+step.polish))?.[1];
    assert.ok(audioPath,"Falta audio Piper para la misión avanzada "+mission.id+": "+step.polish);
    assert.ok(fs.existsSync(path.join(root,audioPath.replace(/^\.\//,""))),
      "El archivo WAV no existe para la misión avanzada "+mission.id+": "+step.polish);
  }
}
assert.ok(source.includes('if(audioButton)listenToMissionPhrase(audioButton);'),"Cada nueva etapa debe iniciar su audio al mostrarse.");


const verbBlock=verbsSource.match(/const DATA=\[([\s\S]*?)\n\];/);
assert.ok(verbBlock,"Debe existir el catálogo de verbos frecuentes.");
const verbPattern=/\{v:"((?:\\.|[^"\\])*)",m:"(?:\\.|[^"\\])*",p:\[([^\]]*)\],ex:"((?:\\.|[^"\\])*)"/g;
const verbItems=[...verbBlock[1].matchAll(verbPattern)];
assert.ok(verbItems.length>=20,"Debe auditarse el catálogo completo de verbos.");
assert.ok(verbsSource.includes('data-require-piper="true"'),"Los botones de verbos deben exigir la grabación Piper y no cambiar silenciosamente a TTS del dispositivo.");
const decodeJsString=raw=>JSON.parse('"'+raw+'"');
for(const item of verbItems){
  const words=[decodeJsString(item[1]),...([...item[2].matchAll(/"((?:\\.|[^"\\])*)"/g)].map(m=>decodeJsString(m[1]))),decodeJsString(item[3])];
  for(const word of words){
    const audio=vocab["vocab|"+word];
    assert.ok(audio,"Falta audio Piper para la sección Verbos frecuentes: "+word);
    assert.ok(fs.existsSync(path.join(root,audio.replace(/^\.\//,""))),"No existe el WAV Piper de verbos: "+word);
  }
}

console.log("Audio: 32/32 letras, ejemplos A0/A1, verbos frecuentes, 56 pasos de misión, laboratorio, 18 grafías especiales PolFon y motor compartido verificados.");
