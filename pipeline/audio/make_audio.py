# Sound for the smoke short: original synthesized score + SFX (numpy), ducked under the voice, loudness-normalised.
# Output: public/mix.wav (48 kHz stereo, exact length), stems in out/audio/.
import json, subprocess, os
import numpy as np
from scipy import signal

SR = 48000
DUR = 1476 / 30.0
N = int(round(DUR * SR))
rng = np.random.default_rng(7)
os.makedirs("out/audio", exist_ok=True)

def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def place(buf, x, t, g=1.0):
    i = int(t * SR); a, b = max(0, i), min(len(buf), i + len(x))
    if b > a: buf[a:b] += g * x[a - i:b - i]
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "high", fs=SR, output="sos"), x)
def bp(x, f0, f1, o=2): return signal.sosfilt(signal.butter(o, [f0, f1], "band", fs=SR, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))

# ---------------- music: light pluck groove, 104 bpm, C - Am - F - G, original ----------------
BPM = 104; beat = 60 / BPM
def pluck(freq, d=0.6, bright=0.5):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = (1 - bright * 0.5) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + bright * 0.25 * buf[i % p]
    return out * env(n, 0.002, 0.08)
def note(m): return 440 * 2 ** ((m - 69) / 12)
chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
bass = [36, 33, 29, 31]
music = np.zeros(N)
cache = {}
def pl(m, d, b):
    k = (m, d, b)
    if k not in cache: cache[k] = pluck(note(m), d, b)
    return cache[k]
bar = 4 * beat; nb = int(DUR / bar) + 1
for bi in range(nb):
    c = chords[bi % 4]; t0 = bi * bar
    for s in range(8):  # eighth-note arpeggio
        m = c[[0, 1, 2, 1, 0, 2, 1, 2][s]] + 12
        place(music, pl(m, 0.5, 0.6), t0 + s * beat / 2, 0.22 if s % 2 == 0 else 0.15)
    for s in (0, 2.5):
        tb = t_(0.45); b = np.sin(2 * np.pi * note(bass[bi % 4]) * tb) * env(len(tb), 0.005, 0.2)
        place(music, b + 0.3 * np.sin(4 * np.pi * note(bass[bi % 4]) * tb) * env(len(tb), 0.005, 0.2), t0 + s * beat, 0.5)
    for s in range(8):  # soft shaker
        h = hp(noise(0.05), 6000) * env(int(0.05 * SR), 0.001, 0.04)
        place(music, h, t0 + s * beat / 2, 0.05 if s % 2 else 0.03)
music = lp(music, 7000)

# ---------------- sfx ----------------
sfx = np.zeros(N)
def ding(f=1320, d=0.5):
    tt = t_(d); return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.76 * f * tt)) * np.exp(-tt * 7)
def beep(f=2000, d=0.12):
    tt = t_(d); return np.sign(np.sin(2 * np.pi * f * tt)) * 0.3 * env(len(tt), 0.003, 0.02)
def whoosh(d=0.6, f0=300, f1=2500):
    x = noise(d); e = np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2
    return bp(x, f0, f1) * e * 0.7
def hiss(d=0.6): x = noise(d); return hp(x, 3000) * env(len(x), 0.02, 0.25) * 0.5
def click(): x = noise(0.02); return hp(x, 2000) * np.exp(-np.arange(len(x)) / 80) * 0.8
def pop(): tt = t_(0.12); f = 600 * np.exp(-tt * 18) + 200; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)
def thud(): tt = t_(0.35); return np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 12) + 0.3 * lp(noise(0.35), 300) * np.exp(-tt * 15)
def engine(d=1.8):
    tt = t_(d); crank = np.sin(2 * np.pi * 14 * tt) > 0.3
    f = 38 + 10 * np.clip((tt - 0.6) / 0.4, 0, 1)
    tone = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.5
    x = lp(tone + 0.4 * noise(d), 500) * np.where(tt < 0.6, crank * 0.6, 1.0) * env(len(tt), 0.01, 0.4)
    return x * 0.8
def compressor(d):
    tt = t_(d); x = signal.sawtooth(2 * np.pi * 95 * tt) * 0.35 + 0.15 * signal.square(2 * np.pi * 47.5 * tt)
    return lp(x, 1200) * env(len(tt), 0.05, 0.15) * (1 + 0.15 * np.sin(2 * np.pi * 9 * tt))
def car_pass(d=2.4):
    tt = t_(d); x = lp(noise(d), 800) * 0.6 + 0.3 * signal.sawtooth(2 * np.pi * (60 + 8 * np.tanh((tt - d / 2) * 3)) * tt)
    return x * np.exp(-((tt - d / 2) / (d / 4)) ** 2)


# every sound effect is authored on the animation's timeline: map it to the final voice's timeline (voice/warp.json)
_w = json.load(open("voice/warp.json"))
def M(t): return float(np.interp(t, _w["old"], _w["new"]))
_place = place
def place(buf, x, t, g=1.0): _place(buf, x, M(t) if buf is sfx else t, g)
CUTS = [3.3, 8.8, 14.35, 20.25, 29.4, 36.2, 37.55, 40.6, 44.7, 46.7]
for c in CUTS: place(sfx, whoosh(0.5, 400, 3000), c - 0.25, 0.22)
def tick(f=1800): tt = t_(0.06); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)
def buzz(): tt = t_(0.35); return signal.square(2 * np.pi * 140 * tt) * 0.25 * env(len(tt), 0.005, 0.08)
def rumble(d):
    tt = t_(d); x = lp(noise(d), 180) * 0.8 + 0.35 * np.sin(2 * np.pi * 42 * tt) * (1 + 0.3 * np.sin(2 * np.pi * 9 * tt))
    return x * env(len(tt), 0.05, 0.05)
def pff(): x = noise(0.18); return bp(x, 250, 1400) * np.exp(-np.arange(len(x)) / (0.05 * SR)) * 0.6
# engine idle + one soft puff per smoke puff (every 10 frames) in the smoke shots
for a, b in ((0, 3.3), (8.8, 14.35), (14.35, 20.25), (20.25, 28.75), (29.4, 37.55), (40.6, 44.7), (46.7, DUR)):
    place(sfx, rumble(b - a), a, 0.22 if a != 40.6 else 0.12)
    k = int(np.ceil(a * 3))
    while k / 3 < b - 0.05: place(sfx, pff(), k / 3, 0.25); k += 1
# four colours pop in
for i in range(4): place(sfx, pop(), 3.56 + i * 0.16, 0.5)
# quiz rounds: bubble pop, 3 clock ticks across the 1.5 s pause, reveal
rounds = [(10.15, 10.9, 12.41, "bad"), (15.25, 15.96, 17.64, "bad"), (23.29, 24.08, 25.96, "ok"), (30.32, 31.7, 33.73, "bad")]
for q, cd, rv, kind in rounds:
    place(sfx, pop(), q, 0.5)
    for k in range(3): place(sfx, tick(1900 if k < 2 else 2300), cd + 0.1 + k * 0.5, 0.45)
    if kind == "ok": place(sfx, ding(1568, 0.5) + ding(2093, 0.5), rv, 0.35)
    else: place(sfx, ding(988, 0.45), rv, 0.35)
for tt in (8.15, 19.64, 33.73): place(sfx, thud(), tt - 0.03, 0.6)
place(sfx, buzz(), 19.64, 0.25); place(sfx, buzz(), 33.98, 0.25)
place(sfx, engine(1.4), 36.25, 0.5)                                  # off to the garage
place(sfx, pop(), 37.61, 0.5)                                        # comment bubble
place(sfx, whoosh(0.9, 500, 4000), 43.43, 0.4); place(sfx, pop(), 44.28, 0.6); place(sfx, ding(1320, 0.4), 44.3, 0.3)  # paper plane
place(sfx, pop(), 44.78, 0.5); place(sfx, ding(1760, 0.5), 44.85, 0.25)   # follow badge
place(sfx, pop(), 47.78, 0.4)                                        # loop hint
sfx = np.clip(sfx, -1, 1)

from scipy.io import wavfile
_, v = wavfile.read("voice/voice.wav"); v = v.astype(np.float64) / 32768.0
if v.ndim > 1: v = v.mean(axis=1)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
envv = np.sqrt(np.maximum(lp(voice ** 2, 6), 0))
duck = 1 - 0.55 * np.clip(envv / (np.percentile(envv, 90) + 1e-9), 0, 1)
duck = lp(duck, 4)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
music_m = music / rms(music) * rms(voice) * 10 ** (-17 / 20) * duck
sfx_m = sfx / (np.max(np.abs(sfx)) + 1e-9) * np.max(np.abs(voice)) * 10 ** (-6 / 20)
mix = voice + music_m + sfx_m
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.9
e = int(0.03 * SR); mix[:e] *= np.linspace(0, 1, e); mix[-e:] *= np.linspace(1, 0, e)   # loop-friendly: no long fade
for name, x in (("music", music_m), ("sfx", sfx_m), ("mix_pre", mix)):
    wavfile.write(f"out/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "out/audio/mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",
                "-ac", "2", "-t", f"{DUR:.4f}", "public/mix.wav"], check=True)
print("ok", DUR)
