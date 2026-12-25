import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../course-mastery.js", import.meta.url), "utf8");
const listeners = {};
const document = {
  addEventListener: (name, fn) => { listeners[name] = fn; },
  querySelectorAll: () => []
};
const window = {};
const context = { window, document, localStorage: { getItem: () => "", setItem: () => {} }, console };
vm.runInNewContext(source, context);
const lesson = {
  id: "unit-lesson-01",
  title: "En el trabajo",
  examples: [
    { polish: "Pracuję od poniedziałku do piątku.", translation: "Trabajo de lunes a viernes." },
    { polish: "Czy może mi pan pomóc?", translation: "¿Puede ayudarme?" }
  ],
  vocabulary: [
    { word: "praca", meaning: "trabajo" },
    { word: "pomoc", meaning: "ayuda" },
    { word: "umowa", meaning: "contrato" },
    { word: "zmiana", meaning: "turno" }
  ]
};
for (const [level, min, max] of [["A2",60,80],["B1",120,160],["B2",180,220]]) {
  const html = window.CzeAmigoMastery.render(level, { id: "unit-01" }, lesson);
  assert.ok(html.includes("Comprensión lectora y mediación"), level + " reading/mediation");
  assert.ok(html.includes("Producción oral"), level + " speaking");
  assert.ok(html.includes("Producción escrita"), level + " writing");
  assert.ok(html.includes('data-mastery-min="'+min+'"'), level + " minimum writing target");
  assert.ok(html.includes('data-mastery-max="'+max+'"'), level + " maximum writing target");
  assert.ok(html.includes("data-polish-audio"), level + " Polish audio controls");
  assert.ok(html.includes("data-practice-pronunciation"), level + " pronunciation practice");
  assert.ok(html.includes("data-mastery-check"), level + " persistent self-assessment rubric");
}
assert.equal(window.CzeAmigoMastery.profiles.B2.min, 180);
console.log("OK: A2/B1/B2 workshops render all four skills, mediation, audio and level-specific writing targets.");
