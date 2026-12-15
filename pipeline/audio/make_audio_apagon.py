# Sound for the apagón short (Kastey - Supervivencia y Prepper): original synthesized score + SFX (numpy), ducked under the voice, loudness-normalised.
# Output: public/mix.wav (48 kHz stereo, exact length), stems in out/audio/.
import json, subprocess, os
import numpy as np
from scipy import signal

SR = 48000
DUR = 1744 / 30.0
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

# ---------------- music: tense pluck groove, 96 bpm, Am - F - C - E, original ----------------
BPM = 96; beat = 60 / BPM
def pluck(freq, d=0.6, bright=0.5):
    n = int(d * SR); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = (1 - bright * 0.5) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + bright * 0.25 * buf[i % p]
    return out * env(n, 0.002, 0.08)
def note(m): return 440 * 2 ** ((m - 69) / 12)
chords = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [56, 59, 64]]
bass = [33, 29, 36, 28]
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


# sound effects on the final voice timeline (no warp)
def tick(f=1800): tt = t_(0.06); return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)
def stamp():
    x = thud(); p = pop(); x[:len(p)] += 0.6 * p; return x
def sweep(f0, f1, d):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.005, 0.15)
def err(): return np.concatenate([beep(880, 0.14), np.zeros(int(0.04 * SR)), beep(660, 0.2)])
def static(d): x = noise(d); return bp(x, 800, 5000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 7 * t_(d)))) * env(int(d * SR), 0.02, 0.2) * 0.5
CUTS = [5.8, 11.55, 17.2, 23.25, 27.85, 32.9, 37.25, 42.5, 46.15, 49.2, 51.6, 54.3, 56.3]
for c in CUTS: place(sfx, whoosh(0.5, 400, 3000), c - 0.25, 0.22)
# hook: street hum, pedestrian-crossing ticks until the power dies on "luz"
place(sfx, lp(noise(4.4), 400) * env(int(4.4 * SR), 0.3, 0.05), 0.0, 0.35)
place(sfx, car_pass(2.6), 0.6, 0.35)
for k in range(int(4.29 / 0.5)): place(sfx, tick(2200), 0.15 + k * 0.5, 0.35)
place(sfx, sweep(900, 50, 1.0), 4.29, 0.8); place(sfx, thud(), 4.29, 0.8); place(sfx, click(), 4.35, 0.6); place(sfx, click(), 4.5, 0.4)
place(sfx, pop(), 6.64, 0.45)
for k in range(5): place(sfx, tick(1900), 6.9 + k * 0.2, 0.3)
for i in range(3): place(sfx, pop(), 8.21 + i * 0.14, 0.5)
place(sfx, stamp(), 10.46, 0.7)
# no signal, card refused
place(sfx, pop(), 14.47, 0.45); place(sfx, err(), 14.6, 0.35)
place(sfx, stamp(), 15.43, 0.6); place(sfx, err(), 15.5, 0.35)
# the three questions: bubble pops, countdown ticks, answer ding
for q, c0, c1 in ((17.29, 21.7, 23.33), (27.9, 31.4, 32.94), (37.3, 41.0, 42.56)):
    place(sfx, pop(), q, 0.5); place(sfx, ding(1175, 0.35), q + 0.05, 0.25)
    k = 0
    while c0 + k * 0.33 < c1 - 0.1: place(sfx, tick(2000 + 100 * (k % 2)), c0 + k * 0.33, 0.4); k += 1
    place(sfx, ding(1568, 0.5) + ding(2093, 0.5), c1, 0.4)
# water: 12 bottles pop in
for i in range(12): place(sfx, pop(), 25.72 + i * 0.09, 0.25 + 0.01 * i)
# radio: static then a chime when "muchos" listen
place(sfx, static(1.2), 33.3, 0.35); place(sfx, ding(1320, 0.4), 35.12, 0.25)
# freezer
place(sfx, pop(), 43.99, 0.45); place(sfx, ding(2349, 0.4), 44.05, 0.2)
# cash: pop, ka-ching on "efectivo"
place(sfx, pop(), 47.99, 0.5); place(sfx, ding(2637, 0.5) + ding(3136, 0.5) + 0.3 * np.pad(hp(noise(0.3), 4000) * env(int(0.3 * SR), 0.001, 0.25), (0, int(0.2 * SR))), 48.34, 0.45)
# comment, paper plane, torch click, follow badge
place(sfx, pop(), 49.27, 0.5)
place(sfx, whoosh(0.9, 500, 4000), 52.18, 0.4); place(sfx, pop(), 53.97, 0.6)
place(sfx, click(), 53.2, 0.8); place(sfx, pop(), 53.25, 0.35)
place(sfx, pop(), 54.49, 0.5); place(sfx, ding(1760, 0.5), 54.56, 0.25)
# loop: the power comes back (traffic light on)
place(sfx, sweep(60, 700, 0.6), 56.2, 0.5); place(sfx, click(), 56.3, 0.6)
for k in range(4): place(sfx, tick(2200), 56.6 + k * 0.5, 0.3)
# the music drops out when the power dies and comes back on the first question cut
gate = np.ones(N); a, b = int(4.29 * SR), int(5.8 * SR); gate[a:b] = 0.0
ramp = int(0.4 * SR); gate[b:b + ramp] = np.linspace(0, 1, ramp)
music = music * lp(gate, 30)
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
