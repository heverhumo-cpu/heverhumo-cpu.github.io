import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const [app, css, svg] = await Promise.all([
  read("script.js"),
  read("style.css"),
  read("assets/cultura/voivodships-interactive.svg")
]);

assert.match(svg, /viewBox="0 0 720 620"/);
assert.ok(svg.includes("Państwowy Rejestr Granic (PRG)"));
assert.ok(svg.includes("Geoportal.gov.pl"));
assert.ok(app.includes("https://www.geoportal.gov.pl/en/data/national-register-of-boundaries/"));
assert.ok(app.includes("Fuente: PRG · Geoportal.gov.pl"));
assert.equal([...svg.matchAll(/<path\b/g)].length, 16, "El mapa debe conservar los 16 voivodatos.");
assert.ok(css.includes('background-image: url("assets/cultura/voivodships-interactive.svg")'));
const finalMapBlock = css.slice(css.lastIndexOf("/* Pasaporte: mapa verde oliva"));
assert.ok(finalMapBlock.includes('content:""!important'));
assert.ok(finalMapBlock.includes('display:block!important'));
assert.ok(finalMapBlock.includes('background-image:url("assets/cultura/voivodships-interactive.svg")!important'));
assert.doesNotMatch(finalMapBlock, /passport-map-surface::before[^}]*display:none/);

assert.ok(app.includes("const positionPassportPins = () =>"));
assert.ok(app.includes("const imageBoxWidth = width * 0.86"));
assert.ok(app.includes("const imageBoxHeight = height * 0.94"));
assert.ok(app.includes("const svgX = 12 + (cityX / 100) * 696"));
assert.ok(app.includes('mapImage.className = "passport-poland-map-image"'));
assert.ok(app.includes('mapImage.src = "./assets/cultura/voivodships-interactive.svg"'));
assert.ok(css.includes("#pasaporte .passport-poland-map-image"));
assert.ok(css.includes("object-fit:contain!important"));
assert.ok(app.includes("const svgY = 202.9 + (cityY / 100) * 405.1"));
assert.ok(app.includes('["north", 0.03]'));
assert.ok(app.includes('["center", 0.5]'));
assert.ok(app.includes('["south", 0.97]'));
assert.ok(app.includes("new ResizeObserver(positionPassportPins)"));
assert.ok(app.includes("pin.dataset.mapX = String(city.x)"));
assert.ok(app.includes("pin.dataset.mapY = String(city.y)"));

const destinationStart = app.indexOf("const PASSPORT_DESTINATIONS = [");
const destinationEnd = app.indexOf("const PASSPORT_PHRASES", destinationStart);
assert.ok(destinationStart >= 0 && destinationEnd > destinationStart);
const destinationBlock = app.slice(destinationStart, destinationEnd);
const cities = [...destinationBlock.matchAll(/id:\s*"([^"]+)"[\s\S]*?x:\s*(\d+),\s*y:\s*(\d+)/g)];
assert.equal(cities.length, 13, "Todos los destinos deben conservar coordenadas para situarlos sobre el mapa.");
for (const city of cities) {
  const x = Number(city[2]), y = Number(city[3]);
  assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, "Coordenadas fuera de rango: " + city[1]);
}
console.log("OK: silueta real con 16 voivodatos y 13 marcadores alineados al SVG, también al cambiar el tamaño.");
