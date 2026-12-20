import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const exists = async path => {
  try { await access(resolve(new URL(root).pathname, path)); return true; }
  catch { return false; }
};

const html = await read("index.html");
const [dialogues, vocabulary] = await Promise.all([
  read("assets/audio/manifest.json"),
  read("assets/audio/vocabulary-manifest.json")
]);

// Verify local script, stylesheet, icon and image references in the app shell.
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map(match => match[1].split(/[?#]/, 1)[0])
  .filter(path => path && !/^(?:[a-z]+:|\/\/|#|data:)/i.test(path))
  .filter(path => /\.(?:js|css|svg|webp|png|jpe?g|woff2?)$/i.test(path));
const missingShell = [];
for (const path of new Set(refs)) {
  if (!await exists(path.replace(/^\.\//, ""))) missingShell.push(path);
}
assert.deepEqual(missingShell, [], "Hay recursos locales del index.html que no existen");

// Verify every audio path declared in both manifests is present in the repository.
const audioPaths = [...new Set([
  ...Object.values(JSON.parse(dialogues)),
  ...Object.values(JSON.parse(vocabulary))
])];
const missingAudio = [];
for (const path of audioPaths) {
  assert.ok(typeof path === "string" && path.startsWith("./assets/audio/"), "Ruta de audio no válida: " + path);
  if (!await exists(path.replace(/^\.\//, ""))) missingAudio.push(path);
}
assert.deepEqual(missingAudio, [], "Hay audios declarados que no existen");
console.log(`OK: ${new Set(refs).size} recursos del shell y ${audioPaths.length} audios comprobados.`);
