#!/usr/bin/env python3
"""Synthesize every course vocabulary item with the free Polish Piper voice."""
import hashlib, json, re, wave
from pathlib import Path
from piper_tts import PiperVoice

ROOT=Path(__file__).resolve().parents[1]
SCRIPT=(ROOT/"script.js").read_text(encoding="utf-8")
A2=(ROOT/"a2-course.js").read_text(encoding="utf-8")
B1B2=(ROOT/"b1-b2-courses.js").read_text(encoding="utf-8")
VERBS=(ROOT/"verbs-reference.js").read_text(encoding="utf-8")
OUT=ROOT/"assets/audio"
def unescape(value):
    return json.loads('"'+value+'"')
def main():
    words=set()
    for raw in re.findall(r'A[01]V\(\s*"[^"]*"\s*,\s*"((?:\\.|[^"\\])*)"',SCRIPT):
        words.add(unescape(raw))
    pattern=r'\["((?:\\.|[^"\\])*)","(?:\\.|[^"\\])*","(?:\\.|[^"\\])*"\]'
    for source in (A2,B1B2):
        for match in re.finditer(pattern,source):
            words.add(unescape(match.group(1)))
    # Añade frases completas de lecciones, ejemplos y laboratorio para que
    # también tengan grabación Piper y no dependan de la voz del dispositivo.
    polish_pattern=r'\bpolish:"((?:\\.|[^"\\])*)"'
    for raw in re.findall(polish_pattern,SCRIPT):
        words.add(unescape(raw))
    for raw in re.findall(r'A[01]E\(\s*"((?:\\.|[^"\\])*)"',SCRIPT):
        words.add(unescape(raw))
    communication=(ROOT/"learning-communication.js").read_text(encoding="utf-8")
    for raw in re.findall(r'\bpl:"((?:\\.|[^"\\])*)"',communication):
        words.add(unescape(raw))
    # Include every verb infinitive, conjugated form and full example.
    verb_pattern = r'\{v:"((?:\\.|[^"\\])*)",m:"(?:\\.|[^"\\])*",p:\[([^\]]*)\],ex:"((?:\\.|[^"\\])*)"'
    for match in re.finditer(verb_pattern, VERBS):
        words.add(unescape(match.group(1)))
        words.add(unescape(match.group(3)))
        for raw in re.findall(r'"((?:\\.|[^"\\])*)"', match.group(2)):
            words.add(unescape(raw))
    words={w.strip() for w in words if w.strip()}
    model=ROOT/"voices"/"pl_PL-gosia-medium.onnx"
    if not model.exists():
        raise FileNotFoundError(f"Missing Piper model: {model}")
    voice=PiperVoice.load(str(model))
    OUT.mkdir(parents=True,exist_ok=True)
    manifest={}
    for text in sorted(words):
        digest=hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
        relative=f"assets/audio/vocabulary/{digest}.wav"
        target=ROOT/relative
        target.parent.mkdir(parents=True,exist_ok=True)
        if not target.exists():
            with wave.open(str(target),"wb") as wav:
                voice.synthesize_wav(text,wav)
        manifest["vocab|"+text]="./"+relative
    (OUT/"vocabulary-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Generated {len(manifest)} Piper vocabulary recordings.")
if __name__=="__main__":
    main()
