# Sound for the tren short (Kastey - Supervivencia y Prepper): original synthesized score + SFX (numpy), ducked under the voice, loudness-normalised.
# Output: public/mix.wav (48 kHz stereo, exact length), stems in out/audio/.
import json, subprocess, os
import numpy as np
from scipy import signal

W = {"hoy": 0.59, "ave": 0.97, "andalucia": 1.34, "reabrio": 3.48, "diecisiete": 4.04, "cincuenta": 5.53, "urda": 7.3, "otro": 9.04, "adamuz": 9.7, "cambiado": 10.61, "adif": 11.48, "via": 12.35, "electrif": 12.9, "senales": 13.91, "quince": 15.03, "velocidad": 16.0, "revision": 17.25, "frenado": 18.92, "protocolo": 20.24, "falla": 21.39, "ojo": 22.19, "renfe": 22.82, "acepto": 23.34, "accidente": 24.84, "avisó": 25.74, "anomalias": 26.23, "linea": 27.48, "adif2": 28.17, "garantias": 29.91, "seguridad": 30.4, "sesenta": 32.0, "trenes": 33.04, "viene": 34.12, "comite": 34.99, "auditar": 36.17, "madrid": 37.56, "sinfechas": 38.75, "presupuesto": 39.62, "gobierno": 40.63, "maquinista": 42.23, "parar": 43.13, "riesgo": 44.21, "pp": 45.36, "auditoria": 46.12, "seguridad2": 47.44, "obras": 48.52, "feijoo": 49.53, "bajar": 50.64, "bajare": 51.69, "vox": 52.52, "auditar2": 53.5, "psoe": 54.33, "diecinueve": 55.03, "treinta": 56.84, "todavia": 57.74, "nuevo": 58.4, "enero": 60.49, "promesas": 62.16, "tu": 63.93, "subirias": 64.35}
SR = 48000
DUR = 1964 / 30.0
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

# ---------------- music: tense pluck groove, 96 bpm, Am - F - C - E (tren), original ----------------
BPM = 100; beat = 60 / BPM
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

CUTS = [2.3, 8.0, 10.44, 16.84, 22.03, 28.17, 33.81, 40.49, 45.22, 52.52, 57.58, 63.1]
for c in CUTS: place(sfx, whoosh(0.5, 400, 3000), c - 0.25, 0.22)
# hook: station ambience, a train passing before the question, bubble pop
place(sfx, rumble(2.3), 0.0, 0.25); place(sfx, pop(), 0.12, 0.5)
# 2: reopening, calendar pop, "50" stamp
place(sfx, pop(), W["diecisiete"] - 0.2, 0.5); place(sfx, stamp(), W["cincuenta"], 0.6)
for k in range(5): place(sfx, tick(1900), W["cincuenta"] + 0.5 + k * 0.28, 0.25)
# 3: second accident: heavy hit + alarm
place(sfx, thud(), W["adamuz"], 0.85); place(sfx, alarm(0.6), W["adamuz"] + 0.05, 0.35)
# 4: changes: wrench clacks, speed sign stamp
place(sfx, pop(), W["adif"], 0.45)
for k in range(4): place(sfx, clack(), W["adif"] + 0.3 + k * 0.45, 0.45)
place(sfx, stamp(), W["quince"], 0.6)
# 5: review: magnifier pop, shield ding
place(sfx, pop(), W["revision"], 0.5); place(sfx, ding(1568, 0.5), W["protocolo"], 0.35)
# 6: tick, then warning
place(sfx, pop(), W["renfe"], 0.5); place(sfx, ding(1760, 0.4), W["renfe"] + 0.03, 0.25)
place(sfx, thud(), W["ojo"], 0.7); place(sfx, err(), W["avisó"], 0.4)
# 7: shield, 60% fills
place(sfx, ding(1320, 0.5), W["adif2"] + 0.4, 0.3)
place(sfx, sweep(300, 1400, 1.0), W["sesenta"], 0.3); place(sfx, stamp(), W["sesenta"] + 1.0, 0.5)
# 8: committee clipboard, no dates, no budget
place(sfx, pop(), W["comite"], 0.5); place(sfx, pop(), W["sinfechas"], 0.45); place(sfx, err(), W["sinfechas"] + 0.1, 0.3)
place(sfx, pop(), W["presupuesto"], 0.45); place(sfx, err(), W["presupuesto"] + 0.1, 0.3)
# 9: driver stops a train: brake squeal + stop stamp
place(sfx, hiss(1.2), W["maquinista"], 0.45); place(sfx, sweep(2200, 900, 0.9), W["parar"] - 0.1, 0.25); place(sfx, stamp(), W["parar"], 0.8)
# 10-11: parties, same neutral pops
place(sfx, pop(), W["pp"], 0.5); place(sfx, pop(), W["feijoo"], 0.5)
place(sfx, pop(), W["vox"], 0.5); place(sfx, pop(), W["psoe"], 0.5); place(sfx, ding(2349, 0.4), W["diecinueve"], 0.3)
# 12: no government: calendar, cloud
place(sfx, pop(), W["nuevo"], 0.5); place(sfx, pop(), W["promesas"] - 0.1, 0.5)
# loop: bubble pop on the last frame cycle + distant horn
place(sfx, horn(0.8), 62.4, 0.2); place(sfx, pop(), 63.6, 0.4)
gate = np.ones(N)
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
