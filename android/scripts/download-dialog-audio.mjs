import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const manifestPath = path.join(root, "assets/audio/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const target = path.join(root, "android/app/src/main/assets/dialog-audio");
fs.mkdirSync(target, { recursive: true });

const entries = Object.entries(manifest);
let downloaded = 0;
const index = {};
for (const [key, relative] of entries) {
  const sentence = key.slice(key.indexOf("|") + 1);
  const sourcePath = relative.replace(/^\.\//, "");
  const destination = path.join(target, sourcePath.replace(/^assets\/audio\//, ""));
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (!fs.existsSync(destination) || fs.statSync(destination).size === 0) {
    const url = "https://raw.githubusercontent.com/heverhumo-cpu/heverhumo-cpu.github.io/main/" + sourcePath;
    const response = await fetch(url);
    if (!response.ok) throw new Error("No se pudo descargar " + sourcePath + ": HTTP " + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 44 || bytes.toString("ascii", 0, 4) !== "RIFF") {
      throw new Error("Audio WAV inválido: " + sourcePath);
    }
    fs.writeFileSync(destination, bytes);
  }
  const assetPath = "dialog-audio/" + sourcePath.replace(/^assets\/audio\//, "");
  index[sentence] = assetPath;
  downloaded++;
}
fs.writeFileSync(path.join(root, "android/app/src/main/assets/dialog-audio-index.json"), JSON.stringify(index), "utf8");
console.log("Audios originales integrados: " + downloaded + " diálogos; índice de frases creado.");
