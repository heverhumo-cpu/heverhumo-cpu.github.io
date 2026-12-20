import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../account-system.js", import.meta.url), "utf8");
const start = source.indexOf("function isProgressKey");
const end = source.indexOf("function apply", start);
assert.ok(start >= 0 && end > start, "No se encontró el motor de combinación de progreso");
const helpers = source.slice(start, end);
const { isProgressKey, mergeValues, mergeProgress } = new Function(
  helpers + "; return { isProgressKey, mergeValues, mergeProgress };"
)();

assert.equal(isProgressKey("cze-amigo-a0-learning-v1"), true);
assert.equal(isProgressKey("czeA0Legacy"), true);
assert.equal(isProgressKey("sb-auth-token"), false);
assert.equal(isProgressKey("unrelated-setting"), false);

const local = {
  "cze-amigo-a0": JSON.stringify({
    xp: 40,
    completed: ["lesson-1", "lesson-2"],
    units: { a0u1: true },
    flags: { passed: true }
  }),
  "cze-amigo-review": JSON.stringify(["casa", "perro"]),
  "cze-amigo-selected-level-v1": "A1"
};
const remote = {
  "cze-amigo-a0": JSON.stringify({
    xp: 65,
    completed: ["lesson-2", "lesson-3"],
    units: { a0u2: true },
    flags: { passed: false }
  }),
  "cze-amigo-review": JSON.stringify(["perro", "gato"]),
  "cze-amigo-selected-level-v1": "A2"
};
const merged = mergeProgress(local, remote);
const a0 = JSON.parse(merged["cze-amigo-a0"]);
assert.equal(a0.xp, 65, "Debe conservar el XP más alto");
assert.deepEqual(new Set(a0.completed), new Set(["lesson-1", "lesson-2", "lesson-3"]));
assert.deepEqual(a0.units, { a0u1: true, a0u2: true });
assert.equal(a0.flags.passed, true, "Un logro verdadero no debe perderse");
assert.deepEqual(JSON.parse(merged["cze-amigo-review"]), ["perro", "gato", "casa"]);
assert.equal(merged["cze-amigo-selected-level-v1"], "A1", "Los valores locales no estructurados deben conservarse");

const records = mergeValues(
  [{ id: "mission-1", done: true, xp: 25 }],
  [{ id: "mission-1", done: false, xp: 10 }, { id: "mission-2", done: true }]
);
assert.deepEqual(records, [
  { id: "mission-1", done: true, xp: 25 },
  { id: "mission-2", done: true }
]);

const newerDate = mergeValues("2026-12-19T10:00:00.000Z", "2026-12-20T10:00:00.000Z");
assert.equal(newerDate, "2026-12-20T10:00:00.000Z");
console.log("Pruebas de sincronización de progreso superadas.");
