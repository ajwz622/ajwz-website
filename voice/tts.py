"""Synthetic narration with Kokoro-82M (Apache-2.0 model and voices), run locally via kokoro-onnx.
Usage: python tts.py <lines.json> <out_dir>
lines.json: [{"id": "...", "lang": "en"|"zh", "voice": "af_heart", "speed": 1.0, "text": "..."}]
Writes <id>.wav per line plus timings.json (duration of each line) for subtitle/timeline sync.
Chinese text: Latin terms (Jira, Confluence, Zhen...) are phonemised as English, the rest with misaki zh G2P.
"""
import json, re, sys, pathlib
import soundfile as sf
import numpy as np
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent
# Kokoro model files (kokoro-v1.0.onnx, voices-v1.0.bin). Set KOKORO_DIR, or put them in ../tools/tts next to
# the repositories (the Mac layout in MAC_SETUP.md); /home/user/tts is the old cloud location.
import os
_CANDIDATES = [os.environ.get("KOKORO_DIR"), ROOT.parent.parent / "tools/tts", "/home/user/tts"]
MODEL = next((pathlib.Path(p) for p in _CANDIDATES if p and (pathlib.Path(p) / "kokoro-v1.0.onnx").exists()), None)
if MODEL is None:
    sys.exit("Kokoro model not found: set KOKORO_DIR to the folder holding kokoro-v1.0.onnx and voices-v1.0.bin (see MAC_SETUP.md)")
k = Kokoro(str(MODEL / "kokoro-v1.0.onnx"), str(MODEL / "voices-v1.0.bin"))
_zh = None

# Pronunciation fixes (applied to text before synthesis).
EN_FIX = {"Zhen Jia": "Jen Jia", "Zhen": "Jen", "LifeByte": "Life Byte", "TMGM": "T M G M", "XGIMI": "X GIMI", "STAR X": "Star X", "PSM": "P S M", "CRM": "C R M", "UAT": "U A T", "Codex": "Codex"}

def en_phonemes(text):
    for a, b in EN_FIX.items():
        text = text.replace(a, b)
    return k.tokenizer.phonemize(text, "en-us")

def zh_phonemes(text):
    global _zh
    if _zh is None:
        from misaki import zh
        _zh = zh.ZHG2P()
    out = []
    for part in re.split(r"([A-Za-z][A-Za-z0-9 .\-&]*[A-Za-z0-9])", text):
        if not part.strip():
            continue
        if re.match(r"[A-Za-z]", part):
            out.append(" " + en_phonemes(part) + " ")
        else:
            r = _zh(part)
            out.append(r[0] if isinstance(r, tuple) else r)
    return "".join(out)

def voice_of(spec):
    """'af_heart' or a blend like 'af_heart:0.6+af_nova:0.4' (weighted average of style vectors)."""
    if "+" not in spec:
        return spec
    parts = [p.split(":") for p in spec.split("+")]
    return sum(k.get_voice_style(n) * float(w) for n, w in parts)

def main(lines_path, out_dir):
    out = pathlib.Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    timings = {}
    for line in json.loads(pathlib.Path(lines_path).read_text()):
        ph = zh_phonemes(line["text"]) if line["lang"] == "zh" else en_phonemes(line["text"])
        audio, sr = k.create(ph, voice=voice_of(line["voice"]), speed=line.get("speed", 1.0), lang="en-us" if line["lang"] == "en" else "zh", is_phonemes=True)
        pad = np.zeros(int(sr * line.get("pause_after", 0.35)), dtype=audio.dtype)
        audio = np.concatenate([audio, pad])
        sf.write(out / f"{line['id']}.wav", audio, sr)
        timings[line["id"]] = round(len(audio) / sr, 3)
        print(line["id"], timings[line["id"]])
    (out / "timings.json").write_text(json.dumps(timings, indent=2))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
