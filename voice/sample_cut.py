"""Final cut of the "meeting -> Whisper transcription -> Claude translation" sample (target 30-45 s).

Inputs (all regenerable):
  media-src/recordings/sample-stt-raw.mp4 + sample-stt-markers.json   (capture/sample-stt.cjs)
  assets/app-demo/audio/meeting-amda-sample-30s.wav                    (voice/meeting_audio.py --lines 0,1,5,6,7 --gap 0.7)
  voice/out/sample-stt/*.wav                                           (voice/tts.py voice/sample-stt-lines.json voice/out/sample-stt)
Output: media-src/recordings/sample-stt.mp4

Timeline (nothing is re-ordered; only the wait for CPU Whisper is sped up, and the speed is shown on screen):
  A  intro      first frame held while Bella says the intro line
  B  meeting    real time, with the meeting audio exactly as the browser's microphone heard it
  C  wait       from the end of the audio until every line is transcribed (and translated), sped up to fit
  D  result     real time on the finished transcript, with the outro line
Usage: python voice/sample_cut.py
"""
import json, pathlib, subprocess

SITE = pathlib.Path(__file__).resolve().parent.parent
REC = SITE / "media-src/recordings"
NAR = SITE / "voice/out/sample-stt"
RAW = REC / "sample-stt-raw.mp4"
import os
# Overlay font: FONT env var, else the first that exists (Linux Inter, macOS system fonts).
FONT = next((f for f in [os.environ.get("FONT"), "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf",
             "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Helvetica.ttc",
             "/Library/Fonts/Arial.ttf"] if f and os.path.exists(f)), None)
if FONT is None:
    raise SystemExit("No overlay font found: set FONT=/path/to/font.ttf")
m = json.loads((REC / "sample-stt-markers.json").read_text())
timings = json.loads((NAR / "timings.json").read_text())
off = m.get("video_offset_s", 0)
t_audio = next(x["t"] for x in m["markers"] if x.get("audio_start")) + off
t_result = next(x["t"] for x in m["markers"] if x.get("result")) + off
t_end = m["duration_s"]
audio_s = m["meeting_audio_s"]

A = timings["stt-intro"] + 0.6
B0, B1 = t_audio, t_audio + audio_s + 0.5
C_len = max(timings["stt-mid"] + 0.4, 4.5)
speed = (t_result - B1) / C_len
D_len = min(t_end - t_result, timings["stt-outro"] + 1.2)
total = A + (B1 - B0) + C_len + D_len

ai = m["modes"]["ai"]
claude = ai.lower().startswith("claude")
badge = f"Real run · local Whisper {m['modes']['stt'].split('(')[1].split(',')[0]} on CPU · " + ("Claude translation" if claude else "translation: NOT CONNECTED (mock)")


def esc(s):
    return s.replace("\\", "\\\\").replace(":", "\\:").replace("'", "’").replace("%", "\\%")


def text(s, x, y, size=30, box="0x3a2430@0.78", enable=None):
    e = f":enable='{enable}'" if enable else ""
    return f"drawtext=fontfile={FONT}:text='{esc(s)}':x={x}:y={y}:fontsize={size}:fontcolor=white:box=1:boxcolor={box}:boxborderw=14{e}"


vf_common = ",".join([
    text(badge, 28, 24, 26),
    text("AI-generated voice", "w-tw-28", 24, 26),
])
cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    # each video piece is its own seeked input, so nothing is buffered across the concat (memory)
    "-ss", f"{max(0, B0 - 0.05):.3f}", "-t", "0.1", "-i", str(RAW),
    "-i", str(SITE / "assets/app-demo/audio/meeting-amda-sample-30s.wav"),
    "-i", str(NAR / "stt-intro.wav"), "-i", str(NAR / "stt-mid.wav"), "-i", str(NAR / "stt-outro.wav"),
    "-ss", f"{B0:.3f}", "-t", f"{B1 - B0:.3f}", "-i", str(RAW),
    "-ss", f"{B1:.3f}", "-t", f"{t_result - B1:.3f}", "-i", str(RAW),
    "-ss", f"{t_result:.3f}", "-t", f"{D_len:.3f}", "-i", str(RAW),
    "-filter_complex", ";".join([
        # video pieces
        f"[0:v]setpts=PTS-STARTPTS,trim=end_frame=1,tpad=stop_mode=clone:stop_duration={A:.3f}[va]",
        "[5:v]setpts=PTS-STARTPTS[vb]",
        f"[6:v]setpts=(PTS-STARTPTS)/{speed:.4f},fps=30,"
        + text(f"Waiting for Whisper on CPU · sped up ×{speed:.0f}", "(w-tw)/2", 92, 30, "0xa8325e@0.9") + "[vc]",
        "[7:v]setpts=PTS-STARTPTS[vd]",
        "[va][vb][vc][vd]concat=n=4:v=1:a=0,fps=30," + vf_common + ",format=yuv420p[v]",
        # audio: narration at its section starts, meeting audio during B
        f"[2:a]adelay={300}|{300}[a1]",
        f"[1:a]adelay={int(A * 1000)}|{int(A * 1000)}[am]",
        f"[3:a]adelay={int((A + B1 - B0 + 0.2) * 1000)}|{int((A + B1 - B0 + 0.2) * 1000)}[a2]",
        f"[4:a]adelay={int((A + B1 - B0 + C_len + 0.4) * 1000)}|{int((A + B1 - B0 + C_len + 0.4) * 1000)}[a3]",
        f"[a1][am][a2][a3]amix=inputs=4:normalize=0,atrim=0:{total:.3f},aformat=sample_rates=48000:channel_layouts=stereo[a]",
    ]),
    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-c:a", "aac", "-b:a", "160k",
    "-movflags", "+faststart", str(REC / "sample-stt.mp4"),
]
subprocess.run(cmd, check=True)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(REC / "sample-stt.mp4")]))
print(f"sample-stt.mp4 {dur:.1f}s (intro {A:.1f} + meeting {B1 - B0:.1f} + wait {C_len:.1f} at x{speed:.1f} + result {D_len:.1f}); AI: {ai}")
