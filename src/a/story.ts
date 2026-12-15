// Timeline of "¿Sobrevivirías 72 horas sin luz?" (Kastey - Supervivencia y Prepper, quiz por rondas): shots timed to
// voice/words.json (Diego, ElevenLabs eleven_v4, tempo 1.12, 1.4 s quiz pauses spliced in by make_voice.py).
// Day street at 12:33 (the traffic light dies on "luz"), the quiz plays in the golden evening of the first day,
// and the last shot hands back to the frame-0 traffic light (power back on) for the loop.
export const FPS = 30;
export const TOTAL = 1744; // 58.13 s (voice.wav 58.1305 s)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const S = (sec: number) => Math.round(sec * FPS);

// ---------- key word times (seconds, voice.wav) ----------
export const W = {
  luz: 4.29, espana: 5.0, setenta: 6.64, horas: 7.29, tres0: 8.21, fallas: 9.43, no: 10.46, cuentas: 10.68,
  ese: 11.64, mitad: 12.57, movil: 14.57, tarjetas: 15.43, funcionaban: 16.21,
  p1: 17.29, agua: 18.75, beber: 21.25, cd1: 21.7, litro: 23.33, familia: 24.54, dieciocho: 25.72, dias: 27.04,
  p2: 27.9, internet: 29.51, pasa: 30.97, cd2: 31.4, con: 32.94, radio: 33.3, muchos: 35.12, radio2: 36.51,
  p3: 37.3, nevera: 39.66, abres: 40.51, cd3: 41.0, unas: 42.56, cuatro: 42.91, congelador: 43.99, cuarenta: 45.2,
  yLo: 46.24, falta: 47.06, dinero: 47.99, efectivo: 48.34,
  cuantas: 49.27, dimelo: 50.49, mandaselo: 51.68, linterna: 53.2, casa: 53.77, sigueme: 54.49, proxima: 56.09, luz2: 57.27,
};

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
//            1 hook  2 marta  3 phone  4 Q1     5 A1     6 Q2     7 A2     8 Q3     9 A3     10 cash  11 cmt   12 share 13 follow 14 loop
const cuts = [0, S(5.8), S(11.55), S(17.2), S(23.25), S(27.85), S(32.9), S(37.25), S(42.5), S(46.15), S(49.2), S(51.6), S(54.3), S(56.3), TOTAL];
const lights: Light[] = cuts.slice(0, -1).map((_, i) => (i < 3 || i === 13 ? "day" : "golden"));
// camera-relative sun (deg from the camera's forward axis / elevation); golden shots facing the garage get a side sun
const sun: Record<number, { az?: number; el?: number }> = {
  1: { az: 120, el: 40 }, 2: { az: 120, el: 40 }, 3: { az: 120, el: 40 }, 14: { az: 120, el: 40 },
  5: { az: 140, el: 22 }, 7: { az: 140, el: 22 }, 9: { az: 140, el: 22 }, 11: { az: 140, el: 22 }, 13: { az: 140, el: 22 },
};
export const SHOTS: ShotDef[] = lights.map((light, i) => ({ id: i + 1, a: cuts[i], b: cuts[i + 1], light, sunAz: sun[i + 1]?.az ?? 155, sunEl: sun[i + 1]?.el ?? 16 }));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = cuts[1];
export const CUTS = cuts;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------- places ----------
export const PARK: V3 = [22, 0, 2.6];            // parked car (facing +x)
export const GARAGE: V3 = [30, 0, 7.5];          // the shop with the shutter (the neighbour's)
export const MECH_AT: V3 = [30, 0.14, 6.95];     // Jordi, the prepper neighbour, at the shop door
export const DRIVER_AT: V3 = [18.7, 0.14, 4.7];  // Marta on the pavement
export const NEIGH: V3 = [8, 0, -2.6];           // a car across the road (share shot), facing -x
export const TL: V3 = [12, 0.14, 4.45];          // the traffic light on the kerb (lamps face the road, -z)
export const TYRE: V3 = [PARK[0] - 1.3, 0.32, PARK[2] - 0.8];

/** traffic light: 1 = working (green on), 0 = dead; a short flicker on "luz" */
export const lampAt = (id: number, t: number) => {
  if (id === 14) return 1;
  if (id !== 1) return 0;
  const d = t - W.luz;
  if (d < 0) return 1;
  return [0.2, 1, 0, 0.6, 0][Math.min(4, Math.floor(d * FPS / 2))];
};

// ---------- car ----------
export type SmokeStyle = "black" | "blue" | "thin" | "dense" | "grey";
export type CarState = { x: number; z: number; yaw: number; spin: number; door: number; squash: number; icon: number; wrench: number; screen: number; visible: boolean };
export const carState = (id: number, _t: number): CarState => {
  const base: CarState = { x: PARK[0], z: PARK[2], yaw: 0, spin: 0, door: 0, squash: 0, icon: 0, wrench: 0, screen: 0, visible: true };
  if (id === 12) return { ...base, x: NEIGH[0], z: NEIGH[2], yaw: Math.PI };
  return base;
};
export const exhaustAt = (cs: CarState): V3 => {
  const lx = -2.2, lz = 0.5, c = Math.cos(cs.yaw), s = Math.sin(cs.yaw);
  return [cs.x + lx * c + lz * s, 0.27, cs.z - lx * s + lz * c];
};
export const smokeOf = (_id: number, _t: number): { style: SmokeStyle; on: boolean } | null => null;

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

// the hook framing (shot 1): low on the road, looking up at the traffic light with the houses behind; shot 14 hands back to it
export const HOOK_POS: V3 = [TL[0] - 2.6, 1.35, TL[2] - 6.4];
export const HOOK_LOOK: V3 = [TL[0] + 0.55, 2.55, TL[2] + 0.8];
const MPOS: V3 = [30.6, 1.55, 1.3], MLOOK: V3 = [30, 1.6, 6.9];
const DLOOK: V3 = [DRIVER_AT[0], 1.75, DRIVER_AT[2]];
const PAIR: V3 = [29.8, 1.55, 6.8];

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly(HOOK_POS, HOOK_LOOK, pushK(f, 0, 0.0028, 0.01, S(W.luz), 26), { fov: 44 }) }],
  2: [{ f: S(5.8), s: (f) => dolly([DRIVER_AT[0] - 0.4, 1.6, DRIVER_AT[2] - 4.8], DLOOK, pushK(f, S(5.8), 0.0026, 0.008, S(W.no), 22), { fov: 40 }) }],
  3: [{ f: S(11.55), s: (f) => dolly([DRIVER_AT[0] + 0.7, 1.72, DRIVER_AT[2] - 3.1], DLOOK, pushK(f, S(11.55), 0.0024, 0.007, S(W.tarjetas), 22), { fov: 38, roll: -0.03 }) }],
  4: [{ f: S(17.2), s: (f) => dolly([16.9, 1.9, -2.2], [19.0, 1.45, 4.7], pushK(f, S(17.2), 0.0018), { fov: 44 }) }],
  5: [{ f: S(23.25), s: (f) => dolly(MPOS, MLOOK, pushK(f, S(23.25), 0.0025, 0.008, S(W.dieciocho), 22), { fov: 44 }) }],
  6: [{ f: S(27.85), s: (f) => dolly([DRIVER_AT[0] - 0.9, 1.55, DRIVER_AT[2] - 3.6], DLOOK, pushK(f, S(27.85), 0.0024), { fov: 40, roll: 0.03 }) }],
  7: [{ f: S(32.9), s: (f) => dolly([29.8, 1.65, 1.0], PAIR, pushK(f, S(32.9), 0.0024, 0.006, S(W.muchos), 24), { fov: 44 }) }],
  8: [{ f: S(37.25), s: (f) => dolly([18.4, 2.0, 7.0], [12.0, 1.0, -1.6], pushK(f, S(37.25), 0.0014), { fov: 46 }) }],
  9: [{ f: S(42.5), s: (f) => dolly([30.4, 1.75, 3.6], [30, 1.95, 6.9], pushK(f, S(42.5), 0.0022, 0.006, S(W.congelador), 24), { fov: 40 }) }],
  10: [{ f: S(46.15), s: (f) => dolly([DRIVER_AT[0] + 0.5, 1.7, DRIVER_AT[2] - 3.0], DLOOK, pushK(f, S(46.15), 0.0028, 0.01, S(W.efectivo), 24), { fov: 38 }) }],
  11: [{ f: S(49.2), s: (f) => dolly([29.6, 1.6, 3.3], [30, 1.85, 6.9], pushK(f, S(49.2), 0.0024, 0.006, S(W.dimelo), 24), { fov: 40 }) }],
  12: [{ f: S(51.6), s: (f) => dolly([18.4, 2.0, 7.0], [12.0, 1.0, -1.6], pushK(f, S(51.6), 0.0012), { fov: 46 }) }],
  13: [{ f: S(54.3), s: (f) => dolly([30.3, 1.8, 4.2], [30, 1.9, 6.9], pushK(f, S(54.3), 0.003, 0.007, S(W.sigueme), 24), { fov: 38 }) }],
  // loop: start a little closer than the hook and pull back to the exact frame-0 pose by the last frame
  14: [{ f: S(56.3), s: (f) => { const u = glide((f - S(56.3)) / (TOTAL - 1 - S(56.3))); return dolly(HOOK_POS, HOOK_LOOK, 0.84 + 0.16 * u, { fov: 44 }); } }],
};
/** impact kicks: flip sign every frame, decay over 7 frames */
export const KICKS = [S(W.luz), S(W.no), S(W.dieciocho), S(W.efectivo)];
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
