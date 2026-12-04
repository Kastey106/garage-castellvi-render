// Timeline of "¿Qué te dice el humo de tu coche?" (Garage Castellví): shots timed to voice/words.json
// (ElevenLabs Scribe on the raw take, sped up x1.1 with 1.5 s quiz pauses spliced in by voice/make_voice.py).
// Camera grammar from the template: smootherstep glides, every hold creeps in, hard cuts, 7-frame flip kicks.
export const FPS = 30;
export const TOTAL = 1480; // 49.33 s (voice.wav 49.32 s); 1480 = 148 x 10-frame puff period -> seamless loop
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const S = (sec: number) => Math.round(sec * FPS);

// ---------- key word times (seconds, voice.wav) ----------
export const W = {
  leerlo: 2.67, cuatro: 3.56, nada: 6.17, grave0: 8.15,
  negro: 9.36, quePasa: 10.15, cd1: 10.9, esta1: 12.41,
  azul: 14.79, yEste2: 15.25, cd2: 15.96, aceite: 18.24, esta2: 17.64, grave2: 19.64,
  blanco: 20.65, frio: 22.52, yEste3: 23.29, cd3: 24.08, tranquilo: 25.96, minutos: 28.65,
  pero: 29.49, denso: 30.32, noSeVa: 31.25, cd4: 31.7, refri: 33.73, motor: 35.63, directo: 36.25,
  deQue: 37.61, dimelo: 39.24, ySi: 40.7, mandale: 43.43, video: 43.98, sigueme: 44.78, yAhora: 46.74, este: 47.98,
};

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
const cuts = [0, S(3.3), S(8.8), S(14.35), S(20.25), S(29.4), S(36.2), S(37.55), S(40.6), S(44.7), S(46.7), TOTAL];
const lights: Light[] = cuts.slice(0, -1).map(() => "day");
const sun: Record<number, { az?: number; el?: number }> = { 2: { az: 130, el: 40 }, 8: { az: 130, el: 40 }, 10: { az: 130, el: 40 } };
export const SHOTS: ShotDef[] = lights.map((light, i) => ({ id: i + 1, a: cuts[i], b: cuts[i + 1], light, sunAz: sun[i + 1]?.az, sunEl: sun[i + 1]?.el }));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = cuts[1];
export const CUTS = cuts;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------- places ----------
export const PARK: V3 = [22, 0, 2.6];            // parked car (facing +x), kerb of the garage side
export const LANE = 1.8;
export const GARAGE: V3 = [30, 0, 7.5];          // garage front centre (faces -z, toward the road)
export const MECH_AT: V3 = [30, 0.14, 6.95];
export const MARTA_AT: V3 = [18.9, 0.14, 4.75];
export const NEIGH: V3 = [8, 0, -2.6];           // the neighbour's car (shot 9), facing -x

// ---------- smoke ----------
export type SmokeStyle = "black" | "blue" | "thin" | "dense" | "grey";
export type CarState = { x: number; z: number; yaw: number; spin: number; door: number; squash: number; icon: number; wrench: number; screen: number; visible: boolean };
export const carState = (id: number, t: number): CarState => {
  const base: CarState = { x: PARK[0], z: PARK[2], yaw: 0, spin: 0, door: 0, squash: 0, icon: 0, wrench: 0, screen: 0, visible: true };
  if (id === 7) { const u = Math.max(0, t - 36.45); const x = PARK[0] + 1.6 * u * u; return { ...base, x, spin: -(x - PARK[0]) / 0.32 }; }
  if (id === 9) return { ...base, x: NEIGH[0], z: NEIGH[2], yaw: Math.PI };
  return base;
};
/** exhaust tip in world space for a car pose (car local (-2.2, 0.27, 0.5)) */
export const exhaustAt = (cs: CarState): V3 => {
  const lx = -2.2, lz = 0.5, c = Math.cos(cs.yaw), s = Math.sin(cs.yaw);
  return [cs.x + lx * c + lz * s, 0.27, cs.z - lx * s + lz * c];
};
/** which smoke the exhaust is making in a shot (null = no smoke in this shot) */
export const smokeOf = (id: number, t: number): { style: SmokeStyle; on: boolean } | null => {
  switch (id) {
    case 1: case 11: return { style: "blue", on: true };
    case 3: return { style: "black", on: true };
    case 4: return { style: "blue", on: true };
    case 5: return { style: "thin", on: t < W.minutos + 0.1 };
    case 6: case 7: return { style: "dense", on: true };
    case 9: return { style: "grey", on: true };
    default: return null;
  }
};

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

// the hook framing (shot 1) and the loop shot (11) that hands back to it
export const HOOK_POS: V3 = [16.9, 1.15, -1.5];
export const HOOK_LOOK: V3 = [19.3, 0.8, 2.9];
const MPOS: V3 = [30.6, 1.55, 1.3], MLOOK: V3 = [30, 1.6, 6.9];

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly(HOOK_POS, HOOK_LOOK, pushK(f, 0, 0.0028, 0.008, S(W.leerlo), 24), { fov: 42 }) }],
  2: [{ f: S(3.3), s: (f) => dolly(MPOS, MLOOK, pushK(f, S(3.3), 0.0022, 0.007, S(W.grave0), 20), { fov: 44 }) }],
  3: [
    { f: S(8.8), s: (f) => dolly([16.3, 1.75, -2.4], [19.8, 0.95, 3.0], pushK(f, S(8.8), 0.002), { fov: 42 }) },
    { f: S(12.3), dur: 22, s: (f) => dolly([17.2, 1.35, -1.2], [19.9, 0.85, 3.0], pushK(f, S(12.3), 0.003), { fov: 40 }) },
  ],
  4: [
    { f: S(14.35), s: (f) => dolly([17.4, 3.0, -1.7], [20.0, 0.85, 3.0], pushK(f, S(14.35), 0.002), { fov: 42 }) },
    { f: S(19.5), dur: 12, s: (f) => dolly([17.9, 2.4, -0.9], [20.0, 0.9, 3.0], pushK(f, S(19.5), 0.004), { fov: 40, roll: 0.07 }) },
  ],
  5: [
    { f: S(20.25), s: (f) => dolly([16.6, 1.35, -1.4], [19.6, 0.95, 3.2], pushK(f, S(20.25), 0.0016), { fov: 44 }) },
    { f: S(25.8), dur: 26, s: (f) => dolly([17.3, 1.5, 0.0], [19.3, 1.2, 4.2], pushK(f, S(25.8), 0.0025), { fov: 40 }) },
  ],
  6: [
    { f: S(29.4), s: (f) => dolly([15.6, 2.0, -2.8], [19.4, 1.2, 3.1], pushK(f, S(29.4), 0.0026, 0.008, S(W.refri), 24), { fov: 44, roll: f > S(W.refri) ? -0.06 : 0 }) },
  ],
  7: [{ f: S(36.2), s: (f) => dolly([14.0, 2.4, -2.2], [25.0, 1.1, 4.0], pushK(f, S(36.2), 0.002), { fov: 46 }) }],
  8: [{ f: S(37.55), s: (f) => dolly([30.4, 1.75, 3.6], [30, 1.95, 6.9], pushK(f, S(37.55), 0.0022, 0.006, S(W.dimelo), 24), { fov: 40 }) }],
  9: [
    { f: S(40.6), s: (f) => dolly([18.4, 2.0, 7.0], [12.0, 1.0, -1.6], pushK(f, S(40.6), 0.0012), { fov: 46 }) },
  ],
  10: [{ f: S(44.7), s: (f) => dolly([30.3, 1.8, 4.2], [30, 1.9, 6.9], pushK(f, S(44.7), 0.003, 0.007, S(W.sigueme), 24), { fov: 38 }) }],
  // loop: start a little closer than the hook and pull back to the exact frame-0 pose by the last frame
  11: [{ f: S(46.7), s: (f) => { const u = glide((f - S(46.7)) / (TOTAL - 1 - S(46.7))); return dolly(HOOK_POS, HOOK_LOOK, 0.86 + 0.14 * u, { fov: 42 }); } }],
};
/** impact kicks: flip sign every frame, decay over 7 frames */
export const KICKS = [S(W.leerlo), S(W.grave0), S(W.grave2), S(W.refri)];
const kickAt = (f: number) => {
  for (const k0 of KICKS) { const d = Math.floor(f - k0); if (d >= 0 && d < 7) return (d % 2 ? -1 : 1) * 0.03 * (1 - d / 7); }
  return 0;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), k = kickAt(f);
  return k ? { ...c, pos: [c.pos[0], c.pos[1] + k * 0.6, c.pos[2]], roll: c.roll + k } : c;
};

/** lens blur per shot (lens pass is off in the cloud render; kept for a PC render) */
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const id = shotAt(f).id;
  const T: Record<number, number> = { 1: 12, 2: 9, 3: 8, 4: 6, 5: 8, 6: 8, 7: 0, 8: 10, 9: 0, 10: 12, 11: 12 };
  return { cInf: T[id] ?? 0 };
};
