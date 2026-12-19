import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const target = path.join(root, "android/app/src/main/res/drawable-nodpi");
fs.mkdirSync(target, { recursive: true });
const assets = {
  alex_full_body: "assets/alex-full-body.webp",
  mission_cafeteria: "assets/mission-cafeteria.webp",
  mission_housing: "assets/mission-housing.webp",
  mission_shopping: "assets/mission-shopping.webp",
  mission_train: "assets/mission-train.webp",
  mission_work: "assets/mission-work.webp",
  poland_warsaw: "assets/poland-warsaw.webp"
};
for (const [name, relative] of Object.entries(assets)) {
  const url = "https://raw.githubusercontent.com/heverhumo-cpu/heverhumo-cpu.github.io/main/" + relative;
  const response = await fetch(url);
  if (!response.ok) throw new Error("No se pudo descargar " + relative + ": HTTP " + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 1000) throw new Error("Recurso visual demasiado pequeño: " + relative);
  fs.writeFileSync(path.join(target, name + ".webp"), bytes);
  console.log("Recurso Android: " + name + " (" + bytes.length + " bytes)");
}

const mapUrl = "https://raw.githubusercontent.com/heverhumo-cpu/heverhumo-cpu.github.io/main/assets/cultura/voivodships-interactive.svg";
const mapResponse = await fetch(mapUrl);
if (!mapResponse.ok) throw new Error("No se pudo descargar el mapa administrativo: HTTP " + mapResponse.status);
const mapSvg = await mapResponse.text();
if (!mapSvg.includes("region-pomorskie") || (mapSvg.match(/data-region=/g) || []).length !== 16) {
  throw new Error("El mapa administrativo no contiene las 16 regiones esperadas.");
}
const assetDir = path.join(root, "android/app/src/main/assets");
fs.mkdirSync(assetDir, { recursive: true });
fs.writeFileSync(path.join(assetDir, "voivodships-interactive.svg"), mapSvg, "utf8");
console.log("Mapa administrativo de Polonia empaquetado: 16 voivodatos.");
