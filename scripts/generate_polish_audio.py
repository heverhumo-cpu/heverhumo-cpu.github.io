#!/usr/bin/env python3
"""Generate reusable Polish speech assets for Cześć Amigo with Piper TTS."""
import hashlib, json, re, wave
from pathlib import Path
from piper_tts import PiperVoice

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "poland-world.js"
OUT = ROOT / "assets" / "audio"
VOICES = {
    "cafe": "pl_PL-gosia-medium", "neighbor": "pl_PL-gosia-medium",
    "office": "pl_PL-gosia-medium", "clinic": "pl_PL-gosia-medium",
    "pharmacy": "pl_PL-gosia-medium",
    "shop": "pl_PL-darkman-medium", "station": "pl_PL-darkman-medium",
    "work": "pl_PL-darkman-medium",
}
ROLE_RE = re.compile(r'(?m)^\s{4}([a-z]+):\{name:"[^"]*",icon:"[^"]*",turns:\[(.*?)\]\},?', re.S)
PL_RE = re.compile(r'\bpl:"((?:\\.|[^"\\])*)"')
OPT_RE = re.compile(r'opts:\[(.*?)\]\s*,reply:', re.S)
STRING_RE = re.compile(r'\["((?:\\.|[^"\\])*)","')
def unescape(value):
    return json.loads('"' + value + '"')
def main():
    source = SOURCE.read_text(encoding="utf-8")
    voices = {}
    manifest = {}
    OUT.mkdir(parents=True, exist_ok=True)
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
