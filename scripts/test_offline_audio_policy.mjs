import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const [html, worker, app] = await Promise.all([
  read("index.html"), read("service-worker.js"), read("script.js")
]);
assert.doesNotMatch(html, /postMessage\(\{\s*type:\s*["']CACHE_OFFLINE_MEDIA["']/,
  "Abrir la página no debe iniciar una descarga masiva de todos los audios.");
assert.match(worker, /if\(event\.data\?\.type===["']CACHE_OFFLINE_MEDIA["']\)/,
  "El worker puede conservar el mecanismo explícito de descarga sin conexión.");
assert.match(app, /IntersectionObserver/,
  "La precarga normal de audio debe limitarse a elementos próximos a la zona visible.");
assert.match(app, /navigator\.connection\?\.saveData/,
  "La precarga debe respetar el modo de ahorro de datos.");
console.log("OK: abrir la aplicación no descarga masivamente el catálogo de audio; la precarga visible respeta ahorro de datos.");
