# Sound for the Asturias short (Rinconeros): original synthesized Celtic-Asturian score (muneira-style 6/8, D mixolydian: gaita + drones + tambor)
# + SFX (numpy), ducked under the voice, loudness-normalised. Output: public/mix.wav (48 kHz stereo, exact length), stems in out/audio/.
import json, subprocess, os
import numpy as np
from scipy import signal

SR = 48000
DUR = 1927 / 30.0
N = int(round(DUR * SR))
rng = np.random.default_rng(33)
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

# ---------------- music: muneira-style 6/8, 118 bpm dotted-quarter pulse, D mixolydian (gaita + two drones + tambor) ----------------
BPM = 118; beat = 60 / BPM; bar = 2 * beat
def gaita(freq, d):
    tt = t_(d); f = freq * (1 + 0.004 * np.sin(2 * np.pi * 5.0 * tt))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = signal.square(ph, 0.35) * 0.55 + signal.sawtooth(ph) * 0.35 + 0.3 * np.sin(ph * 3)
    x = bp(x, 300, 2600) + 0.25 * lp(x, 400)
    return x * env(len(tt), 0.012, 0.05)
def drone(freq, d):
    tt = t_(d); ph = 2 * np.pi * freq * tt
    x = signal.sawtooth(ph) * 0.5 + 0.4 * np.sin(ph) + 0.2 * np.sin(2 * ph)
    return lp(x, 700) * env(len(tt), 0.3, 0.3)
def drum(g=1.0):
    tt = t_(0.18); return (np.sin(2 * np.pi * (95 * np.exp(-tt * 14) + 60) * tt) * np.exp(-tt * 22) + 0.25 * hp(noise(0.18), 1500) * np.exp(-tt * 40)) * g
def jingle():
    x = noise(0.12); return bp(x, 5000, 9000) * np.exp(-np.arange(len(x)) / 500) * 0.5
D = 62  # D4 = 62
phrases = [  # eight bars of 6 eighth-notes (0 = rest), scale degrees as semitone offsets over D
    [7, 9, 10, 9, 7, 5], [4, 5, 7, 5, 4, 2], [7, 9, 10, 12, 10, 9], [7, 5, 4, 2, 0, 0],
    [9, 10, 12, 14, 12, 10], [9, 7, 9, 10, 9, 7], [5, 7, 9, 7, 5, 4], [2, 4, 5, 4, 2, 0],
]
music = np.zeros(N); nb = int(DUR / bar) + 1
place(music, drone(note(D - 24), DUR), 0, 0.55); place(music, drone(note(D - 17), DUR), 0, 0.35)
cache = {}
for bi in range(nb):
    t0 = bi * bar
    if bi % 2 == 0: place(music, drum(0.9), t0, 0.5)
    place(music, drum(0.5), t0 + beat, 0.35)
    for k in range(6):
        if bi % 2 == 1: place(music, jingle(), t0 + k * beat / 3, 0.10)
    if bi >= 2:
        for k, m in enumerate(phrases[bi % 8]):
            if (bi % 8) == 3 and k >= 4: continue
            key = (D + m, 0.3)
            if key not in cache: cache[key] = gaita(note(D + m), beat / 3 * 0.95)
            place(music, cache[key], t0 + k * beat / 3, 0.30)
music = lp(music, 7500)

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


CUTS_S = [4.54, 8.24, 14.74, 24.96, 34.5, 40.98, 47.62, 55.86, 58.42]
for c in CUTS_S: place(sfx, whoosh(0.5, 400, 3000), c - 0.25, 0.22)
CARDS = [0.3, 2.6, 4.6, 6.3, 8.4, 10.2, 11.9, 13.0, 14.8, 16.8, 20.9, 23.0, 25.0, 27.0, 29.5, 31.3, 33.3, 34.6, 36.3, 38.3, 41.1, 42.9, 45.1, 47.7, 49.4, 53.4, 56.1, 59.9, 60.5]
for i, c in enumerate(CARDS): place(sfx, pop(), c, 0.42 if i % 2 else 0.5)
for c in (4.6, 14.8, 25.0, 34.6, 41.1, 47.7): place(sfx, stamp(), c, 0.45)       # numbered place banners
for c in (2.6, 13.0, 38.3, 49.4): place(sfx, ding(1568, 0.6), c, 0.28)
place(sfx, err(), 23.0, 0.3)                      # warning: check open sections
place(sfx, hiss(0.9), 31.3, 0.3)                  # sea water seeping under
for k in range(6): place(sfx, tick(1700 + 60 * k), 54.3 + k * 0.1, 0.25)       # cider pouring
place(sfx, ding(2093, 0.5), 54.9, 0.3)
place(sfx, stamp(), 61.6, 0.55); place(sfx, ding(2349, 0.8), 61.65, 0.35)       # subscribe pressed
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
