import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), "utf8");
function extract(source, startMarker, endMarker, variableName, file) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error(file + ": falta " + startMarker);
  const end = source.indexOf(endMarker, start);
  if (end < 0) throw new Error(file + ": falta " + endMarker);
  const snippet = source.slice(start, end);
  return vm.runInNewContext("(()=>{" + snippet + ";return " + variableName + ";})()", { document: null });
}
const central = read("script.js");
const a2Source = read("a2-course.js");
const b1b2Source = read("b1-b2-courses.js");
const courses = {
  A0: extract(central, "const A0V =", "const a0Container =", "A0_UNITS", "script.js"),
  A1: extract(central, 'const A1_STORAGE_KEY =', "const A1_ROADMAP =", "A1_UNITS", "script.js"),
  A2: extract(a2Source, 'const KEY="cze-amigo-a2-learning-v1"', "const empty=", "UNITS", "a2-course.js"),
  B1: extract(b1b2Source, "const V=", "function installCourse", "B1_UNITS", "b1-b2-courses.js"),
  B2: extract(b1b2Source, "const V=", "function installCourse", "B2_UNITS", "b1-b2-courses.js")
};
for (const [level, units] of Object.entries(courses)) {
  if (!Array.isArray(units) || units.length !== 6) throw new Error(level + ": estructura inesperada");
  for (const unit of units) {
    if (!Array.isArray(unit.lessons) || unit.lessons.length !== 3) throw new Error(level + "/" + unit.id + ": lecciones incompletas");
    for (const lesson of unit.lessons) {
      if (!lesson.title || !lesson.objective || !lesson.explanation || !Array.isArray(lesson.questions) || lesson.questions.length !== 3) {
        throw new Error(level + "/" + lesson.id + ": contenido incompleto");
      }
    }
  }
}
const target = path.join(root, "android/app/src/main/assets");
fs.mkdirSync(target, { recursive: true });
fs.writeFileSync(path.join(target, "curriculum.json"), JSON.stringify(courses), "utf8");
console.log("Currículo nativo exportado: " + Object.entries(courses).map(([k,v]) => k + "=" + v.length + " unidades").join(", "));

function extractValue(source, startMarker, endMarker, variableName, file) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error(file + ": falta " + startMarker);
  const end = source.indexOf(endMarker, start);
  if (end < 0) throw new Error(file + ": falta " + endMarker);
  const snippet = source.slice(start, end);
  return vm.runInNewContext("(()=>{" + snippet + ";return " + variableName + ";})()", { document: null, window: null, localStorage: null });
}

const grammarSource = read("grammar-course.js");
const storySource = read("story-library.js");
const communicationSource = read("learning-communication.js");
const worldSource = read("poland-world.js");
const regionsSource = read("integrate-poland-regions.js");

const grammarData = extractValue(
  grammarSource,
  "const LEVELS={",
  "const STORE=",
  "({ levels: LEVELS, extensions: EXTENSIONS })",
  "grammar-course.js"
);
const grammar = { levels: grammarData.levels, extensions: grammarData.extensions };
const stories = extractValue(storySource, "const stories=", ";\nconst $=", "stories", "story-library.js");
const communication = {
  levels: extractValue(communicationSource, "const LEVELS={", "const DAILY_PROMPTS=", "LEVELS", "learning-communication.js"),
  dailyPrompts: extractValue(communicationSource, "const DAILY_PROMPTS={", "const DAILY_KEY=", "DAILY_PROMPTS", "learning-communication.js")
};
const world = {
  places: extractValue(worldSource, "const places=[", "const conversations={", "places", "poland-world.js"),
  conversations: extractValue(worldSource, "const conversations={", "  const vocab=[", "conversations", "poland-world.js"),
  vocabulary: extractValue(worldSource, "  const vocab=[", "  const cases=[", "vocab", "poland-world.js"),
  cases: extractValue(worldSource, "  const cases=[", "  const grammarQ=[", "cases", "poland-world.js"),
  grammarQuestions: extractValue(worldSource, "  const grammarQ=[", "  const stories=[", "grammarQ", "poland-world.js"),
  stories: extractValue(worldSource, "  const stories=[", "  const daily=[", "stories", "poland-world.js")
};

const verbsSource = read("verbs-reference.js");
const verbBase = extractValue(
  verbsSource,
  "const PEOPLE=",
  "const LEVELS=",
  "({ people: PEOPLE, data: DATA })",
  "verbs-reference.js"
);
const verbLevels = extractValue(
  verbsSource,
  "const LEVELS=",
  "const $=",
  "LEVELS",
  "verbs-reference.js"
);
const verbs = { people: verbBase.people, data: verbBase.data, levels: verbLevels };

const regions = extractValue(regionsSource, "const regions = {", ";\nconst order=", "regions", "integrate-poland-regions.js");

for (const [name, value] of Object.entries({ grammar, stories, communication, world, regions, verbs })) {
  if (!value || typeof value !== "object") throw new Error("Exportación incompleta: " + name);
}
if (stories.length < 5 || Object.keys(grammar.levels).length !== 5 || Object.keys(communication.levels).length !== 5 || Object.keys(regions).length !== 16) {
  throw new Error("La biblioteca complementaria no contiene todos los niveles, historias o regiones.");
}
const writeJson = (name, value) => fs.writeFileSync(path.join(target, name), JSON.stringify(value), "utf8");
writeJson("grammar.json", grammar);
writeJson("stories.json", stories);
writeJson("communication.json", communication);
writeJson("poland-world.json", world);
writeJson("poland-regions.json", regions);
writeJson("verbs.json", verbs);
console.log("Biblioteca complementaria exportada: gramática A0-B2, " + stories.length + " historias, comunicación A0-B2, " + world.places.length + " escenarios y " + Object.keys(regions).length + " regiones y " + verbs.data.length + " verbos de referencia.");

