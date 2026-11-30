"""Synthesise the synthetic demo meeting as audio (multi-speaker, code-switched EN/ZH) with Kokoro.
Usage: python meeting_audio.py <scenario.json> <out.wav> [--limit N] [--lines 0,1,5] [--gap 0.6]
Each line is placed at its scripted start time, so the audio matches the scenario timeline.
--lines picks segments by index; --gap packs them back to back with that pause (seconds) instead of the
scripted timeline (used for the short "meeting -> transcription -> translation" sample).
Voices are fixed per speaker; Chinese-speaking participants use Chinese voices (English terms phonemised as English).
"""
import json, sys, numpy as np, soundfile as sf
sys.path.insert(0, __file__.rsplit("/", 1)[0])
from tts import k, en_phonemes, zh_phonemes

VOICES = {"Speaker 1": ("af_sarah", "en"), "Speaker 2": ("zm_yunxi", "zh"), "Speaker 3": ("am_adam", "en"),
          "Speaker 4": ("zf_xiaobei", "zh"), "Speaker 5": ("zf_xiaoyi", "zh"), "Speaker 6": ("am_michael", "en")}
SR = 24000

def main(path, out, limit=None, lines=None, gap=None):
    segs = json.load(open(path))["segments"]
    segs = [segs[i] for i in lines] if lines else segs[: limit or None]
    end = max(s["end_ms"] for s in segs) / 1000 + 4
    track = np.zeros(int(end * SR), dtype=np.float32)
    cursor = 0
    for s in segs:
        voice, lang = VOICES[s["speaker"]]
        ph = zh_phonemes(s["text"]) if lang == "zh" else en_phonemes(s["text"])
        a, sr = k.create(ph, voice=voice, speed=1.0, lang="zh" if lang == "zh" else "en-us", is_phonemes=True)
        if gap is not None:
            start = cursor + int((gap if cursor else 0.5) * SR)
        else:
            start = max(int(s["start_ms"] / 1000 * SR), cursor + int(0.25 * SR))  # never overlap the previous line
        if start + len(a) > len(track):
            track = np.concatenate([track, np.zeros(start + len(a) - len(track) + SR, dtype=np.float32)])
        track[start:start + len(a)] += a
        cursor = start + len(a)
        print(f"{s['speaker']:<10} {start/SR:6.1f}s {len(a)/sr:5.1f}s  {s['text'][:50]}")
    track = track[: cursor + SR]
    sf.write(out, track / max(1e-6, np.abs(track).max()) * 0.9, SR)
    print("total", round(len(track) / SR, 1), "s")

if __name__ == "__main__":
    lim = int(sys.argv[sys.argv.index("--limit") + 1]) if "--limit" in sys.argv else None
    arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
    lines = [int(x) for x in arg("--lines").split(",")] if arg("--lines") else None
    main(sys.argv[1], sys.argv[2], lim, lines, float(arg("--gap")) if arg("--gap") else None)
