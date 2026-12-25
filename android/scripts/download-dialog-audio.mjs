import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const baseUrl = "https://raw.githubusercontent.com/heverhumo-cpu/heverhumo-cpu.github.io/main/";
const concurrency = 8;

async function downloadFile(sourcePath, destination, label) {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  if (fs.existsSync(destination) && fs.statSync(destination).size >= 44) {
    return fs.statSync(destination).size;
  }
  const url = baseUrl + sourcePath;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 44 || bytes.toString("ascii", 0, 4) !== "RIFF") {
        throw new Error("Audio WAV inválido: " + sourcePath);
      }
      fs.writeFileSync(destination, bytes);
      return bytes.length;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 700));
    }
  }
  throw new Error("No se pudo descargar " + label + " (" + sourcePath + "): " + lastError);
}

async function mapConcurrent(items, worker, limit = concurrency) {
  const results = new Array(items.length);
  let next = 0;
  async function runWorker() {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await worker(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, runWorker));
  return results;
}

const manifestPath = path.join(root, "assets/audio/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const target = path.join(root, "android/app/src/main/assets/dialog-audio");
const entries = Object.entries(manifest);
const index = {};
await mapConcurrent(entries, async ([key, relative]) => {
  const sentence = key.slice(key.indexOf("|") + 1);
  const sourcePath = relative.replace(/^\.\//, "");
  const filename = sourcePath.replace(/^assets\/audio\//, "");
  const destination = path.join(target, filename);
  await downloadFile(sourcePath, destination, "diálogo");
  index[sentence] = "dialog-audio/" + filename;
  index[key] = "dialog-audio/" + filename;
});
fs.writeFileSync(path.join(root, "android/app/src/main/assets/dialog-audio-index.json"), JSON.stringify(index), "utf8");
console.log("Audios originales integrados: " + entries.length + " diálogos.");

if (process.env.DIALOG_ONLY === "1") {
  fs.writeFileSync(path.join(root, "android/app/src/main/assets/dialog-audio-index.json"), JSON.stringify(index), "utf8");
  console.log("Solo diálogos incluidos; el vocabulario queda fuera para mantener ligera la app.");
  process.exit(0);
}

const vocabularyManifestPath = path.join(root, "assets/audio/vocabulary-manifest.json");
const vocabularyManifest = JSON.parse(fs.readFileSync(vocabularyManifestPath, "utf8"));
const vocabularyTarget = path.join(root, "android/app/src/main/assets/vocabulary-audio");
const vocabularyEntries = Object.entries(vocabularyManifest);
const vocabularyIndex = {};
let vocabularyBytes = 0;
await mapConcurrent(vocabularyEntries, async ([key, relative]) => {
  const phrase = key.startsWith("vocab|") ? key.slice(6) : key;
  const sourcePath = relative.replace(/^\.\//, "");
  const filename = path.basename(sourcePath);
  const destination = path.join(vocabularyTarget, filename);
  const bytes = await downloadFile(sourcePath, destination, "vocabulario");
  vocabularyBytes += bytes;
  vocabularyIndex[phrase] = "vocabulary-audio/" + filename;
});
fs.writeFileSync(path.join(root, "android/app/src/main/assets/vocabulary-audio-index.json"), JSON.stringify(vocabularyIndex), "utf8");
console.log("Audios de vocabulario integrados: " + vocabularyEntries.length + " archivos (" + Math.round(vocabularyBytes / 1024 / 1024 * 10) / 10 + " MB).");
