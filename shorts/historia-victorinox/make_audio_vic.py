# Sound for the Victorinox short (Kastey): original synthesized Alpine score (Landler-style waltz, G major, accordion + zither + oom-pah bass)
# + SFX (numpy), ducked under the voice, loudness-normalised. Output: public/mix.wav (48 kHz stereo, exact length), stems in out/audio/.
import json, subprocess, os
import numpy as np
from scipy import signal

SR = 48000
DUR = 2239 / 30.0
N = int(round(DUR * SR))
rng = np.random.default_rng(21)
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
def note(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- music: Landler waltz, 3/4, 104 bpm, G - C - G - D - G - C - D - G ----------------
BPM = 104; beat = 60 / BPM; bar = 3 * beat
def pluck(freq, d=0.6, bright=0.5):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = (1 - bright * 0.5) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + bright * 0.25 * buf[i % p]
    return out * env(n, 0.002, 0.08)
def acc(freq, d, vib=0.0):
    tt = t_(d); f = freq * (1 + vib * np.sin(2 * np.pi * 5.2 * tt))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = signal.sawtooth(ph) * 0.5 + signal.sawtooth(ph * 1.006) * 0.5 + 0.35 * np.sign(np.sin(ph * 2)) + 0.25 * np.sin(ph * 3)
    return lp(x, 3200) * env(len(tt), 0.025, 0.07) * (0.85 + 0.15 * np.sin(2 * np.pi * 5.2 * tt))
roots = [43, 48, 43, 50, 43, 48, 50, 43]
chords = [[55, 59, 62], [55, 60, 64], [55, 59, 62], [54, 57, 62], [55, 59, 62], [55, 60, 64], [54, 57, 62], [55, 59, 62]]
mel = [[67, 71, 74], [72, 72, 76], [74, 71, 67], [69, 74, 69], [71, 74, 79], [76, 72, 76], [74, 69, 66], [67, 0, 0]]
cache = {}
def memo(k, f):
    if k not in cache: cache[k] = f()
    return cache[k]
music = np.zeros(N); nb = int(DUR / bar) + 1
for bi in range(nb):
    k = bi % 8; t0 = bi * bar
    # oom: plucked bass on beat 1; pah-pah: short accordion chords on beats 2 and 3
    r = memo(("b", roots[k]), lambda: pluck(note(roots[k]), 0.5, 0.35)); place(music, r, t0, 0.85)
    for s in (1, 2):
        ch = sum(memo(("c", m, s), lambda m=m: acc(note(m), 0.2)) for m in chords[k])
        place(music, ch, t0 + s * beat, 0.11)
    # melody (accordion with light vibrato), from bar 2 on; intro = oom-pah only
    if bi >= 2:
        for s, m in enumerate(mel[k]):
            if m: place(music, memo(("m", m), lambda m=m: acc(note(m), beat * 0.92, 0.006)), t0 + s * beat, 0.24)
    # zither tinkle: arpeggio an octave above on alternate bars
    if bi >= 6 and bi % 2 == 1:
        for s, m in enumerate(chords[k]): place(music, memo(("z", m), lambda m=m: pluck(note(m + 24), 0.4, 0.7)), t0 + s * beat + beat / 2, 0.2)
music = lp(music, 8000)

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



def tick(f=1800): tt = t_(0.06); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)
def stamp():
    x = thud(); p = pop(); x[:len(p)] += 0.6 * p; return x
def sweep(f0, f1, d):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.005, 0.15)
def err(): return np.concatenate([beep(880, 0.14), np.zeros(int(0.04 * SR)), beep(660, 0.2)])
def rumble(d):
    x = lp(noise(d), 160) * 1.2 + 0.3 * lp(signal.sawtooth(2 * np.pi * 38 * t_(d)), 200)
    return x * env(len(x), 0.4, 0.5)
def clack(): x = noise(0.05); return bp(x, 900, 3500) * np.exp(-np.arange(len(x)) / 500) * 0.9
def horn(d=0.8):
    tt = t_(d); return (np.sin(2 * np.pi * 415 * tt) + 0.8 * np.sin(2 * np.pi * 311 * tt)) * 0.3 * env(len(tt), 0.03, 0.2)
def alarm(d=0.6):
    tt = t_(d); f = np.where((tt * 6).astype(int) % 2 == 0, 880, 660); return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 * env(len(tt), 0.01, 0.05)
def pass_by(d=2.4):
    tt = t_(d); x = lp(noise(d), 1200) * 0.7 + 0.2 * lp(signal.sawtooth(2 * np.pi * 70 * tt), 400)
    return x * np.exp(-((tt - d / 2) / (d / 4)) ** 2)


CUTS_S = [5.44, 10.9, 17.71, 22.54, 31.17, 39.42, 44.34, 50.58, 55.92, 60.72, 65.62, 70.06]
for c in CUTS_S: place(sfx, whoosh(0.5, 400, 3000), c - 0.25, 0.22)
CARDS = [0.0, 2.18, 8.3, 10.0, 11.0, 14.5, 16.2, 19.55, 21.4, 24.3, 26.3, 28.0, 33.05, 37.0, 38.35, 40.4, 41.7, 45.95, 47.05, 47.75, 49.4, 50.7, 52.2, 54.0, 55.1, 57.8, 61.3, 62.45, 63.6, 72.6]
YEARS = [6.0, 17.9, 22.8, 31.5, 39.6, 44.5, 56.1, 60.85, 65.8]
for i, c in enumerate(CARDS): place(sfx, pop(), c, 0.42 if i % 2 else 0.5)
for y in YEARS: place(sfx, stamp(), y, 0.55)
place(sfx, ding(1568, 0.6), 2.2, 0.28)            # museum frame
place(sfx, ding(1320, 0.5), 11.0, 0.28)           # heart
place(sfx, err(), 16.3, 0.3)                      # suitcase crossed
place(sfx, ding(1760, 0.4), 19.6, 0.28)           # army shield
for k in range(3): place(sfx, ding(1100 - 140 * k, 0.4), 29.85 + k * 0.18, 0.3)  # coins falling
place(sfx, ding(1568, 0.5), 33.1, 0.3); place(sfx, stamp(), 33.9, 0.5)   # patent seal
place(sfx, err(), 35.65, 0.3)                     # army does not adopt it
place(sfx, sweep(300, 1600, 1.1), 37.0, 0.3); place(sfx, ding(1760, 0.5), 38.4, 0.3)   # sales rise, lifebuoy
place(sfx, thud(), 40.45, 0.5)                    # mother dies (soft)
place(sfx, ding(1568, 0.7), 41.75, 0.3)           # VICTORIA
place(sfx, ding(2093, 0.5), 46.0, 0.3)            # drop
place(sfx, ding(1760, 0.6), 49.45, 0.3); place(sfx, stamp(), 49.45, 0.5)   # VICTORINOX
place(sfx, thud(), 61.35, 0.55)                   # handshake
for k in range(14): place(sfx, tick(1700 + 40 * k), 67.6 + k * 0.085, 0.3)  # counter
place(sfx, ding(2349, 0.8), 68.9, 0.35)
place(sfx, ding(1320, 0.8), 72.65, 0.3)
sfx = np.clip(sfx, -1, 1)
from scipy.io import wavfile
_, v = wavfile.read("voice/voice.wav"); v = v.astype(np.float64) / 32768.0
if v.ndim > 1: v = v.mean(axis=1)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
envv = np.sqrt(np.maximum(lp(voice ** 2, 6), 0))
duck = 1 - 0.55 * np.clip(envv / (np.percentile(envv, 90) + 1e-9), 0, 1)
duck = lp(duck, 4)
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
music_m = music / rms(music) * rms(voice) * 10 ** (-16 / 20) * duck
sfx_m = sfx / (np.max(np.abs(sfx)) + 1e-9) * np.max(np.abs(voice)) * 10 ** (-6 / 20)
mix = voice + music_m + sfx_m
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.9
e = int(0.03 * SR); mix[:e] *= np.linspace(0, 1, e); mix[-e:] *= np.linspace(1, 0, e)
for name, x in (("music", music_m), ("sfx", sfx_m), ("mix_pre", mix)):
    wavfile.write(f"out/audio/{name}.wav", SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "out/audio/mix_pre.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",
                "-ac", "2", "-t", f"{DUR:.4f}", "public/mix.wav"], check=True)
print("ok", DUR)
