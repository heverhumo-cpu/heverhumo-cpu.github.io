import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const fail = message => { throw new Error(message); };

function extractArray(source, startMarker, endMarker, variableName, file) {
  const start = source.indexOf(startMarker);
  if (start < 0) fail(file + ": no se encontró " + startMarker);
  const end = source.indexOf(endMarker, start);
  if (end < 0) fail(file + ": no se encontró el final " + endMarker);
  const snippet = source.slice(start, end);
  try {
    return vm.runInNewContext("(()=>{" + snippet + ";return " + variableName + ";})()", { document: null });
  } catch (error) {
    fail(file + ": no se pudo leer el catálogo: " + error.message);
  }
}

function inspectLevel(name, units, expectedEvaluations) {
  if (!Array.isArray(units) || units.length !== 6) fail(name + ": se esperaban seis unidades.");
  const lessons = units.flatMap(unit => {
    if (!Array.isArray(unit.lessons) || unit.lessons.length !== 3) fail(name + "/" + unit.id + ": deben existir tres lecciones.");
    if (!Array.isArray(unit.evaluation) || unit.evaluation.length !== expectedEvaluations) {
      fail(name + "/" + unit.id + ": número inesperado de preguntas en la evaluación.");
    }
    return unit.lessons;
  });
  const vocabulary = lessons.flatMap(lesson => lesson.vocabulary || []);
  const questions = lessons.flatMap(lesson => lesson.questions || []);
  const allQuestions = [...questions, ...units.flatMap(unit => unit.evaluation)];
  const ids = vocabulary.map(item => item.id);
  if (new Set(ids).size !== ids.length) fail(name + ": hay identificadores de vocabulario duplicados.");
  for (const word of vocabulary) {
    if (!word.id || !word.word || !word.meaning || !word.pronunciation) {
      fail(name + ": ficha de vocabulario incompleta: " + JSON.stringify(word));
    }
  }
  for (const lesson of lessons) {
    if (!lesson.title || !lesson.objective || !lesson.explanation) fail(name + "/" + lesson.id + ": lección incompleta.");
    if (!Array.isArray(lesson.examples) || lesson.examples.length === 0) fail(name + "/" + lesson.id + ": faltan ejemplos.");
    if (!Array.isArray(lesson.questions) || lesson.questions.length !== 3) fail(name + "/" + lesson.id + ": deben existir tres preguntas.");
  }
  for (const question of allQuestions) {
    if (!question.question || !question.explanation || !Array.isArray(question.options) || question.options.length < 2) {
      fail(name + ": pregunta incompleta: " + JSON.stringify(question));
    }
    if (!Number.isInteger(question.correct) || question.correct < 0 || question.correct >= question.options.length) {
      fail(name + ": índice de respuesta correcto fuera de rango: " + question.question);
    }
    if (new Set(question.options).size !== question.options.length) {
      fail(name + ": opciones duplicadas: " + question.question);
    }
  }
  const positions = {};
  questions.forEach(question => { positions[question.correct] = (positions[question.correct] || 0) + 1; });
  if (Object.keys(positions).length < 3) fail(name + ": la posición de las respuestas correctas no está suficientemente distribuida.");
  const exampleCount = lessons.reduce((sum, lesson) => sum + lesson.examples.length, 0);
  const expected = {
    A0: { vocabulary: 139, examples: 77, lessonQuestions: 54, evaluationQuestions: 30 },
    A1: { vocabulary: 141, examples: 60, lessonQuestions: 54, evaluationQuestions: 36 },
    A2: { vocabulary: 90, examples: 36, lessonQuestions: 54, evaluationQuestions: 36 },
    B1: { vocabulary: 90, examples: 36, lessonQuestions: 54, evaluationQuestions: 36 },
    B2: { vocabulary: 90, examples: 36, lessonQuestions: 54, evaluationQuestions: 36 }
  }[name];
  if (expected && (vocabulary.length !== expected.vocabulary || exampleCount !== expected.examples ||
      questions.length !== expected.lessonQuestions ||
      units.reduce((sum, unit) => sum + unit.evaluation.length, 0) !== expected.evaluationQuestions)) {
    fail(name + ": la estructura del curso no coincide con los valores académicos esperados.");
  }
  return {
    units: units.length,
    lessons: lessons.length,
    vocabulary: vocabulary.length,
    examples: lessons.reduce((sum, lesson) => sum + lesson.examples.length, 0),
    lessonQuestions: questions.length,
    evaluationQuestions: units.reduce((sum, unit) => sum + unit.evaluation.length, 0),
    answerPositions: positions,
    words: vocabulary.map(item => item.word)
  };
}

const central = read("script.js");
const a2Source = read("a2-course.js");
const b1b2Source = read("b1-b2-courses.js");
const a0Start = central.indexOf("const A0V =");
const a0End = central.indexOf("const a0Container =", a0Start);
const a1Start = central.indexOf('const A1_STORAGE_KEY =');
const a1End = central.indexOf("const A1_ROADMAP =", a1Start);
const a0 = extractArray(central, "const A0V =", "const a0Container =", "A0_UNITS", "script.js");
const a1 = extractArray(central, 'const A1_STORAGE_KEY =', "const A1_ROADMAP =", "A1_UNITS", "script.js");
const a2 = extractArray(a2Source, 'const KEY="cze-amigo-a2-learning-v1"', "const empty=", "UNITS", "a2-course.js");
const b1 = extractArray(b1b2Source, "const V=", "function installCourse", "B1_UNITS", "b1-b2-courses.js");
const b2 = extractArray(b1b2Source, "const V=", "function installCourse", "B2_UNITS", "b1-b2-courses.js");

const reports = {
  A0: inspectLevel("A0", a0, 5),
  A1: inspectLevel("A1", a1, 6),
  A2: inspectLevel("A2", a2, 6),
  B1: inspectLevel("B1", b1, 6),
  B2: inspectLevel("B2", b2, 6)
};

const allWords = [...reports.A0.words, ...reports.A1.words, ...reports.A2.words, ...reports.B1.words, ...reports.B2.words];
const uniqueWords = new Set(allWords);
const manifest = JSON.parse(read("assets/audio/vocabulary-manifest.json"));
const audioWords = new Set(Object.keys(manifest).filter(key => key.startsWith("vocab|")).map(key => key.slice(6)));
const missing = [...uniqueWords].filter(word => !audioWords.has(word));
const extra = [...audioWords].filter(word => !uniqueWords.has(word));
if (missing.length && process.env.ALLOW_PENDING_AUDIO !== "true") {
  fail("Faltan audios Piper para estas palabras del curso: " + missing.join(", "));
}
// El manifiesto también contiene frases completas de ejemplo y conversación;
// esas entradas adicionales son válidas y no deben confundirse con vocabulario faltante.
const audioPaths = Object.values(manifest);
for (const audioPath of audioPaths) {
  if (typeof audioPath !== "string" || !audioPath.startsWith("./assets/audio/vocabulary/") || audioPath.includes("..")) {
    fail("Ruta de audio no permitida: " + audioPath);
  }
  if (!fs.existsSync(path.join(root, audioPath.slice(2)))) fail("No existe el archivo de audio: " + audioPath);
}
if (new Set(audioPaths).size !== audioPaths.length) fail("Hay rutas WAV duplicadas en el manifiesto.");

const html = read("index.html");
const worker = read("service-worker.js");
const assetsMatch = worker.match(/const ASSETS=(\[[\s\S]*?\]);/);
if (!assetsMatch) fail("No se pudo leer la lista de precarga del service worker.");
const assets = new Set(JSON.parse(assetsMatch[1]));
const allAssetPaths = [...assets].map(asset => asset.replace(/^\.\//, "").split("?")[0]).filter(asset => asset && asset !== ".");
for (const asset of allAssetPaths) {
  if (!fs.existsSync(path.join(root, asset))) fail("El service worker intenta precargar un archivo inexistente: " + asset);
}
const experienceSource = read("experience.js");
const mascotAsset = experienceSource.match(/assets\/([A-Za-z0-9._-]+\.(?:webp|png|svg|jpg))/)?.[0];
if (mascotAsset && !fs.existsSync(path.join(root, mascotAsset))) fail("La ilustración de Álex no existe: " + mascotAsset);

const versionedScripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1]).filter(src => !src.startsWith("http")).map(src => "./" + src);
for (const script of versionedScripts) {
  if (!assets.has(script)) fail("El service worker no precarga la versión actual: " + script);
}
const stylesheetTags = html.split("<link").slice(1).map(part => "<link" + part.split(">")[0] + ">");
const stylesheets = stylesheetTags
  .filter(tag => tag.includes('rel="stylesheet"'))
  .map(tag => tag.match(/href="([^"]+)"/)?.[1])
  .filter(href => href && !href.startsWith("http"))
  .map(href => "./" + href);
for (const stylesheet of stylesheets) {
  if (!assets.has(stylesheet)) fail("El service worker no precarga la hoja de estilos actual: " + stylesheet);
}
const cacheName = worker.match(/const CACHE="([^"]+)"/)?.[1];
if (!cacheName) fail("No se encontró el identificador de caché del service worker.");

console.log(JSON.stringify({
  status: "OK",
  levels: Object.fromEntries(Object.entries(reports).map(([level, report]) => [level, {
    units: report.units,
    lessons: report.lessons,
    vocabulary: report.vocabulary,
    examples: report.examples,
    lessonQuestions: report.lessonQuestions,
    evaluationQuestions: report.evaluationQuestions,
    answerPositions: report.answerPositions
  }])),
  uniqueVocabularyWords: uniqueWords.size,
  pendingVocabularyAudio: missing.length,
  piperAudioFiles: audioPaths.length,
  serviceWorkerCache: cacheName,
  versionedScriptsPrecached: versionedScripts.length
}, null, 2));
