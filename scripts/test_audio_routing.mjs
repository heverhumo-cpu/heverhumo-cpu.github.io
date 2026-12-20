import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const source=fs.readFileSync(path.join(root,"script.js"),"utf8");
const vocab=JSON.parse(fs.readFileSync(path.join(root,"assets/audio/vocabulary-manifest.json"),"utf8"));
const dialogues=JSON.parse(fs.readFileSync(path.join(root,"assets/audio/manifest.json"),"utf8"));
const match=source.match(/const A0_ALPHABET = \[([\s\S]*?)\n  \];/);
assert.ok(match,"Debe existir el catálogo de las 32 letras del alfabeto A0.");
const alphabet=Function("return ["+match[1]+"]")();
assert.equal(alphabet.length,32,"El alfabeto polaco debe contener 32 letras.");
for(const [letter,word] of alphabet){
 const audio=vocab["vocab|"+word];
 assert.ok(audio, "Falta audio Piper para la letra "+letter+" con el ejemplo "+word);
 assert.ok(fs.existsSync(path.join(root,audio.replace(/^\.\//,""))),"No existe el archivo Piper de "+word);
}
assert.ok(!alphabet.some(([,word])=>word==="auto"),"El ejemplo auto debe sustituirse por uno con grabación Piper.");
assert.ok(alphabet.some(([letter,word])=>letter==="A"&&word==="autobus"),"La A debe utilizar autobus, con audio Piper.");
assert.ok(vocab["vocab|chleb"],"Chleb debe tener una grabación Piper.");
assert.ok(dialogues["clinic|Dobrze, dziękuję."],"La frase de Álex debe tener audio Piper en el catálogo de diálogos.");
assert.ok(source.includes("getPiperAudioSource(text)"),"El motor debe resolver audio de vocabulario y diálogos.");
assert.ok(source.includes('window.CzeAmigoAudio.playText'),"Los demás módulos deben poder reutilizar el motor de audio.");
assert.ok(source.includes("getVocabularyPiperManifest().catch(() => {})"),"El catálogo debe precargarse antes de la primera pulsación.");
console.log("Audio: 32/32 ejemplos del alfabeto con archivos Piper existentes; Chleb, frases de Álex y motor compartido verificados.");
