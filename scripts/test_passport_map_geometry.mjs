import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const [app, css] = await Promise.all([
  read("script.js"),
  read("style.css")
]);

assert.ok(app.includes('mapImage.className = "passport-poland-shape"'));
assert.ok(app.includes('mapImage.src = "https://commons.wikimedia.org/wiki/Special:FilePath/Poland_-_shape.svg"'));
assert.ok(app.includes('map.appendChild(passportElement("span", "passport-map-country-label", "POLSKA"))'));
assert.ok(app.includes('pin.style.left = city.x + "%"'));
assert.ok(app.includes('pin.style.top = city.y + "%"'));
assert.ok(app.includes('Silueta de Polonia: Marcin “dome” Dąbrowski · dominio público · Wikimedia Commons'));
assert.ok(app.includes('https://commons.wikimedia.org/wiki/File:Poland_-_shape.svg'));
assert.ok(!app.includes("voivodships-interactive.svg"));
assert.ok(!app.includes("passport-map-region-label"));
assert.ok(!app.includes("passportMapResizeObserver"));

const finalMapBlock = css.slice(css.lastIndexOf("/* PASAPORTE · silueta clásica de Polonia"));
assert.ok(finalMapBlock.includes("linear-gradient(145deg,#DCE8C4 0%,#C9D9A7 52%,#B8CC91 100%)"));
assert.ok(finalMapBlock.includes("mix-blend-mode:multiply!important"));
assert.ok(finalMapBlock.includes("object-fit:contain!important"));
assert.ok(finalMapBlock.includes("passport-map-country-label"));
assert.ok(finalMapBlock.includes("#pasaporte .passport-map-surface::before"));
assert.ok(finalMapBlock.includes("content:none!important"));
assert.ok(finalMapBlock.includes("#pasaporte .passport-map-photo{display:none!important}"));
assert.ok(finalMapBlock.includes("#pasaporte .passport-map-surface::before"));
assert.ok(finalMapBlock.includes("display:none!important"));
assert.match(finalMapBlock, /#pasaporte \.passport-poland-shape\{[\s\S]*?display:block!important/);
assert.doesNotMatch(finalMapBlock, /#pasaporte \.passport-poland-shape\{[^}]*display:none/);

const destinationStart = app.indexOf("const PASSPORT_DESTINATIONS = [");
const destinationEnd = app.indexOf("const PASSPORT_PHRASES", destinationStart);
assert.ok(destinationStart >= 0 && destinationEnd > destinationStart);
const destinationBlock = app.slice(destinationStart, destinationEnd);
const cities = [...destinationBlock.matchAll(/id:\s*"([^"]+)"[\s\S]*?x:\s*(\d+),\s*y:\s*(\d+)/g)];
assert.equal(cities.length, 13, "Todos los destinos deben conservar sus coordenadas.");
for (const city of cities) {
  const x = Number(city[2]), y = Number(city[3]);
  assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, "Coordenadas fuera de rango: " + city[1]);
}
console.log("OK: silueta clásica de Polonia, fondo oliva, etiqueta POLSKA y 13 marcadores.");
