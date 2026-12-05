# Speeds the raw take up (atempo), inserts the quiz pauses and writes voice.wav + words.json with mapped times.
import json, subprocess, sys
TEMPO = 1.0
PAUSE = 1.5
CUTS = [11.20, 15.20, 21.72, 27.80]   # raw-time cut points: after "pasa?", "este?", "este?", "va..."
TAIL = 0.8
raw = json.load(open("words_raw.json"))
words = raw["words"] if isinstance(raw, dict) else raw
words = [w for w in words if w.get("type", "word") == "word"]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "diego.mp3", "-af", f"atempo={TEMPO}", "-ar", "48000", "-ac", "1", "fast.wav"], check=True)
segs, prev = [], 0.0
for c in CUTS + [None]:
    a, b = prev / TEMPO, (c / TEMPO if c else None)
    segs.append((a, b)); prev = c if c else 0
parts = []
for i, (a, b) in enumerate(segs):
    out = f"seg{i}.wav"
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", "fast.wav", "-ss", f"{a:.4f}"] + (["-to", f"{b:.4f}"] if b else []) + [out]
    subprocess.run(cmd, check=True); parts.append(out)
    sil = f"sil{i}.wav"
    dur = PAUSE if b else TAIL
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=mono", "-t", f"{dur}", sil], check=True); parts.append(sil)
open("list.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-c:a", "pcm_s16le", "voice.wav"], check=True)
def mapt(t):
    shift = sum(PAUSE for c in CUTS if t >= c)
    return round(t / TEMPO + shift, 3)
out = [{"text": w["text"], "start": mapt(w["start"]), "end": mapt(w["end"])} for w in words]
json.dump({"words": out}, open("words.json", "w"), ensure_ascii=False, indent=0)
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "voice.wav"], capture_output=True, text=True).stdout)
print("voice.wav", dur)
for w in out: print(f'{w["start"]:6.2f} {w["end"]:6.2f} {w["text"]}')
