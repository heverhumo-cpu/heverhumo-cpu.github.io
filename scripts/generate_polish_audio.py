#!/usr/bin/env python3
"""Generate reusable Polish speech assets for Cześć Amigo with Piper TTS."""
import hashlib, json, re, wave
from pathlib import Path
from piper_tts import PiperVoice

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "poland-world.js"
MISSION_SOURCE = ROOT / "script.js"
ADVANCED_MISSION_SOURCE = ROOT / "advanced-missions.js"
OUT = ROOT / "assets" / "audio"
VOICES = {
    # Voces asignadas por personaje: voces femeninas para Anna/Kasia/Zofia;
    # voz masculina más juvenil para Marek/Piotr/Tomek.
    "cafe": "pl_PL-gosia-medium", "neighbor": "pl_PL-gosia-medium",
    "office": "pl_PL-gosia-medium", "clinic": "pl_PL-gosia-medium",
    "pharmacy": "pl_PL-gosia-medium",
    "neighbor": "pl_PL-justyna_wg_glos-medium",
    "office": "pl_PL-zenski_wg_glos-medium",
    "clinic": "pl_PL-justyna_wg_glos-medium",
    "shop": "pl_PL-jarvis_wg_glos-medium",
    "station": "pl_PL-meski_wg_glos-medium",
    "work": "pl_PL-mc_speech-medium",
}
ROLE_RE = re.compile(r'(?m)^\s{4}([a-z]+):\{name:"[^"]*",icon:"[^"]*",turns:\[(.*?)\]\},?', re.S)
PL_RE = re.compile(r'\bpl:"((?:\\.|[^"\\])*)"')
POLISH_RE = re.compile(r'\bpolish:"((?:\\.|[^"\\])*)"')
OPT_RE = re.compile(r'opts:\[(.*?)\]\s*,reply:', re.S)
STRING_RE = re.compile(r'\["((?:\\.|[^"\\])*)","')
def unescape(value):
    return json.loads('"' + value + '"')
def main():
    source = SOURCE.read_text(encoding="utf-8")
    mission_source = MISSION_SOURCE.read_text(encoding="utf-8")
    advanced_mission_source = ADVANCED_MISSION_SOURCE.read_text(encoding="utf-8")
    voices = {}
    manifest = {}
    OUT.mkdir(parents=True, exist_ok=True)
    # Añade todas las frases de las misiones base y avanzadas desde sus catálogos reales.
    mission_match = re.search(r'const MISSION_DATA = \{([\s\S]*?)\n\};', mission_source)
    mission_texts = {"cafe": set(), "office": set(), "station": set(), "work": set()}
    mission_sources = [mission_match.group(1)] if mission_match else []
    advanced_match = re.search(r"Object\.assign\(MISSION_DATA,\{([\s\S]*?)\n\}\);", advanced_mission_source)
    if not advanced_match:
        raise RuntimeError("No se pudo leer el catálogo de misiones avanzadas.")
    mission_sources.append(advanced_match.group(1))
    for mission_catalog in mission_sources:
        mission_blocks = re.split(r'(?m)^\s*"[^"]+":\s*\{', mission_catalog)
        for block in mission_blocks[1:]:
            scene_match = re.search(r'scene:"([^"]+)"', block)
            role = {"cafe":"cafe", "home":"office", "transport":"station", "work":"work"}.get(scene_match.group(1) if scene_match else "")
            if role:
                mission_texts[role].update(unescape(x) for x in POLISH_RE.findall(block))
    available_roles = {role for role, _ in ROLE_RE.findall(source)}
    missing_roles = [role for role, texts in mission_texts.items() if texts and role not in available_roles]
    if missing_roles:
        raise RuntimeError("No hay voz definida para las misiones: " + ", ".join(missing_roles))
    for role, block in ROLE_RE.findall(source):
        voice_name = VOICES.get(role, "pl_PL-gosia-medium")
        if voice_name not in voices:
            model = ROOT / "voices" / (voice_name + ".onnx")
            if not model.exists():
                raise FileNotFoundError(f"Missing Piper model: {model}")
            voices[voice_name] = PiperVoice.load(str(model))
        texts = set(unescape(x) for x in PL_RE.findall(block))
        # Expresiones habladas por la camarera en la misión web "Un café en Polonia".
        # Se sintetizan con Gosia (voz femenina), no con la voz del dispositivo.
        if role == "cafe":
            texts.update([
                "Dzień dobry!",
                "Co podać?",
                "Z mlekiem czy bez?",
                "Płatność kartą czy gotówką?",
            ])
        texts.update(mission_texts.get(role, set()))
        for option_block in OPT_RE.findall(block):
            texts.update(unescape(x) for x in STRING_RE.findall(option_block))
        role_dir = OUT / role
        role_dir.mkdir(parents=True, exist_ok=True)
        for text in sorted(texts):
            if not text.strip():
                continue
            digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
            relative = f"assets/audio/{role}/{digest}.wav"
            target = ROOT / relative
            if not target.exists():
                with wave.open(str(target), "wb") as wav:
                    voices[voice_name].synthesize_wav(text, wav)
            manifest[f"{role}|{text}"] = "./" + relative
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Generated {len(manifest)} reusable Polish utterances.")
if __name__ == "__main__":
    main()
