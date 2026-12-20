import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const target = path.join(root, "android/app/src/main/res/drawable-nodpi");
fs.mkdirSync(target, { recursive: true });

const cities = [
  ["warszawa","Warszawa","Warsaw old town Poland"],
  ["gdansk","Gdańsk","Gdansk Motlawa old town Poland"],
  ["krakow","Kraków","Krakow Wawel old town Poland"],
  ["wroclaw","Wroclaw","Wroclaw market square Poland"],
  ["poznan","Poznan","Poznan old market square Poland"],
  ["torun","Torun","Torun medieval old town Poland"],
  ["lublin","Lublin","Lublin old town Poland"],
  ["zakopane","Zakopane","Zakopane Tatra mountains Poland"],
  ["lodz","Lodz","Lodz Piotrkowska street Poland"],
  ["szczecin","Szczecin","Szczecin Wały Chrobrego Poland"]
];

const credits = [];
for (const [id, city, search] of cities) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    generator: "search",
    gsrsearch: "filetype:bitmap " + search,
    gsrnamespace: "6",
    gsrlimit: "8",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "1200"
  });
  const api = "https://commons.wikimedia.org/w/api.php?" + params.toString();
  const response = await fetch(api, { headers: { "User-Agent": "CzescAmigoEducationalApp/1.0 (Wikimedia Commons image attribution)" } });
  if (!response.ok) throw new Error("Wikimedia Commons API: " + city + " HTTP " + response.status);
  const data = await response.json();
  const pages = Object.values(data.query?.pages || {});
  const candidate = pages.find(p => p.imageinfo?.[0]?.thumburl && /^https?:/.test(p.imageinfo[0].thumburl));
  if (!candidate) throw new Error("No se encontró una fotografía utilizable para " + city);
  const info = candidate.imageinfo[0];
  const image = await fetch(info.thumburl, { headers: { "User-Agent": "CzescAmigoEducationalApp/1.0" } });
  if (!image.ok) throw new Error("No se pudo descargar la fotografía de " + city);
  const bytes = Buffer.from(await image.arrayBuffer());
  if (bytes.length < 5000) throw new Error("Fotografía demasiado pequeña: " + city);
  fs.writeFileSync(path.join(target, "passport_" + id + ".jpg"), bytes);
  const meta = info.extmetadata || {};
  credits.push({
    id, city,
    title: candidate.title,
    author: meta.Artist?.value?.replace(/<[^>]*>/g, "") || "Autor no indicado",
    license: meta.LicenseShortName?.value || "Consultar licencia en Wikimedia Commons",
    source: info.descriptionurl || candidate.title,
    imageUrl: info.thumburl
  });
  console.log("Fotografía integrada: " + city + " (" + bytes.length + " bytes)");
}
const assetDir = path.join(root, "android/app/src/main/assets");
fs.mkdirSync(assetDir, { recursive: true });
fs.writeFileSync(path.join(assetDir, "passport-photo-credits.json"), JSON.stringify(credits, null, 2), "utf8");
console.log("Diez fotografías de ciudades integradas con créditos y licencias.");
