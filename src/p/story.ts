// Timeline of "La presión de tus ruedas" (Garage Castellví, truco de taller): shots timed to voice/words.json
// (Diego, ElevenLabs eleven_v4, 0.4 s breaths spliced in by voice/make_voice.py). Golden winter-afternoon light,
// green hatchback, rear driver-side tyre that goes soft. Camera grammar from the template.
export const FPS = 30;
export const TOTAL = 1392; // 46.40 s (voice.wav 46.396 s)
export const D0 = 0;
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 3;
const S = (sec: number) => Math.round(sec * FPS);

// ---------- key word times (seconds, voice.wav) ----------
export const W = {
  no: 2.08, poner: 3.12, invierno: 4.0, pierden: 5.33, solas: 5.92, truco: 6.72, tres0: 7.84,
  uno: 9.4, numero1: 10.2, maxima: 11.36, tuya: 12.32, pegatina: 13.2, puerta: 14.56, conductor: 15.04,
  dos: 16.08, frio: 17.2, parado: 18.2, horas: 19.12,
  tres: 19.97, baja: 21.36, veinte: 22.6, cero: 23.32, pierde: 23.73, bar: 25.04, sin: 25.64, pinchazo: 25.84,
  yCon: 27.08, gasta1: 28.67, lados: 29.24, gasta2: 30.4, mas: 30.76,
  mirala: 31.44, mes: 32.52, antes: 33.04, viaje: 33.72,
  cuando: 34.75, dimelo: 37.15, mandaselo: 38.76, ojo: 40.4, sigueme: 41.4, yAhora: 43.4, numero2: 44.8, mirar: 45.12,
};

export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
//            1 hook  2 street 3 mech  4 tyre  5 door   6 cold  7 temp   8 wear  9 mech  10 cmt  11 share 12 follow 13 loop
const cuts = [0, S(3.8), S(6.6), S(9.25), S(12.15), S(16.0), S(19.85), S(26.95), S(31.3), S(34.6), S(38.6), S(41.3), S(43.3), TOTAL];
const lights: Light[] = cuts.slice(0, -1).map(() => "golden");
const sun: Record<number, { az?: number; el?: number }> = { 3: { az: 140, el: 22 }, 9: { az: 140, el: 22 }, 10: { az: 140, el: 22 }, 12: { az: 140, el: 22 } };
export const SHOTS: ShotDef[] = lights.map((light, i) => ({ id: i + 1, a: cuts[i], b: cuts[i + 1], light, sunAz: sun[i + 1]?.az ?? 155, sunEl: sun[i + 1]?.el ?? 16 }));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = cuts[1];
export const CUTS = cuts;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// ---------- places ----------
export const PARK: V3 = [22, 0, 2.6];            // parked car (facing +x), kerb of the garage side; driver side faces the road (-z)
export const GARAGE: V3 = [30, 0, 7.5];
export const MECH_AT: V3 = [30, 0.14, 6.95];
export const DRIVER_AT: V3 = [18.7, 0.14, 4.7];
export const NEIGH: V3 = [8, 0, -2.6];           // the neighbour's car (share shot), facing -x
// the soft tyre: rear driver side, car local (-1.3, 0.32, -0.8)
export const TYRE: V3 = [PARK[0] - 1.3, 0.32, PARK[2] - 0.8];
// the pressure sticker on the driver B-pillar (car local (-0.14, 0.86, -0.89))
export const STICKER: V3 = [PARK[0] - 0.14, 0.86, PARK[2] - 0.89];

// ---------- car ----------
export type SmokeStyle = "black" | "blue" | "thin" | "dense" | "grey";
export type CarState = { x: number; z: number; yaw: number; spin: number; door: number; squash: number; icon: number; wrench: number; screen: number; visible: boolean };
/** how soft the tyre looks (0 = full, 1 = clearly low) */
const softAt = (id: number, t: number) => {
  switch (id) {
    case 1: return 1.0;
    case 2: return 0.3 + 0.7 * smooth((t - W.pierden) / 0.9);
    case 4: return 1.0;
    case 7: return 0.2 + 1.0 * smooth((t - W.veinte) / (W.bar - W.veinte));
    case 8: return 1.3;
    case 13: return 1.0;
    default: return 0.5;
  }
};
export const carState = (id: number, t: number): CarState => {
  const base: CarState = { x: PARK[0], z: PARK[2], yaw: 0, spin: 0, door: 0, squash: softAt(id, t), icon: 0, wrench: 0, screen: 0, visible: true };
  if (id === 5) return { ...base, door: 1.15 * smooth((t - (W.tuya - 0.1)) / 0.7) };
  if (id === 11) return { ...base, x: NEIGH[0], z: NEIGH[2], yaw: Math.PI, squash: 0 };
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

// the hook framing (shot 1): low three-quarter on the soft tyre; shot 13 hands back to it
export const HOOK_POS: V3 = [TYRE[0] - 2.4, 0.95, TYRE[2] - 3.4];
export const HOOK_LOOK: V3 = [TYRE[0] + 0.35, 0.42, TYRE[2] + 0.1];
const MPOS: V3 = [30.6, 1.55, 1.3], MLOOK: V3 = [30, 1.6, 6.9];
const DLOOK: V3 = [DRIVER_AT[0], 1.75, DRIVER_AT[2]];

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => dolly(HOOK_POS, HOOK_LOOK, pushK(f, 0, 0.003, 0.009, S(W.no), 24), { fov: 42 }) }],
  2: [{ f: S(3.8), s: (f) => dolly([15.2, 2.3, -2.6], [20.6, 0.9, 2.8], pushK(f, S(3.8), 0.0022, 0.007, S(W.pierden), 22), { fov: 44 }) }],
  3: [{ f: S(6.6), s: (f) => dolly(MPOS, MLOOK, pushK(f, S(6.6), 0.0025, 0.007, S(W.tres0), 20), { fov: 44 }) }],
  4: [{ f: S(9.25), s: (f) => dolly([TYRE[0] - 0.5, 0.62, TYRE[2] - 2.6], [TYRE[0] + 0.1, 0.36, TYRE[2]], pushK(f, S(9.25), 0.003, 0.009, S(W.maxima), 22), { fov: 40, roll: f > S(W.maxima) ? 0.05 : 0 }) }],
  5: [
    { f: S(12.15), s: (f) => dolly([STICKER[0] - 2.2, 1.35, STICKER[2] - 2.6], [STICKER[0] + 0.3, 0.95, STICKER[2]], pushK(f, S(12.15), 0.0015), { fov: 44 }) },
    { f: S(13.1), dur: 30, s: (f) => dolly([STICKER[0] - 0.55, 1.0, STICKER[2] - 0.95], [STICKER[0], 0.86, STICKER[2]], pushK(f, S(13.1), 0.0025), { fov: 38 }) },
  ],
  6: [{ f: S(16.0), s: (f) => dolly([DRIVER_AT[0] - 0.4, 1.6, DRIVER_AT[2] - 4.8], DLOOK, pushK(f, S(16.0), 0.0028, 0.007, S(W.frio), 22), { fov: 40 }) }],
  7: [
    { f: S(19.85), s: (f) => dolly([16.4, 1.6, -2.4], [20.9, 0.7, 2.4], pushK(f, S(19.85), 0.0016), { fov: 44 }) },
    { f: S(23.2), dur: 40, s: (f) => dolly([18.6, 0.8, -0.6], [TYRE[0], 0.4, TYRE[2]], pushK(f, S(23.2), 0.0022), { fov: 42 }) },
  ],
  8: [
    { f: S(26.95), s: (f) => dolly([TYRE[0] + 1.6, 0.42, TYRE[2] - 1.7], [TYRE[0], 0.3, TYRE[2]], pushK(f, S(26.95), 0.003, 0.009, S(W.lados), 22), { fov: 40 }) },
    { f: S(29.9), dur: 18, s: (f) => dolly([PARK[0] - 3.6, 1.5, PARK[2] - 4.6], [PARK[0] - 0.2, 0.75, PARK[2]], pushK(f, S(29.9), 0.003), { fov: 44, roll: -0.04 }) },
  ],
  9: [{ f: S(31.3), s: (f) => dolly([30.4, 1.75, 3.6], [30, 1.95, 6.9], pushK(f, S(31.3), 0.0022, 0.006, S(W.mes), 24), { fov: 40 }) }],
  10: [{ f: S(34.6), s: (f) => dolly([29.6, 1.6, 3.3], [30, 1.85, 6.9], pushK(f, S(34.6), 0.0024, 0.006, S(W.dimelo), 24), { fov: 40 }) }],
  11: [{ f: S(38.6), s: (f) => dolly([18.4, 2.0, 7.0], [12.0, 1.0, -1.6], pushK(f, S(38.6), 0.0012), { fov: 46 }) }],
  12: [{ f: S(41.3), s: (f) => dolly([30.3, 1.8, 4.2], [30, 1.9, 6.9], pushK(f, S(41.3), 0.003, 0.007, S(W.sigueme), 24), { fov: 38 }) }],
  // loop: start a little closer than the hook and pull back to the exact frame-0 pose by the last frame
  13: [{ f: S(43.3), s: (f) => { const u = glide((f - S(43.3)) / (TOTAL - 1 - S(43.3))); return dolly(HOOK_POS, HOOK_LOOK, 0.84 + 0.16 * u, { fov: 42 }); } }],
};
/** impact kicks: flip sign every frame, decay over 7 frames */
export const KICKS = [S(W.no), S(W.maxima), S(W.lados), S(W.gasta2)];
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
