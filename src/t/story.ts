// Timeline of "¿Te subirías hoy a un AVE a Andalucía?" (Kastey - Supervivencia y Prepper): station platform, shots timed to
// voice/words.json (Diego, ElevenLabs eleven_v4, tempo 1.15). Info cards (symbols + short numbers) come from Overlay.tsx.
// Shot 1 and the last shot share the same framing (Marta looking at the train) so the short loops.
export const FPS = 30;
export const TOTAL = 1964; // 65.47 s (voice.wav 65.4758 s)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const S = (sec: number) => Math.round(sec * FPS);

// ---------- key word times (seconds, voice.wav) ----------
export const W = {
  hoy: 0.59, ave: 0.97, andalucia: 1.34,
  reabrio: 3.48, diecisiete: 4.04, cincuenta: 5.53, urda: 7.3,
  otro: 9.04, adamuz: 9.7,
  cambiado: 10.61, adif: 11.48, via: 12.35, electrif: 12.9, senales: 13.91, quince: 15.03, velocidad: 16.0,
  revision: 17.25, frenado: 18.92, protocolo: 20.24, falla: 21.39,
  ojo: 22.19, renfe: 22.82, acepto: 23.34, accidente: 24.84, avisó: 25.74, anomalias: 26.23, linea: 27.48,
  adif2: 28.17, garantias: 29.91, seguridad: 30.4, sesenta: 32.0, trenes: 33.04,
  viene: 34.12, comite: 34.99, auditar: 36.17, madrid: 37.56, sinfechas: 38.75, presupuesto: 39.62,
  gobierno: 40.63, maquinista: 42.23, parar: 43.13, riesgo: 44.21,
  pp: 45.36, auditoria: 46.12, seguridad2: 47.44, obras: 48.52, feijoo: 49.53, bajar: 50.64, bajare: 51.69,
  vox: 52.52, auditar2: 53.5, psoe: 54.33, diecinueve: 55.03, treinta: 56.84,
  todavia: 57.74, nuevo: 58.4, enero: 60.49, promesas: 62.16, tu: 63.93, subirias: 64.35,
};

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
//            1 hook  2 reabre 3 adamuz 4 cambia 5 revisa 6 renfe  7 adif   8 comite 9 maq    10 PP    11 vox   12 sin gob 13 loop
const cuts = [0, S(2.3), S(8.0), S(10.44), S(16.84), S(22.03), S(28.17), S(33.81), S(40.49), S(45.22), S(52.52), S(57.58), S(63.1), TOTAL];
const LIGHTS_BY_SHOT: Light[] = ["day", "day", "golden", "day", "day", "golden", "day", "day", "golden", "golden", "golden", "golden", "day"];
const sun: Record<number, { az?: number; el?: number }> = {
  1: { az: 120, el: 40 }, 2: { az: 120, el: 40 }, 13: { az: 120, el: 40 },
  3: { az: 150, el: 12 }, 6: { az: 140, el: 22 }, 9: { az: 140, el: 22 }, 10: { az: 140, el: 22 }, 11: { az: 140, el: 22 }, 12: { az: 140, el: 22 },
};
export const SHOTS: ShotDef[] = LIGHTS_BY_SHOT.map((light, i) => ({ id: i + 1, a: cuts[i], b: cuts[i + 1], light, sunAz: sun[i + 1]?.az ?? 135, sunEl: sun[i + 1]?.el ?? 30 }));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = cuts[1];
export const CUTS = cuts;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------- places (platform at z 4..12, train on the track at z 1.7 facing +x, empty track at z -1.9) ----------
export const TRAIN_Z = 1.7;
export const TRAIN_X1 = 47;        // nose
export const MARTA_AT: V3 = [18.7, 0.14, 6.0];
export const WORKER_AT: V3 = [26.0, 0.14, 5.7];
export const DRIVER_AT = MARTA_AT;

// ---------- camera ----------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixC = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixC(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const pushK = (f: number, f0: number, rate: number, punch = 0, pf = -1, n = 30) => {
  let s = rate * Math.max(0, f - f0);
  if (pf >= 0 && punch > rate) for (let i = 0; i < Math.min(Math.max(0, f - pf), n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });

const MLOOK: V3 = [MARTA_AT[0], 1.7, MARTA_AT[2]];
const WLOOK: V3 = [WORKER_AT[0], 1.7, WORKER_AT[2]];
export const HOOK_POS: V3 = [MARTA_AT[0] + 0.9, 1.45, MARTA_AT[2] + 3.9];
export const HOOK_LOOK: V3 = [MARTA_AT[0] - 0.1, 1.7, MARTA_AT[2]];

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly(HOOK_POS, HOOK_LOOK, pushK(f, 0, 0.0028, 0.01, S(W.ave), 24), { fov: 40 }) }],
  2: [{ f: S(2.3), s: (f) => dolly([6.0, 2.0, 10.5], [32, 1.8, 3.2], pushK(f, S(2.3), 0.0012), { fov: 46 }) }],
  3: [{ f: S(8.0), s: (f) => dolly([-6, 1.3, -4.6], [44, 1.4, -1.9], pushK(f, S(8.0), 0.0006), { fov: 44 }) }],
  4: [{ f: S(10.44), s: (f) => dolly([WORKER_AT[0] - 0.8, 1.6, WORKER_AT[2] + 3.9], WLOOK, pushK(f, S(10.44), 0.0024, 0.007, S(W.quince), 22), { fov: 40 }) }],
  5: [{ f: S(16.84), s: (f) => dolly([WORKER_AT[0] + 0.9, 1.55, WORKER_AT[2] + 3.4], WLOOK, pushK(f, S(16.84), 0.0024, 0.007, S(W.protocolo), 22), { fov: 40, roll: -0.03 }) }],
  6: [{ f: S(22.03), s: (f) => dolly([MARTA_AT[0] - 0.7, 1.6, MARTA_AT[2] + 3.6], MLOOK, pushK(f, S(22.03), 0.0026, 0.008, S(W.anomalias), 22), { fov: 40, roll: 0.03 }) }],
  7: [{ f: S(28.17), s: (f) => dolly([WORKER_AT[0] + 0.5, 1.7, WORKER_AT[2] + 3.6], WLOOK, pushK(f, S(28.17), 0.0022, 0.006, S(32.0), 24), { fov: 40 }) }],
  8: [{ f: S(33.81), s: (f) => dolly([14, 2.1, 10.8], [34, 1.7, 3.4], pushK(f, S(33.81), 0.0014), { fov: 46 }) }],
  9: [{ f: S(40.49), s: (f) => dolly([WORKER_AT[0] - 0.6, 1.65, WORKER_AT[2] + 3.4], WLOOK, pushK(f, S(40.49), 0.0026, 0.008, S(W.parar), 22), { fov: 38 }) }],
  10: [{ f: S(45.22), s: (f) => dolly([MARTA_AT[0] + 0.6, 1.7, MARTA_AT[2] + 3.7], MLOOK, pushK(f, S(45.22), 0.0022, 0.006, S(W.feijoo), 24), { fov: 40 }) }],
  11: [{ f: S(52.52), s: (f) => dolly([22.5, 1.75, 11.8], [22.5, 1.6, 5.85], pushK(f, S(52.52), 0.0022, 0.006, S(W.psoe), 24), { fov: 46 }) }],
  12: [{ f: S(57.58), s: (f) => dolly([MARTA_AT[0] - 0.4, 1.7, MARTA_AT[2] + 3.9], MLOOK, pushK(f, S(57.58), 0.0024, 0.007, S(W.nuevo), 24), { fov: 40, roll: 0.03 }) }],
  // loop: start a little closer than the hook and pull back to the exact frame-0 pose by the last frame
  13: [{ f: S(63.1), s: (f) => { const u = glide((f - S(63.1)) / (TOTAL - 1 - S(63.1))); return dolly(HOOK_POS, HOOK_LOOK, 0.84 + 0.16 * u, { fov: 40 }); } }],
};
/** impact kicks: flip sign every frame, decay over 7 frames */
export const KICKS = [S(W.adamuz), S(W.ojo), S(W.parar)];
const kickAt = (f: number) => {
  for (const k0 of KICKS) { const d = Math.floor(f - k0); if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * 0.03 * (1 - d / 7); }
  return 0;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), k = kickAt(f);
  return k ? { ...c, pos: [c.pos[0], c.pos[1] + k * 0.6, c.pos[2]], roll: c.roll + k } : c;
};

/** lens blur per shot (lens pass is off in the cloud render) */
export const dofAt = (_f: number): { cInf: number; focus?: (f: number) => V3 } => ({ cInf: 0 });
