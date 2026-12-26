import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const code = await readFile(new URL("../vocabulary-practice.js", import.meta.url), "utf8");
const context = {
  window: {},
  document: { addEventListener() {} },
  Element: class Element {}
};
vm.runInNewContext(code, context);
const pronunciation = context.window.CzeAmigoPronunciation;
assert.ok(pronunciation, "La API de pronunciación debe exponerse.");

const positive = [
  ["praca", "praca"],
  ["ó", "u"],
  ["rzeka", "żeka"],
  ["chleb", "hleb"],
  ["zero", "0"],
  ["sześć", "6"],
  ["zatrudnienie", "zatrudnenie"]
];
for (const [target, heard] of positive) {
  assert.equal(pronunciation.compare(target, heard), true, target + " / " + heard);
}

const negative = [
  ["dom", "tom"],
  ["szkoła", "śkoła"],
  ["kawa", "kasa"],
  ["umowa", "umowe"],
  ["łódź", "wudź"]
];
for (const [target, heard] of negative) {
  assert.equal(pronunciation.compare(target, heard), false, target + " / " + heard);
}
assert.equal(pronunciation.evaluate("zatrudnienie", "zatrudnenie").correct, true);
console.log("OK: equivalencias fonéticas polacas, umbrales y falsos positivos básicos.");
