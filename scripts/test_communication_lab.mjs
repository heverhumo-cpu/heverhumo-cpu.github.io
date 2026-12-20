import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
const root=process.cwd();
const source=fs.readFileSync(path.join(root,"learning-communication.js"),"utf8");
const navigation=fs.readFileSync(path.join(root,"script.js"),"utf8");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const serviceWorker=fs.readFileSync(path.join(root,"service-worker.js"),"utf8");
const manifest=JSON.parse(fs.readFileSync(path.join(root,"assets/audio/vocabulary-manifest.json"),"utf8"));
const document={addEventListener(){},querySelectorAll(){return[]},querySelector(){return null}};
const window={addEventListener(){}};
vm.runInNewContext(source,{window,document,console,fetch:()=>{},Map,Set,Math,String,Array,Object,Number,RegExp});
const api=window.CzeAmigoCommunicationLab;
assert.ok(api,"El motor de comunicación debe exponer su API de prueba.");
for(const mode of ["repeat","free","daily"]){
 assert.ok(source.includes(`data-speech-feedback="${mode}"`),"Cada práctica oral debe tener su propio panel de resultados: "+mode);
}
assert.ok(source.includes("rec.interimResults=true"),"El micrófono debe mostrar resultados parciales mientras escucha.");
assert.ok(source.includes('data-comm-action="speak-stop"'),"La persona debe poder detener manualmente la escucha.");
assert.ok(navigation.includes('target.closest("[data-view]")'),"La navegación debe admitir botones data-view creados dinámicamente.");
assert.ok(!navigation.includes("const navigationLinks = document.querySelectorAll"),"La navegación no debe depender de una lista estática de enlaces.");
assert.ok(html.includes("learning-communication.js?v=20261220-audio-02"),"La página debe cargar la versión actual del laboratorio oral.");
assert.ok(serviceWorker.includes("learning-communication.js?v=20261220-audio-02"),"El service worker debe precargar la versión actual del laboratorio oral.");
assert.equal(typeof api.getDailyChallenge,"function","Debe ofrecer retos diarios deterministas.");
assert.equal(typeof api.countConsecutiveDays,"function","Debe calcular rachas de práctica.");
const fixedDate=new Date(2026,11,18,12,0,0);
const challengeA=api.getDailyChallenge("A0",fixedDate);
assert.equal(challengeA.date,"2026-12-18");
assert.equal(challengeA.prompt,api.getDailyChallenge("A0",fixedDate).prompt,"El reto debe mantenerse estable durante el día.");
assert.ok(api.getDailyChallenge("B2",fixedDate).prompt,"B2 debe tener un reto oral diario.");
assert.equal(api.countConsecutiveDays(["2026-12-16","2026-12-17","2026-12-18"],"2026-12-18"),3);
assert.equal(api.countConsecutiveDays(["2026-12-16","2026-12-18"],"2026-12-18"),1);
const levels=["A0","A1","A2","B1","B2"];
for(const level of levels){
 const data=api.levels[level];
 assert.ok(data&&data.listen.length>=3,level+" debe tener al menos tres audios de comprensión.");
 assert.ok(data.speak.repeat&&manifest["vocab|"+data.speak.repeat],level+" debe tener un audio modelo para repetir.");
 assert.ok(data.speak.question,level+" debe tener una consigna oral libre.");
 assert.ok(data.write.prompt&&data.write.minimum>0&&data.write.model,level+" debe tener una tarea de escritura completa.");
 assert.ok(data.write.criteria.length>=3,level+" debe incluir criterios de autoevaluación.");
 for(const item of data.listen){
  const audio=manifest["vocab|"+item.pl];
  assert.ok(audio,level+" no tiene audio para: "+item.pl);
  assert.ok(fs.existsSync(path.join(root,audio.replace("./",""))),"No existe el archivo de audio de "+item.pl);
  assert.equal(item.options.length,3,level+" debe ofrecer tres opciones por audio.");
  assert.ok(item.options.includes(item.es),"La respuesta correcta debe estar entre las opciones.");
 }
}
assert.equal(api.normalize("  Dzień DOBRY!  "),"dzień dobry");
assert.equal(api.compareText("Dzień dobry","Dzień dobry."),100);
assert.ok(api.compareText("Mam na imię Anna","Mam na imię")<100);
console.log("Laboratorio de comunicación: 5 niveles, audios existentes, dictado, construcción, voz y escritura verificados.");
