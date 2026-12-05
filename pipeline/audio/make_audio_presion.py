# Sound for the presión short: original synthesized score + SFX (numpy), ducked under the voice, loudness-normalised.
# Output: public/mix.wav (48 kHz stereo, exact length), stems in out/audio/.
import json, subprocess, os
import numpy as np
from scipy import signal

SR = 48000
DUR = 1392 / 30.0
N = int(round(DUR * SR))
rng = np.random.default_rng(11)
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
BPM = 96; beat = 60 / BPM
def pluck(freq, d=0.6, bright=0.5):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = (1 - bright * 0.5) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + bright * 0.25 * buf[i % p]
    return out * env(n, 0.002, 0.08)
def note(m): return 440 * 2 ** ((m - 69) / 12)
chords = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]
bass = [38, 35, 31, 33]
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


# sound effects on the final voice timeline (the presión short has no warp)
def tick(f=1800): tt = t_(0.06); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)
def stamp():
    x = thud(); p = pop(); x[:len(p)] += 0.6 * p; return x
CUTS = [3.8, 6.6, 9.25, 12.15, 16.0, 19.85, 26.95, 31.3, 34.6, 38.6, 41.3, 43.3]
for c in CUTS: place(sfx, whoosh(0.5, 400, 3000), c - 0.25, 0.22)
# hook: gauge pops, needle sweeps (ticks), cross stamps on "no"
place(sfx, pop(), 0.25, 0.5)
for k in range(4): place(sfx, tick(1600 + 150 * k), 0.6 + k * 0.25, 0.3)
place(sfx, stamp(), 2.08, 0.7)
# winter: snow pop, air escaping
place(sfx, pop(), 4.0, 0.45); place(sfx, ding(2349, 0.4), 4.05, 0.18)
place(sfx, hiss(1.1), 5.33, 0.55)
# three steps pop in
for i in range(3): place(sfx, pop(), 7.84 + i * 0.14, 0.5)
for t0 in (9.4, 16.08, 19.97): place(sfx, ding(1175, 0.35), t0, 0.3)
# step 1: gauge, cross on "máxima", door opens, sticker tick
place(sfx, pop(), 10.2, 0.45); place(sfx, stamp(), 11.36, 0.7)
place(sfx, click(), 12.22, 0.7); place(sfx, whoosh(0.5, 200, 1200), 12.3, 0.25)
place(sfx, ding(1568, 0.5) + ding(2093, 0.5), 13.2, 0.35)
# step 2: clock, ticking for the three hours, tick
place(sfx, pop(), 17.2, 0.45)
for k in range(6): place(sfx, tick(1900), 18.2 + k * 0.16, 0.35)
place(sfx, ding(1568, 0.5) + ding(2093, 0.5), 19.12, 0.35)
# step 3: thermometer drops, air hiss, nail crossed
place(sfx, pop(), 21.36, 0.45)
place(sfx, whoosh(0.9, 300, 2500)[::-1].copy(), 22.6, 0.3)
place(sfx, hiss(1.0), 23.73, 0.45)
place(sfx, pop(), 25.64, 0.45); place(sfx, stamp(), 25.94, 0.6)
# costs: worn edges thud, pump + up arrow
place(sfx, thud(), 29.24, 0.6); place(sfx, pop(), 29.24, 0.4)
place(sfx, pop(), 30.4, 0.45); place(sfx, ding(988, 0.45), 30.76, 0.3)
# habit: calendar, suitcase
place(sfx, pop(), 31.44, 0.45); place(sfx, pop(), 33.72, 0.45)
# comment bubble, paper plane, follow badge, loop gauge
place(sfx, pop(), 34.75, 0.5)
place(sfx, whoosh(0.9, 500, 4000), 39.26, 0.4); place(sfx, pop(), 40.6, 0.6); place(sfx, ding(1320, 0.4), 40.62, 0.3)
place(sfx, pop(), 41.4, 0.5); place(sfx, ding(1760, 0.5), 41.47, 0.25)
place(sfx, pop(), 44.55, 0.4)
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
